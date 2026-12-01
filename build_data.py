"""Unește content/u1..u6.json în data.js și verifică conținutul.

Rulare: python -X utf8 build_data.py [--strict]
Câmpul „check” al unei întrebări este o expresie recalculată aici, independent de răspunsul scris.
"""
import ast
import json
import math
import pathlib
import re
import subprocess
import sys
from fractions import Fraction

ROOT = pathlib.Path(__file__).parent
FIGURES = set(
    "axa-numere venn unghiuri-suplementare unghiuri-complementare unghiuri-opuse-varf unghiuri-adiacente "
    "unghiuri-in-jurul-punctului drepte-paralele-secanta drepte-perpendiculare mediatoare simetrie-axa "
    "cerc-elemente unghi-la-centru dreapta-cerc doua-cercuri triunghi-clasificare suma-unghiuri "
    "unghi-exterior bisectoare mediatoare-triunghi inaltimi mediane congruenta isoscel echilateral "
    "dreptunghic-pitagora".split())


# ---------- evaluare restrânsă a expresiilor „check” (fără eval) ----------
def divisors(n):
    return [d for d in range(1, abs(int(n)) + 1) if int(n) % d == 0]


FUNCS = {
    "gcd": lambda *a: math.gcd(*map(int, a)),
    "lcm": lambda *a: math.lcm(*map(int, a)),
    "abs": abs, "min": min, "max": max,
    "ndiv": lambda n: len(divisors(n)),
    "sumdiv": lambda n: sum(divisors(n)),
    "isprime": lambda n: int(n) > 1 and len(divisors(n)) == 2,
    "sum": lambda *a: sum(a),
}
OPS = {
    ast.Add: lambda a, b: a + b, ast.Sub: lambda a, b: a - b, ast.Mult: lambda a, b: a * b,
    ast.Div: lambda a, b: Fraction(a) / Fraction(b),
    ast.FloorDiv: lambda a, b: Fraction(a // b), ast.Mod: lambda a, b: a % b,
}
CMP = {ast.Eq: lambda a, b: a == b, ast.NotEq: lambda a, b: a != b, ast.Lt: lambda a, b: a < b,
       ast.LtE: lambda a, b: a <= b, ast.Gt: lambda a, b: a > b, ast.GtE: lambda a, b: a >= b}


def evaluate(expr):
    def ev(n):
        if isinstance(n, ast.Constant) and isinstance(n.value, (int, float, bool)):
            return n.value if isinstance(n.value, bool) else Fraction(str(n.value))
        if isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.USub):
            return -ev(n.operand)
        if isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.Not):
            return not ev(n.operand)
        if isinstance(n, ast.BinOp) and isinstance(n.op, ast.Pow):
            base, exp = ev(n.left), ev(n.right)
            if exp.denominator != 1 or abs(exp) > 400:
                raise ValueError("exponent invalid")
            return Fraction(base) ** int(exp)
        if isinstance(n, ast.BinOp) and type(n.op) in OPS:
            return OPS[type(n.op)](ev(n.left), ev(n.right))
        if isinstance(n, ast.Compare):
            left = ev(n.left)
            for op, right in zip(n.ops, n.comparators):
                r = ev(right)
                if not CMP[type(op)](left, r):
                    return False
                left = r
            return True
        if isinstance(n, ast.BoolOp):
            vals = [ev(v) for v in n.values]
            return all(vals) if isinstance(n.op, ast.And) else any(vals)
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id in FUNCS and not n.keywords:
            r = FUNCS[n.func.id](*[ev(a) for a in n.args])
            return r if isinstance(r, bool) else Fraction(r)
        raise ValueError(f"element nepermis: {ast.dump(n)[:60]}")
    return ev(ast.parse(expr, mode="eval").body)


def js_numbers(strings):
    """Interpretează răspunsurile exact ca aplicația (math.js)."""
    script = ("const M=require(process.argv[1]);const a=JSON.parse(require('fs').readFileSync(0,'utf8'));"
              "process.stdout.write(JSON.stringify(a.map(s=>{const t=M.plain(s).trim()"
              ".replace(/^[a-zA-Z] ?= ?/,'').replace(/ ?(%|°|lei|cm²|cm|dm|km|m|kg)$/,'');"
              "const r=M.parseNumber(t);return r?[String(r.n),String(r.d)]:null})))")
    out = subprocess.run(["node", "-e", script, str(ROOT / "math.js")], input=json.dumps(strings),
                         capture_output=True, text=True, encoding="utf-8", check=True).stdout
    return [None if x is None else Fraction(int(x[0]), int(x[1])) for x in json.loads(out)]


def texts(obj):
    if isinstance(obj, str):
        yield obj
    elif isinstance(obj, list):
        for x in obj:
            yield from texts(x)
    elif isinstance(obj, dict):
        for k, v in obj.items():
            if k != "check":
                yield from texts(v)


def balanced(s):
    stack, i = [], 0
    while i < len(s):
        two = s[i:i + 2]
        if stack and s.startswith(stack[-1], i):
            i += len(stack.pop())
        elif two == "{{":
            stack.append("}}"); i += 2
        elif two in ("^{", "_{", "~{", "&{"):
            stack.append("}"); i += 2
        elif s[i] == "{":
            stack.append("}"); i += 1
        else:
            i += 1
    return not stack and s.count("**") % 2 == 0


def looks_numeric(s):
    return bool(re.fullmatch(r"\s*[-−]?\d+([.,]\d+)?(\s*/\s*\d+)?\s*", s))


def valid_shape(q):
    t = q.get("type")
    if t == "mcq":
        return (type(q.get("answer")) is int and 0 <= q["answer"] < len(q.get("options", []))
                and len(set(q["options"])) == len(q["options"]))
    if t == "tf":
        return isinstance(q.get("answer"), bool)
    if t == "fill":
        return bool(q.get("answers")) and not any("{{" in a for a in q["answers"])
    if t == "match":
        return len(q.get("pairs", [])) >= 2 and len({p[1] for p in q["pairs"]}) == len(q["pairs"])
    if t == "classify":
        return bool(q.get("items")) and all(0 <= it["c"] < len(q["categories"]) for it in q["items"])
    return False


def main(strict):
    units, problems, pending = [], [], []
    stats = {"lessons": 0, "theory": 0, "quiz": 0, "cards": 0, "checked": 0}
    for n in range(1, 7):
        f = ROOT / "content" / f"u{n}.json"
        if not f.exists():
            problems.append(f"lipsește {f.name}")
            continue
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            problems.append(f"{f.name}: JSON invalid ({e})")
            continue
        for l in d["lessons"]:
            for k in ("theory", "flashcards", "quiz"):
                l.setdefault(k, [])
            nth = len(l["theory"])
            stats["lessons"] += 1
            stats["theory"] += nth
            stats["quiz"] += len(l["quiz"])
            stats["cards"] += len(l["flashcards"])
            for s in texts(l):
                if not balanced(s):
                    problems.append(f"{l['id']} marcaj neînchis: {s[:70]}")
                if re.search(r"\\(frac|cdot|in|angle)|\$", s):
                    problems.append(f"{l['id']} LaTeX rămas: {s[:70]}")
            for i, t in enumerate(l["theory"]):
                if not t.get("term") or not t.get("text"):
                    problems.append(f"{l['id']} theory[{i}] incomplet")
                if t.get("figure") and t["figure"] not in FIGURES:
                    problems.append(f"{l['id']} theory[{i}] figură necunoscută {t['figure']}")
                for w in t.get("worked", []):
                    if not w.get("q") or not w.get("steps"):
                        problems.append(f"{l['id']} theory[{i}] exemplu rezolvat incomplet")
            covered = set()
            for i, q in enumerate(l["quiz"]):
                where = f"{l['id']} quiz[{i}]"
                t = q.get("type")
                if not valid_shape(q) or not q.get("q") or not q.get("why"):
                    problems.append(f"{where} invalidă ({t})")
                    continue
                if not q.get("n") or not all(0 <= x < nth for x in q["n"]):
                    problems.append(f"{where} câmpul n lipsă sau greșit")
                covered.update(q.get("n", []))
                if "check" in q:
                    try:
                        value = evaluate(q["check"])
                    except Exception as e:  # raportăm orice expresie neevaluabilă
                        problems.append(f"{where} check neevaluabil ({e}): {q['check']}")
                        continue
                    if t == "tf":
                        stats["checked"] += 1
                        if value is not q["answer"]:
                            problems.append(f"{where} check={value}, answer={q['answer']}: {q['q']}")
                    elif t == "fill":
                        pending.append((where, value, q["answers"], None, q))
                    elif t == "mcq":
                        pending.append((where, value, q["options"], q["answer"], q))
                elif t == "fill" and looks_numeric(q["answers"][0]):
                    problems.append(f"{where} răspuns numeric fără check: {q['q']}")
            for i in range(nth):
                if i not in covered:
                    problems.append(f"{l['id']} noțiunea {i} nu are nicio întrebare: {l['theory'][i].get('term')}")
            for i, c in enumerate(l["flashcards"]):
                if not c.get("front") or not c.get("back"):
                    problems.append(f"{l['id']} flashcard[{i}] incomplet")
        units.append(d)

    flat = [s for p in pending for s in p[2]]
    nums = js_numbers(flat) if flat else []
    pos = 0
    for where, value, strings, answer, q in pending:
        vals = nums[pos:pos + len(strings)]
        pos += len(strings)
        stats["checked"] += 1
        if answer is None:  # fill: toate variantele numerice trebuie să fie egale cu valoarea
            if vals[0] != value or any(v is not None and v != value for v in vals):
                problems.append(f"{where} check={value}, answers={strings}: {q['q']}")
        elif vals[answer] != value:  # mcq: varianta corectă are valoarea, celelalte nu
            problems.append(f"{where} check={value}, varianta marcată={strings[answer]}: {q['q']}")
        elif not q.get("form") and any(v == value for j, v in enumerate(vals) if j != answer):
            problems.append(f"{where} mai multe variante au valoarea {value}: {q['q']}")

    ids = [l["id"] for u in units for l in u["lessons"]]
    if len(ids) != len(set(ids)):
        problems.append("id-uri de lecții duplicate")
    if not (strict and problems):
        (ROOT / "data.js").write_text(
            "window.DATA = " + json.dumps({"units": units}, ensure_ascii=False) + ";\n", encoding="utf-8")
    print(f"units={len(units)} " + " ".join(f"{k}={v}" for k, v in stats.items()))
    print("\n".join(problems) or "no problems")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main("--strict" in sys.argv))
