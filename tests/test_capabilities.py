import unittest
from pathlib import Path

from test_contributors import DOMParser, descendants, find_one


ROOT = Path(__file__).resolve().parents[1]
EXPECTED = [
    ("Literature & Paper Research", "文献与论文研究", "AI4Math-Paper-Reading"),
    ("Modeling & Optimization", "数学建模与优化", "AI4Math-Optimization"),
    ("Computation & Experiments", "数学计算与实验", "AI4Math-Computational-Mathematics"),
    ("Proof & Formalization", "数学证明与形式化", "AI4Math-Lean-Agents"),
    ("Problem Discovery & Auto-Research", "问题发现与自动科研", "AI4Math-Auto-Research"),
    ("Evolving Research", "演化式研究", "AI4Math-Evolving"),
    ("Scientific Writing & Communication", "科研写作与表达", "AI4Math-Writing"),
    ("Textbook Learning & Teaching", "教材学习与教学", "VeryMath-textbook-copilot"),
]


class CapabilityHomepageTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        parser = DOMParser()
        parser.feed((ROOT / "index.md").read_text(encoding="utf-8"))
        cls.section = find_one(
            parser.root,
            lambda node: node.tag == "section"
            and node.attrs.get("id") == "capabilities",
        )
        cls.list_node = find_one(
            cls.section,
            lambda node: node.tag == "ul"
            and "vm-capability-list" in node.classes,
        )
        cls.items = [
            child
            for child in cls.list_node.children
            if not isinstance(child, str) and "vm-capability" in child.classes
        ]

    def test_eight_bilingual_capabilities_are_in_the_expected_order(self):
        self.assertEqual(len(self.items), 8)
        for number, (item, expected) in enumerate(zip(self.items, EXPECTED), start=1):
            with self.subTest(capability=expected[2]):
                title = find_one(
                    item,
                    lambda node: "vm-capability-title" in node.classes,
                )
                en = find_one(title, lambda node: "lang-en" in node.classes)
                zh = find_one(title, lambda node: "lang-zh" in node.classes)
                self.assertEqual(en.text(), expected[0])
                self.assertEqual(zh.text(), expected[1])

                marker = find_one(
                    item,
                    lambda node: "vm-capability-number" in node.classes,
                )
                self.assertTrue(marker.text().startswith(f"{number:02d}"))

    def test_every_capability_has_descriptions_and_an_existing_repo_entrypoint(self):
        self.assertEqual(len(self.items), len(EXPECTED))
        for item, expected in zip(self.items, EXPECTED):
            with self.subTest(capability=expected[2]):
                description = find_one(
                    item,
                    lambda node: node.tag == "p",
                )
                for language in ("en", "zh"):
                    text = find_one(
                        description,
                        lambda node: f"lang-{language}" in node.classes,
                    ).text()
                    self.assertGreater(len(text), 12)

                link = find_one(
                    item,
                    lambda node: node.tag == "a"
                    and "vm-capability-link" in node.classes,
                )
                self.assertEqual(
                    link.attrs.get("href"),
                    f"https://github.com/VeryMath/{expected[2]}",
                )
                self.assertEqual(
                    len([
                        node for node in descendants(link)
                        if "lang-en" in node.classes or "lang-zh" in node.classes
                    ]),
                    2,
                )

    def test_heading_distinguishes_research_and_teaching(self):
        heading = find_one(
            self.section,
            lambda node: node.attrs.get("id") == "vm-capabilities-title",
        )
        self.assertIn("七类科研能力 · 一类教学能力", heading.text())
        self.assertIn(
            "vm-capability-education",
            self.items[-1].classes,
        )

    def test_editorial_grid_adapts_to_tablet_and_mobile(self):
        css = (ROOT / "assets/css/vm-home.css").read_text(encoding="utf-8")
        self.assertIn("grid-template-columns: repeat(4, minmax(0, 1fr))", css)
        self.assertIn(".vm-capabilities .vm-capability:nth-child(n)", css)
        self.assertIn("grid-template-columns: repeat(2, minmax(0, 1fr))", css)
        self.assertIn(".vm-capability-link:focus-visible", css)


if __name__ == "__main__":
    unittest.main()
