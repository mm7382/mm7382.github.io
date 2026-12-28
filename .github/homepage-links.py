"""Extract report inputs from the two Future Lab homepages."""

import argparse
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, urlunsplit

PUBLIC = "https://mm7382.github.io"
PREVIEW = "http://127.0.0.1:8765"
TEACHING = "/pec-ai-agent-training"


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hrefs = []
        self.base = None

    def handle_starttag(self, tag, attrs):
        href = dict(attrs).get("href")
        if href is None:
            return
        if tag == "base" and self.base is None:
            self.base = href
        if tag in ("a", "area"):
            self.hrefs.append(href)


def report_url(url):
    parts = urlsplit(url)
    if parts.netloc.lower() != urlsplit(PUBLIC).netloc:
        return url
    if parts.path == TEACHING or parts.path.startswith(TEACHING + "/"):
        return url
    preview = urlsplit(PREVIEW)
    return urlunsplit((preview.scheme, preview.netloc, parts.path or "/", parts.query, parts.fragment))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("site", type=Path)
    parser.add_argument("report", type=Path)
    args = parser.parse_args()
    args.report.mkdir(parents=True, exist_ok=True)
    for language, route in (("zh", "/"), ("en", "/en/")):
        page = Links()
        page.feed((args.site / (route.lstrip("/") + "index.html")).read_text(encoding="utf-8"))
        base = urljoin(PUBLIC + route, page.base or "")
        urls = (urljoin(base, href.strip()) for href in page.hrefs)
        links = {report_url(url) for url in urls if urlsplit(url).scheme in ("http", "https")}
        if not links:
            raise ValueError(f"No HTTP(S) links found on {route}")
        (args.report / f"links-{language}.txt").write_text(
            "\n".join(sorted(links)) + "\n", encoding="utf-8"
        )


if __name__ == "__main__":
    main()
