"""Validate proposed physical FK targets and emit a reviewable Graphviz ERD."""
import re
import sys
from pathlib import Path

design = Path(__file__).resolve().parents[1] / "docs/design"
data = (design / "data.md").read_text().split("| Relation |")[1].split("All revisions")[0]
tables = re.findall(r"^\| ([a-z_]+) \| ([^|]+) \| ([^|]+) \|$", data, re.M)
names = {name for name, _, _ in tables}
if len(names) != len(tables) or "tenants" not in names:
    sys.exit("Missing or duplicate relation")
edges = []
for name, columns, keys in tables:
    fields = [field.split()[0] for field in columns.split(", ")]
    if len(fields) != len(set(fields)):
        sys.exit(f"Duplicate column in {name}")
    for key in re.findall(r"U\(([^)]+)\)", keys):
        if not set(key.split(",")) <= set(fields):
            sys.exit(f"{name}: unresolved key {key}")
    for field, target in re.findall(r"(\w+) → (\w+)", columns):
        if target not in names:
            sys.exit(f"{name}: unknown FK target {target}")
        edges.append(f'  {name} -> {target} [label="{field}"];')
if "--dot" in sys.argv:
    print('digraph physical { rankdir=LR; node [shape=box];')
    print('  tenants [label="tenants | parent of all scoped relations"];')
    print(*edges, sep="\n")
    print("}")
else:
    print(f"{len(names)} relations, {len(edges)} explicit foreign keys")

if "--dot" not in sys.argv:
    import json
    import subprocess
    import yaml

    dot = subprocess.check_output([sys.executable, __file__, "--dot"], text=True)
    if dot != (design / "physical.dot").read_text():
        sys.exit("Regenerate physical.dot")
    api = yaml.safe_load((design / "openapi.yaml").read_text())
    permissions = (design / "api.md").read_text()
    operations = set()
    for path, methods in api["paths"].items():
        for method, op in methods.items():
            action = op["operationId"]
            policy = op["x-authorization"]
            if action in operations or f"| {policy} |" not in permissions:
                sys.exit(f"Duplicate action or missing authorization: {action}")
            operations.add(action)
            security = op.get("security", api["security"])
            if not security and action not in {"live", "ready", "requestChallenge", "resendGuestChallenge", "verifyGuest"}:
                sys.exit(f"Unexpected public access: {action}")
            parameters = [api["components"]["parameters"][x["$ref"].split("/")[-1]]
                          for x in op["parameters"]]
            if {x["name"] for x in parameters if x["in"] == "path"} != set(re.findall(r"{(\w+)}", path)):
                sys.exit(f"Path parameter mismatch: {path}")
            if method == "post" and policy not in {"callback", "public"}:
                if not any(x["name"] == "Idempotency-Key" and x["required"] for x in parameters):
                    sys.exit(f"Missing operation identity: {action}")
    for ref in re.findall(r'"\$ref": "([^"]+)"', json.dumps(api)):
        value = api
        for key in ref.split("/")[1:]:
            value = value[key]
    if "--schema" in sys.argv:
        import jsonschema
        schema = Path(sys.argv[sys.argv.index("--schema")+1])
        jsonschema.Draft4Validator(json.loads(schema.read_text())).validate(api)
    print(f"{len(operations)} operations with resolved references and policy labels")
