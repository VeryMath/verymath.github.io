import argparse
from datetime import date
from hashlib import sha256
import json
from pathlib import Path, PurePosixPath
import re
import shlex
import subprocess
from urllib.request import urlopen

from packaging.version import Version


DATA = Path(__file__).resolve().parents[1] / "_data"
CATALOG = "scripts/skill-catalog.json"
MANIFEST = "scripts/skill-version.json"
ENTRY_FIELDS = ("use", "input", "prompt", "check", "exclude", "runtime")


def unique_fields(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"Duplicate JSON field: {key}")
        result[key] = value
    return result


def read(path):
    return json.loads(path.read_bytes(), object_pairs_hook=unique_fields)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def relative(path):
    parts = PurePosixPath(path)
    require(path and not parts.is_absolute() and ".." not in parts.parts
            and path == parts.as_posix() and re.fullmatch(r"[a-zA-Z0-9._/-]+", path),
            f"Invalid repository path: {path}")
    return path


def unique(values, name):
    require(isinstance(values, list) and all(isinstance(v, str) and v.strip() for v in values)
            and len(set(values)) == len(values), f"Invalid or duplicate {name}: {values}")
    return set(values)


def links(skill, package):
    entry = relative(package["path"]) + "/SKILL.md"
    require(not ("example" in skill and "repo_example" in skill), f"Two example paths for {entry}")
    resource = skill.get("repo_example", entry)
    if "example" in skill:
        resource = package["path"] + "/" + skill["example"]
    return {entry, *(relative(resource.replace("@lang", lang)) for lang in ("", ".zh-CN"))}


def check_group(source, group, topics, seen):
    repo = group["repo"]
    require(group["schema_version"] == 1 and group["id"] == source["id"]
            and re.fullmatch(r"AI4Math-[A-Za-z0-9-]+", repo), f"Invalid group: {repo}")
    require(group["zh"] and group["en"], f"Missing group label: {repo}")
    require(re.fullmatch("[0-9a-f]{40}", source["base"]), f"Invalid Git base: {repo}")
    if source.get("candidate"):
        require(re.fullmatch("[0-9a-f]{40}", source["candidate"]) and not source["revision"],
                f"A local candidate must be distinct from a published revision: {repo}")
    if source["revision"] is not None:
        require(re.fullmatch("[0-9a-f]{40}", source["revision"]) and not source["unpublished"],
                f"Published sources require a complete Git revision: {repo}")
    packages = source["packages"]
    ids = unique([s["id"] for s in group["skills"]], repo)
    require(ids and ids == set(packages), f"{repo}: unmatched entries {ids ^ set(packages)}")
    require(unique(source["unpublished"], "unpublished IDs") <= ids, f"{repo}: unknown draft")
    unique([p["path"] for p in packages.values()], f"{repo} package paths")
    for skill in group["skills"]:
        name = skill["id"]
        require(re.fullmatch("[a-z0-9]+(?:-[a-z0-9]+)*", name), f"Invalid ID: {name}")
        package = packages[name]
        version = Version(package["version"])
        require(package["channel"] in ("preview", "stable")
                and (package["channel"] == "preview" or not version.is_prerelease),
                f"Invalid release channel: {name}")
        require(package["result_impact"] in topics["impact"], f"Unknown result impact: {name}")
        unique(package["checks"], f"{name} checks")
        for dep in unique(package["dependencies"], f"{name} dependencies"):
            relative(dep)
        if "runtime" in package:
            runtime = package["runtime"]
            require(re.fullmatch("[0-9a-f]{40}", runtime["card_commit"])
                    and re.fullmatch("[A-Za-z0-9_-]+/[A-Za-z0-9_-]+", runtime["card_source"]),
                    f"Invalid card source: {name}")
        links(skill, package)
        for category in ("tasks", "directions"):
            values = unique(skill[category], f"{name} {category}")
            require(values and values <= topics[category], f"{name}: invalid {category}")
        fields = ["zh", "en", "keywords"] + [
            f"{key}_{language}" for key in ENTRY_FIELDS for language in ("zh", "en")
        ]
        for field in fields:
            require(isinstance(skill[field], str) and skill[field].strip(), f"{name}: missing {field}")
        for label in [name, skill["zh"], skill["en"], *unique(skill["aliases"], f"{name} aliases")]:
            key = re.sub(r"[-_\s]+", " ", label.casefold()).strip()
            require("|" not in label and seen.setdefault(key, name) == name, f"{name}: ambiguous label {label}")


def compare(source, group, catalog, manifest, exists):
    repo = group["repo"]
    if catalog != group:
        incoming = {row["id"]: row for row in catalog["skills"]}
        stored = {row["id"]: row for row in group["skills"]}
        changed = sorted(key for key in incoming.keys() | stored.keys()
                         if incoming.get(key) != stored.get(key))
        raise ValueError(f"{repo}: catalog differs for {changed or 'group metadata or order'}")
    require(manifest["schema_version"] == 2 and manifest["repository"] == "VeryMath/" + repo,
            f"{repo}: unexpected version manifest")
    paths = {pkg["path"] for pkg in source["packages"].values()}
    require(paths == set(manifest["packages"]), f"{repo}: package paths differ from the manifest")
    require(exists("scripts/check_skill_version.py"), f"{repo}: missing version checker")
    for skill in group["skills"]:
        name = skill["id"]
        snapshot = source["packages"][name]
        path = snapshot["path"]
        release = manifest["packages"][path]
        require(release["id"] == name and manifest["skills"][path + "/SKILL.md"] == path,
                f"{repo}: expected a public entry for {name}")
        require(set(release.get("aliases", [])) <= set(skill["aliases"]), f"{name}: missing former ID")
        for key in ("version", "channel", "result_impact", "checks", "runtime"):
            require(snapshot.get(key) == release.get(key), f"{repo}: {name} differs in {key}")
        deps = manifest["dependencies"].get(path, [])
        require(snapshot["dependencies"] == deps, f"{repo}: {name} dependency mismatch")
        for location in links(skill, snapshot) | set(deps):
            require(exists(location), f"{repo}: {name} missing path {location}")


def check_local(root, source, group):
    directory = (root / group["repo"]).resolve(strict=True)
    revision = source["revision"] or source.get("candidate") or source["base"]
    actual = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=directory, text=True).strip()
    require(actual == revision, f"{group['repo']}: expected {revision}, found {actual}")
    tracked = subprocess.check_output(["git", "ls-tree", "-r", "--name-only", "-z", source["revision"] or source["base"]],
                                      cwd=directory).decode().split("\0")
    missing = {name for name, pkg in source["packages"].items()
               if pkg["path"] + "/SKILL.md" not in tracked}
    require(missing == set(source["unpublished"]), f"{group['repo']}: check unpublished entries {missing}")
    if source["revision"] or source.get("candidate"):
        tracked = subprocess.check_output(["git", "ls-tree", "-r", "--name-only", "-z", revision],
                                          cwd=directory).decode().split("\0")
        require(all(pkg["path"] + "/SKILL.md" in tracked for pkg in source["packages"].values()),
                f"Candidate lacks public entry points: {directory.name}")
        subprocess.run(["git", "diff", "--quiet", revision, "--", CATALOG, MANIFEST],
                       cwd=directory, check=True)
        require({CATALOG, MANIFEST} <= set(tracked), f"Untracked source files: {directory.name}")
    compare(source, group, read(directory / CATALOG), read(directory / MANIFEST),
            lambda path: (directory / path).exists() and (directory / path).resolve().is_relative_to(directory))


def fetch_json(url):
    with urlopen(url, timeout=30) as response:
        return json.load(response, object_pairs_hook=unique_fields)


def check_published(source, group):
    # 固定提交负责还原目录。另查主分支的目录和版本字段，其他文档变化无需换版。
    repo = group["repo"]
    api = f"https://api.github.com/repos/VeryMath/{repo}"
    revision = source["revision"]
    require(revision, f"{repo}: missing published Git revision. Keep the last complete catalog.")
    latest = fetch_json(api + "/commits/main")["sha"]
    for ref in dict.fromkeys([revision, latest]):
        raw = f"https://raw.githubusercontent.com/VeryMath/{repo}/{ref}/"
        tree = fetch_json(f"{api}/git/trees/{ref}?recursive=1")
        require(not tree["truncated"], f"{repo}: incomplete Git tree {ref}")
        paths = {node["path"] for node in tree["tree"] if node["mode"] in {"100644", "100755", "040000"}}
        compare(source, group, fetch_json(raw + CATALOG), fetch_json(raw + MANIFEST), paths.__contains__)


def digest(data):
    return sha256(json.dumps(data, ensure_ascii=False, sort_keys=True, allow_nan=False,
                            separators=(",", ":")).encode()).hexdigest()


def checked_methods(sources, trial_root):
    evidence = read(DATA / "skill_checks.json")
    require(evidence["kind"] == "declared_commands", "Unknown verification type")
    date.fromisoformat(evidence["checked_on"])
    packages = {key:(source, pkg) for source in sources["groups"]
                for key, pkg in source["packages"].items()}
    trials = {}
    if trial_root is not None:
        for path in sorted(trial_root.glob("*/verymath.lock.json")):
            lock = read(path)
            revision = lock.pop("revision")
            require(digest(lock) == revision, f"Edited trial record: {path.parent.name}")
            trials[revision] = lock
    checked = set()
    for revision, entries in evidence["records"].items():
        require(re.fullmatch("[0-9a-f]{64}", revision) and entries, "Invalid trial revision")
        for name in entries:
            require(name in packages and name not in checked, f"Unknown or duplicate trial for {name}")
            source, package = packages[name]
            commit = evidence["commits"][source["id"]]
            require(package["checks"] and commit == (source["revision"] or source.get("candidate")),
                    f"Stale verification for {name}")
            if trial_root is not None:
                require(revision in trials, f"Missing trial evidence for {name}")
                lock = trials[revision]
                receipt = lock["verification"]["trial"]
                require(receipt["state"] == "checked" and receipt["checked_at"][:10] == evidence["checked_on"]
                        and lock["packages"][name]["commit"] == commit, f"Unverified version: {name}")
                commands = [digest(shlex.split(cmd)) for cmd in package["checks"]]
                tests = receipt["tests"][name]
                require(commands == [test["command_digest"] for test in tests]
                        and all(test["commit"] == commit for test in tests), f"Command mismatch: {name}")
            checked.add(name)
    return len(checked)


def validate(root=None, published=False, trial_root=None):
    sources = read(DATA / "skill_sources.json")
    require(sources["schema_version"] == 1, "Unknown snapshot schema")
    date.fromisoformat(sources["checked_on"])
    topics = read(DATA / "skill_topics.json")
    for name in ("tasks", "directions"):
        topics[name] = unique([item["id"] for item in topics[name]], name)
    ids = unique([item["id"] for item in sources["groups"]], "group IDs")
    files = {p.stem for p in (DATA / "skill_catalogs").glob("*.json")}
    require(ids == files, f"Missing or unlisted snapshots: {ids ^ files}")
    repositories = {r["name"] for r in read(DATA / "repositories.json") if r["name"].startswith("AI4Math-")}
    seen = {}
    catalogs = []
    for source in sources["groups"]:
        group = read(DATA / "skill_catalogs" / (source["id"] + ".json"))
        check_group(source, group, topics, seen)
        catalogs.append((source, group))
    names = unique([group["repo"] for _, group in catalogs], "repositories")
    require(names == repositories, f"Repository list differs: {names ^ repositories}")
    entries = [s for _, group in catalogs for s in group["skills"]]
    unique([s["id"] for s in entries], "public IDs")
    require(set(topics["featured"]) == topics["tasks"], "Some tasks lack starter examples")
    for key, choices in topics["featured"].items():
        valid = {s["id"] for s in entries if key in s["tasks"]}
        require(0 < len(choices) <= 3 and unique(choices, key) <= valid,
                f"{key}: starter examples disagree with the catalog")
    for source, group in catalogs:
        if root is not None:
            check_local(root, source, group)
        if published:
            check_published(source, group)
    return {"repositories": len(catalogs), "entries": sum(len(g["skills"]) for _, g in catalogs),
            "checked_methods":checked_methods(sources, trial_root), "trial_records_checked":trial_root is not None,
            "checked_on": sources["checked_on"], "local_sources": root is not None, "published": published}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Verify the read-only VeryMath catalog snapshot")
    parser.add_argument("--repos-root", type=Path, help="Parent of the checked-out AI4Math repositories")
    parser.add_argument("--published", action="store_true", help="Compare exact source commits and current main")
    parser.add_argument("--trials-root", type=Path, help="Local directory of trial projects with exact locks")
    args = parser.parse_args()
    print(json.dumps(validate(args.repos_root, args.published, args.trials_root), ensure_ascii=False))
