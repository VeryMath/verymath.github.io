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
        cls.groups = json.loads((ROOT / "_data/skill_groups.json").read_text(encoding="utf-8"))
        cls.rows = [n for n in descendants(cls.page) if "vm-dir-row" in n.classes]

    def test_home_links_without_embedding_rows(self):
        links = [n for n in descendants(self.home) if n.attrs.get("href") == "/skills/"]
        self.assertTrue(any("vm-nav-link" in n.classes for n in links))
        self.assertTrue(any("查看全部 45 个 Skill" in n.text() for n in links))
        self.assertFalse(any("vm-dir-row" in n.classes for n in descendants(self.home)))

    def test_catalog_and_repository_cards_agree(self):
        self.assertEqual(len(self.groups), 9)
        self.assertEqual(len(self.rows), 45)
        self.assertEqual(len({n.attrs["id"] for n in self.rows}), 45)
        for group in self.groups:
            body = find_one(self.page, lambda n: n.attrs.get("data-repo") == group["repo"])
            rows = [n for n in descendants(body) if "vm-dir-row" in n.classes]
            self.assertEqual([n.attrs["id"] for n in rows], [s["id"] for s in group["skills"]])
            link = find_one(self.home, lambda n: "vm-repo-open" in n.classes and
                            n.attrs["href"] == "https://github.com/VeryMath/" + group["repo"])
            self.assertIn(f"{len(rows)} 个技能", link.text())

    def test_paths_language_and_review_status(self):
        self.assertEqual({n.attrs["id"] for n in self.rows if "data-review" in n.attrs}, set())
        self.assertFalse(any("评审中" in n.text() or "In review" in n.text()
                             for n in descendants(self.page)))
        for row in self.rows:
            name = row.attrs["id"]
            path = name if name == "sagemath-skill" else f"skills/{name}"
            repo = row.parent.attrs["data-repo"]
            base = f"https://github.com/VeryMath/{repo}"
            self.assertEqual(row.attrs["data-path"], path)
            title = find_one(row, lambda n: "vm-dir-name" in n.classes)
            self.assertEqual(title.attrs["href"], f"{base}/tree/main/{path}")
            resource = find_one(row, lambda n: "vm-dir-resource" in n.classes)
            use = find_one(row, lambda n: "vm-dir-use" in n.classes)
            for lang in ("zh", "en"):
                self.assertTrue(find_one(use, lambda n: "lang-" + lang in n.classes).text())
                href = find_one(resource, lambda n: "lang-" + lang in n.classes).attrs["href"]
                self.assertTrue(href.startswith(f"{base}/blob/main/"))
                self.assertNotIn("@lang", href)
