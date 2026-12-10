import unittest
from pathlib import Path

from test_contributors import DOMParser, descendants, find_one


ROOT = Path(__file__).resolve().parents[1]
RESEARCH_CAPABILITIES = [
    ("Literature & Paper Research", "文献与论文研究", "AI4Math-Paper-Reading"),
    ("Modeling & Optimization", "数学建模与优化", "AI4Math-Optimization"),
    ("Computation & Experiments", "数学计算与实验", "AI4Math-Computational-Mathematics"),
    ("Proof & Formalization", "数学证明与形式化", "AI4Math-Lean-Agents"),
    ("Problem Discovery & Auto-Research", "问题发现与自动科研", "AI4Math-Auto-Research"),
    ("Evolving Research", "演化式研究", "AI4Math-Evolving"),
    ("Scientific Writing & Communication", "科研写作与表达", "AI4Math-Writing"),
]
TEACHING_CAPABILITY = (
    "Textbook Learning & Teaching",
    "教材学习与教学",
    "VeryMath-textbook-copilot",
)


class CapabilityHomepageTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        parser = DOMParser()
        parser.feed((ROOT / "index.md").read_text(encoding="utf-8"))
        cls.document = parser.root
        cls.section = find_one(
            cls.document,
            lambda node: node.tag == "section"
            and node.attrs.get("id") == "research",
        )
        cls.projects = [
            node for node in descendants(cls.section) if "vm-work" in node.classes
        ]
        cls.skills = find_one(
            cls.section,
            lambda node: node.tag == "article"
            and "vm-work-skills" in node.classes,
        )
        cls.list_node = find_one(
            cls.skills,
            lambda node: node.tag == "ul"
            and "vm-work-capabilities" in node.classes,
        )
        cls.links = [
            node for node in descendants(cls.list_node)
            if node.tag == "a" and "vm-work-capability" in node.classes
        ]

    def test_projects_and_capabilities_share_one_research_section(self):
        anchor = find_one(
            self.document,
            lambda node: node.attrs.get("id") == "capabilities",
        )
        self.assertNotEqual(anchor.tag, "section")
        self.assertIn(anchor, list(descendants(self.section)))
        self.assertEqual(len(self.projects), 3)
        titles = [
            find_one(project, lambda node: "vm-work-title" in node.classes).text()
            for project in self.projects
        ]
        self.assertEqual(titles, ["AI4Math Skills", "co-mathematician", "Textbook Copilot"])
        self.assertEqual(self.skills.attrs.get("aria-labelledby"), "vm-skills-title")
        skills_heading = find_one(
            self.skills,
            lambda node: node.tag == "h3"
            and node.attrs.get("id") == "vm-skills-title",
        )
        self.assertEqual(skills_heading.text(), "AI4Math Skills")

    def test_single_shared_vector_teaser_precedes_projects(self):
        teaser = find_one(
            self.section,
            lambda node: node.tag == "figure" and "vm-teaser" in node.classes,
        )
        image = find_one(teaser, lambda node: node.tag == "img")
        self.assertEqual(image.attrs.get("src"), "/assets/img/verymath-teaser.svg")
        self.assertEqual(image.attrs.get("width"), "1600")
        self.assertEqual(image.attrs.get("height"), "820")
        self.assertTrue(image.attrs.get("alt"))
        self.assertTrue(image.attrs.get("data-label-en"))
        self.assertTrue(image.attrs.get("data-label-zh"))
        self.assertTrue((ROOT / "assets/img/verymath-teaser.svg").is_file())

        viewport = find_one(
            teaser, lambda node: "vm-teaser-viewport" in node.classes,
        )
        self.assertEqual(viewport.attrs.get("tabindex"), "0")
        self.assertEqual(viewport.attrs.get("role"), "region")

        full_size_link = find_one(
            teaser,
            lambda node: node.tag == "a"
            and node.attrs.get("href") == image.attrs.get("src"),
        )
        self.assertTrue(full_size_link.text().strip())

        nodes = list(descendants(self.section))
        self.assertLess(nodes.index(teaser), nodes.index(self.projects[0]))
        self.assertEqual(
            len([node for node in nodes if "vm-work-media" in node.classes]), 1,
        )
        for project in self.projects:
            self.assertFalse(any(
                "vm-work-media" in node.classes for node in descendants(project)
            ))

    def test_seven_bilingual_research_entrypoints_belong_to_skills(self):
        self.assertEqual(len(self.links), len(RESEARCH_CAPABILITIES))
        for link, expected in zip(self.links, RESEARCH_CAPABILITIES):
            with self.subTest(capability=expected[2]):
                en = find_one(link, lambda node: "lang-en" in node.classes)
                zh = find_one(link, lambda node: "lang-zh" in node.classes)
                self.assertEqual(en.text(), expected[0])
                self.assertEqual(zh.text(), expected[1])
                self.assertEqual(
                    link.attrs.get("href"),
                    f"https://github.com/VeryMath/{expected[2]}",
                )

    def test_teaching_capability_belongs_to_textbook_copilot(self):
        textbook = find_one(
            self.section,
            lambda node: "vm-work" in node.classes
            and node.attrs.get("href")
            == f"https://github.com/VeryMath/{TEACHING_CAPABILITY[2]}",
        )
        label = find_one(textbook, lambda node: "vm-work-kicker" in node.classes)
        for language, expected in zip(("en", "zh"), TEACHING_CAPABILITY[:2]):
            with self.subTest(language=language):
                text = find_one(label, lambda node: f"lang-{language}" in node.classes)
                self.assertEqual(text.text(), expected)
                self.assertNotIn(expected, self.skills.text())

    def test_merged_section_has_no_duplicate_capability_descriptions(self):
        self.assertFalse(any(
            "vm-capability-list" in node.classes
            for node in descendants(self.document)
        ))
        self.assertFalse(any(node.tag == "p" for node in descendants(self.list_node)))
        for expected in [*RESEARCH_CAPABILITIES, TEACHING_CAPABILITY]:
            for language, title in zip(("en", "zh"), expected[:2]):
                with self.subTest(capability=expected[2], language=language):
                    matches = [
                        node for node in descendants(self.section)
                        if f"lang-{language}" in node.classes and node.text() == title
                    ]
                    self.assertEqual(len(matches), 1)
        for project in self.projects:
            description = find_one(
                project,
                lambda node: "vm-work-text" in node.classes,
            )
            for language in ("en", "zh"):
                text = find_one(
                    description,
                    lambda node: f"lang-{language}" in node.classes,
                ).text()
                self.assertTrue(text.strip())

    def test_project_links_are_preserved_without_nested_anchors(self):
        section_links = [
            node for node in descendants(self.section) if node.tag == "a"
        ]
        urls = [link.attrs.get("href") for link in section_links]
        expected_repositories = [
            "co-mathematician",
            TEACHING_CAPABILITY[2],
            *[capability[2] for capability in RESEARCH_CAPABILITIES],
        ]
        for repository in expected_repositories:
            with self.subTest(repository=repository):
                self.assertEqual(
                    urls.count(f"https://github.com/VeryMath/{repository}"),
                    1,
                )
        for link in section_links:
            self.assertFalse(any(node.tag == "a" for node in descendants(link)))
        directory_link = find_one(
            self.skills,
            lambda node: node.tag == "a" and "vm-work-link" in node.classes
            and node.attrs.get("href") == "#tools",
        )
        self.assertTrue(directory_link.text().strip())
        find_one(
            self.document,
            lambda node: node.attrs.get("id") == "tools",
        )


if __name__ == "__main__":
    unittest.main()
