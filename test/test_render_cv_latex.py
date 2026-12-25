import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import yaml


ROOT = Path(__file__).resolve().parents[1]


class PeopleLinksTest(unittest.TestCase):
    def render(self, advisor_url="https://example.org/adviser"):
        cv = {
            "cv": {
                "name": "Self Person",
                "sections": {
                    "Education": [
                        {
                            "institution": "Example University",
                            "highlights": ["Advisor: Prof. Alex Adviser & A. Adviser; Alex Adviserson"],
                        }
                    ],
                    "Publications": [
                        {
                            "title": "Example paper",
                            "authors": ["A. Adviser", "Self Person", "Unknown Person"],
                            "publisher": "Example Conference",
                            "ccf": "B",
                        },
                        {
                            "title": "Preprint paper",
                            "authors": ["Self Person"],
                            "publisher": "arXiv preprint",
                        },
                    ],
                },
            }
        }
        people = {
            "self": {"name": "Self Person", "url": "/"},
            "advisor": {"name": "Alex Adviser", "url": advisor_url, "aliases": ["A. Adviser"]},
        }
        config = {"url": "https://example.org", "baseurl": "/research/"}
        with tempfile.TemporaryDirectory() as directory:
            temporary = Path(directory)
            for name, data in (("cv", cv), ("people", people), ("config", config)):
                (temporary / f"{name}.yml").write_text(yaml.safe_dump(data), encoding="utf-8")
            output = temporary / "cv.tex"
            result = subprocess.run(
                [
                    sys.executable,
                    str(ROOT / "bin/render_cv_latex.py"),
                    "--cv", str(temporary / "cv.yml"),
                    "--people", str(temporary / "people.yml"),
                    "--config", str(temporary / "config.yml"),
                    "--tex", str(output),
                    "--no-pdf",
                ],
                capture_output=True,
                text=True,
            )
            self.assertEqual(result.returncode, 0, result.stderr)
            return output.read_text(encoding="utf-8")

    def test_author_aliases_link_and_self_keeps_emphasis(self):
        output = self.render()
        self.assertIn(r"\href{https://example.org/adviser}{A. Adviser}", output)
        self.assertIn(r"\href{https://example.org/research/}{\textbf{\underline{Self Person}}}", output)
        self.assertIn(", and Unknown Person", output)

    def test_advisors_link_without_changing_titles_or_partial_names(self):
        output = self.render()
        self.assertIn(
            r"\textbf{Advisor:} Prof. \href{https://example.org/adviser}{Alex Adviser}"
            r" \& \href{https://example.org/adviser}{A. Adviser}; Alex Adviserson",
            output,
        )
        changed = self.render(advisor_url="https://example.net/new-profile")
        self.assertIn(r"\href{https://example.net/new-profile}{Alex Adviser}", changed)
        self.assertNotIn("https://example.org/adviser", changed)

    def test_header_links_visible_name_without_changing_metadata(self):
        output = self.render()
        self.assertIn(r"\name{Self}{Person}", output)
        self.assertIn(r"\href{https://example.org/research/}{#1}", output)

    def test_publication_ccf_rank_renders_only_when_present(self):
        output = self.render()
        self.assertIn(r"\emph{Example Conference}\enspace {\small\textcolor{color1}{\textbf{[CCF-B]}}}", output)
        self.assertIn(r"\emph{arXiv preprint}", output)
        self.assertNotIn(r"\emph{arXiv preprint}\enspace", output)


if __name__ == "__main__":
    unittest.main()
