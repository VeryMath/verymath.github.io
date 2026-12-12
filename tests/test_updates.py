import subprocess
import unittest

from test_contributors import DOMParser, ROOT, descendants, find_one, localized_text


EXPECTED_NEWEST_UPDATES = [
    {
        "date": "2026.11",
        "kicker": "VeryMath × WorkBuddy",
        "category_en": "Expert Integration",
        "category_zh": "专家接入",
        "links": {
            "https://www.workbuddy.cn/",
            "https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Expert-Center",
        },
    },
    {
        "date": "2026.09",
        "kicker": "VeryMath Textbook Copilot",
        "category_en": "Desktop App",
        "category_zh": "桌面应用",
        "links": {
            "https://github.com/VeryMath/VeryMath-textbook-copilot/releases",
            "https://github.com/VeryMath/VeryMath-textbook-copilot",
        },
    },
    {
        "date": "2026.09",
        "kicker": "VeryMath Handbook",
        "category_en": "Documentation",
        "category_zh": "文档",
        "links": {
            "/handbook/HANDBOOK.zh-CN.html",
            "/handbook/HANDBOOK.html",
        },
    },
    {
        "date": "2026.09",
        "kicker": "EMNLP 2026 Findings · OptSkills × VeryMath",
        "category_en": "Skill Integration",
        "category_zh": "Skill 接入",
        "links": {
            "https://github.com/VeryMath/AI4Math-Optimization/tree/main/skills/optskills",
            "https://arxiv.org/pdf/2605.29829",
        },
    },
    {
        "date": "2026.08",
        "kicker": "DeepSeek Harness × VeryMath",
        "category_en": "Skill Support",
        "category_zh": "技能支持",
        "links": {
            "https://github.com/VeryMath",
            "https://github.com/deepseek-ai/deepseek-harness",
        },
    },
    {
        "date": "2026.08",
        "kicker": "Danus × OpenCode × DeepSeek Harness",
        "category_en": "Runtime Support",
        "category_zh": "运行支持",
        "links": {
            "https://github.com/VeryMath/AI4Math-Auto-Research/tree/main/skills/danus-helper",
            "https://github.com/VeryMath/AI4Math-Auto-Research/tree/main/skills/danus-helper-dsh",
        },
    },
    {
        "date": "2026.08",
        "kicker": "Rethlas & Archon × OpenCode",
        "category_en": "Platform Adaptation",
        "category_zh": "平台适配",
        "links": {
            "https://github.com/VeryMath/AI4Math-Auto-Research/tree/main/skills/rethlas-helper",
            "https://github.com/VeryMath/AI4Math-Auto-Research/tree/main/skills/archon-helper",
        },
    },
]


class HomepageUpdateTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.render_result = subprocess.run(
            ["ruby", str(ROOT / "tests" / "render_homepage.rb")],
            cwd=ROOT,
            capture_output=True,
            text=True,
        )
        if cls.render_result.returncode != 0:
            return

        parser = DOMParser()
        parser.feed(cls.render_result.stdout)
        cls.document = parser.root
        cls.section = find_one(
            cls.document,
            lambda node: node.tag == "section"
            and node.attrs.get("aria-labelledby") == "vm-news-title",
        )
        cls.announcements = [
            node
            for node in descendants(cls.section)
            if "vm-announcement" in node.classes
        ]

    def test_star_count_uses_a_non_stale_loading_fallback(self):
        star_count = find_one(
            self.document,
            lambda node: node.attrs.get("id") == "vm-star-count",
        )
        self.assertEqual(star_count.text(), "—")
        self.assertEqual(star_count.attrs.get("aria-label"), "Star count loading")

    def test_repository_list_has_one_link_per_task(self):
        directory = find_one(self.document, lambda node: node.attrs.get("id") == "tools")
        entries = [node for node in descendants(directory) if "vm-project" in node.classes]
        self.assertTrue(entries)
        for entry in entries:
            link = find_one(entry, lambda node: node.tag == "a")
            repo = find_one(entry, lambda node: node.tag == "h3")
            self.assertEqual(link.attrs["href"], "https://github.com/VeryMath/" + repo.text())
            for lang in ("en", "zh"):
                self.assertTrue(localized_text(entry, "vm-repo-task", lang))
                self.assertTrue(localized_text(entry, "vm-repo-summary", lang))

    def test_previous_updates_keep_their_anchors_and_expand_individually(self):
        self.assertEqual(self.announcements[0].tag, "article")
        for announcement in self.announcements[1:]:
            with self.subTest(update=announcement.attrs["id"]):
                self.assertEqual(announcement.tag, "details")
                self.assertNotIn("open", announcement.attrs)
                summary = find_one(announcement, lambda node: node.tag == "summary")
                self.assertTrue(localized_text(summary, "vm-announcement-title", "zh"))
                self.assertTrue(localized_text(summary, "vm-announcement-title", "en"))
        course = find_one(self.document, lambda node: node.attrs.get("id") == "course-summer-2026")
        self.assertEqual(course.tag, "details")
        self.assertTrue(any(
            node.attrs.get("href") == "#course-summer-2026" for node in descendants(self.document)
        ))

    def test_updates_are_separate_and_newest_first(self):
        self.assertEqual(self.render_result.returncode, 0, self.render_result.stderr)
        self.assertGreaterEqual(len(self.announcements), len(EXPECTED_NEWEST_UPDATES))

        for announcement, expected in zip(
            self.announcements[:len(EXPECTED_NEWEST_UPDATES)], EXPECTED_NEWEST_UPDATES
        ):
            with self.subTest(kicker=expected["kicker"]):
                date = find_one(
                    announcement,
                    lambda node: "vm-announcement-date" in node.classes,
                )
                category = find_one(date, lambda node: node.tag == "strong")
                category_en = find_one(
                    category, lambda node: "lang-en" in node.classes
                )
                category_zh = find_one(
                    category, lambda node: "lang-zh" in node.classes
                )
                kicker = find_one(
                    announcement,
                    lambda node: "vm-announcement-kicker" in node.classes,
                )
                title = find_one(
                    announcement,
                    lambda node: "vm-announcement-title" in node.classes,
                )
                links = {
                    node.attrs["href"]
                    for node in descendants(announcement)
                    if node.tag == "a" and "href" in node.attrs
                }

                self.assertIn(expected["date"], date.text())
                self.assertEqual(category_en.text(), expected["category_en"])
                self.assertEqual(category_zh.text(), expected["category_zh"])
                self.assertEqual(kicker.text(), expected["kicker"])
                self.assertEqual(
                    len([node for node in descendants(title) if "lang-en" in node.classes]),
                    1,
                )
                self.assertEqual(
                    len([node for node in descendants(title) if "lang-zh" in node.classes]),
                    1,
                )
                self.assertTrue(expected["links"].issubset(links))

    def test_optskills_copy_names_the_paper_source_without_validation_claims(self):
        optskills = self.announcements[3]
        text = optskills.text()
        kicker = find_one(
            optskills,
            lambda node: "vm-announcement-kicker" in node.classes,
        )

        self.assertTrue(kicker.text().startswith("EMNLP 2026 Findings"))
        self.assertNotIn("arXiv", kicker.text())
        self.assertIn("EMNLP 2026 Findings", text)
        self.assertIn(
            "OptSkills 现已加入 AI4Math-Optimization，内含 103 个优化问题原型。",
            text,
        )
        self.assertNotIn("Representative checks", text)
        self.assertNotIn("代表性验证", text)

    def test_optskills_footer_has_only_skill_and_paper_links(self):
        optskills = self.announcements[3]
        skill_link = find_one(
            optskills,
            lambda node: node.tag == "a"
            and node.attrs.get("href")
            == "https://github.com/VeryMath/AI4Math-Optimization/tree/main/skills/optskills",
        )
        links = {
            node.attrs["href"]
            for node in descendants(optskills)
            if node.tag == "a" and "href" in node.attrs
        }

        self.assertEqual(links, EXPECTED_NEWEST_UPDATES[3]["links"])
        self.assertEqual(
            find_one(skill_link, lambda node: "lang-en" in node.classes).text(),
            "OptSkills",
        )
        self.assertEqual(
            find_one(skill_link, lambda node: "lang-zh" in node.classes).text(),
            "OptSkills",
        )

    def test_optimization_repository_count_includes_optskills(self):
        optimization_card = find_one(
            self.document,
            lambda node: "vm-project" in node.classes
            and any(
                child.tag == "h3" and child.text() == "AI4Math-Optimization"
                for child in descendants(node)
            ),
        )

        self.assertIn("6 skills", optimization_card.text())
        self.assertIn("6 个技能", optimization_card.text())


if __name__ == "__main__":
    unittest.main()
