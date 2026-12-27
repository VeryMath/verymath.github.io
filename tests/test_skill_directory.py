import json
import subprocess
import unittest
from pathlib import Path

from test_contributors import DOMParser, descendants, find_one


ROOT = Path(__file__).resolve().parents[1]


def render(*args):
    html = subprocess.check_output(["ruby", "tests/render_homepage.rb", *args],
                                   cwd=ROOT, text=True, timeout=30)
    parser = DOMParser()
    parser.feed(html)
    return parser.root


class SkillDirectoryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.home = render()
        cls.page = render("--skills")
        cls.sources = json.loads((ROOT / "_data/skill_sources.json").read_text(encoding="utf-8"))["groups"]
        cls.groups = [json.loads((ROOT / "_data/skill_catalogs" / (source["id"] + ".json")).read_bytes())
                      for source in cls.sources]
        cls.topics = json.loads((ROOT / "_data/skill_topics.json").read_bytes())
        cls.rows = [n for n in descendants(cls.page) if "vm-dir-row" in n.classes]

    def test_home_links_without_embedding_rows(self):
        links = [n for n in descendants(self.home) if n.attrs.get("href") == "/skills/"]
        self.assertTrue(any("vm-nav-link" in n.classes for n in links))
        self.assertTrue(any(f"查看全部 {len(self.rows)} 个 Skill" in n.text() for n in links))
        self.assertFalse(any("vm-dir-row" in n.classes for n in descendants(self.home)))
        for task in self.topics["tasks"]:
            link = find_one(self.home, lambda n: n.attrs.get("href") == "/skills/?task=" + task["id"])
            for language in ("zh", "en"):
                self.assertIn(task[language], link.text())
        find_one(self.home, lambda n: n.tag == "form" and n.attrs.get("action") == "/skills/")

    def test_catalog_and_repository_cards_agree(self):
        self.assertEqual(len(self.groups), 9)
        self.assertGreaterEqual(len(self.rows), 52)
        self.assertEqual(len({n.attrs["id"] for n in self.rows}), len(self.rows))
        for group in self.groups:
            body = find_one(self.page, lambda n: n.attrs.get("data-repo") == group["repo"])
            rows = [n for n in descendants(body) if "vm-dir-row" in n.classes]
            self.assertEqual([n.attrs["id"] for n in rows], [s["id"] for s in group["skills"]])
            link = find_one(self.home, lambda n: "vm-repo-open" in n.classes and
                            n.attrs["href"] == "https://github.com/VeryMath/" + group["repo"])
            self.assertIn(f"{len(rows)} 个技能", link.text())

    def test_snapshot_validation(self):
        metadata = json.loads(subprocess.check_output(
            ["python3", "-B", "tools/check_skill_catalog.py"], cwd=ROOT, text=True, timeout=30))
        self.assertEqual(metadata["entries"], len(self.rows))
        self.assertEqual(metadata["repositories"], len(self.groups))
        self.assertFalse(metadata["published"])
        executed = [row for row in self.rows if find_one(row, lambda n: "vm-dir-verification" in n.classes)
                    .attrs["data-checked"] == "true"]
        self.assertEqual(len(executed), metadata["checked_methods"])

    def test_paths_language_examples_and_release_status(self):
        self.assertEqual({n.attrs["id"] for n in self.rows if "data-review" in n.attrs}, set())
        self.assertFalse(any("评审中" in n.text() or "In review" in n.text()
                             for n in descendants(self.page)))
        entries = {skill["id"]: (source, skill) for source, group in zip(self.sources, self.groups)
                   for skill in group["skills"]}
        for row in self.rows:
            name = row.attrs["id"]
            source, skill = entries[name]
            package = source["packages"][name]
            path = package["path"]
            available = name not in source["unpublished"]
            ref = source["revision"] or source["base"]
            repo = row.parent.attrs["data-repo"]
            base = f"https://github.com/VeryMath/{repo}"
            self.assertEqual(row.attrs["data-path"], path)
            self.assertEqual(row.attrs["data-version"], package["version"])
            self.assertEqual(row.attrs["data-channel"], package["channel"])
            self.assertEqual(row.attrs["data-tasks"].split(), skill["tasks"])
            self.assertEqual(row.attrs["data-directions"].split(), skill["directions"])
            title = find_one(row, lambda n: "vm-dir-name" in n.classes)
            anchor = "#example-" + name
            self.assertEqual(title.attrs["href"], f"{base}/tree/{ref}/{path}" if available else anchor)
            resource = find_one(row, lambda n: "vm-dir-resource" in n.classes)
            details = find_one(row, lambda n: n.tag == "details" and n.attrs.get("id") == anchor[1:])
            self.assertIn(package["version"], details.text())
            for check in package["checks"] + package["dependencies"]:
                self.assertIn(check, details.text())
            for lang in ("zh", "en"):
                for field, css in [("use", "purpose"), ("input", "inputs"), ("check", "check"),
                                   ("prompt", "question"), ("runtime", "runtime"), ("exclude", "exclude")]:
                    part = find_one(row, lambda n: "vm-dir-" + css in n.classes)
                    sentence = find_one(part, lambda n: "lang-" + lang in n.classes)
                    self.assertEqual(sentence.text(), skill[field + "_" + lang])
                href = find_one(resource, lambda n: "lang-" + lang in n.classes).attrs["href"]
                target = skill.get("repo_example", path + "/" + skill.get("example", "SKILL.md"))
                target = target.replace("@lang", ".zh-CN" if lang == "zh" else "")
                self.assertEqual(href, f"{base}/blob/{ref}/{target}" if available else anchor)
