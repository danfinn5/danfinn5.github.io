"""Build one public candidate, score the example and smoke-test it locally."""
import functools
import json
import os
from pathlib import Path
import subprocess
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

# Keep a clean checkout ready for the explicit release step.
sys.dont_write_bytecode = True
from public import ROOT, WEB, PAGES, build, fingerprint
from resume import PDF, check_pdf


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        super().end_headers()


def check_resume(page, base):
    page.locator("nav").get_by_role("link", name="Résumé", exact=True).click()
    assert page.url == base + "/resume/"
    assert page.locator("h1").inner_text() == "Daniel R. Finn"
    markdown = page.get_by_role("link", name="View Markdown")
    assert markdown.get_attribute("href") == "/resume/index.md"
    source = page.request.get(base + "/resume/index.md").text()
    body = (WEB / "src/content/docs/resume.mdx").read_text().split("---", 2)[2]
    assert source.strip() == ("# Daniel R. Finn" + body).strip()
    markdown.click()
    dialog = page.get_by_role("dialog")
    dialog.wait_for()
    assert dialog.locator("pre").text_content() == source
    with page.expect_download() as event:
        dialog.get_by_role("link", name="Download Markdown").click()
    assert event.value.path().read_text() == source
    page.keyboard.press("Escape")
    assert not dialog.is_visible()
    for sample in ("https://github.com/digitalocean-labs/mcp-digitalocean/pull/531",
                   "https://docs.digitalocean.com/reference/mcp/documentation-search-api/"):
        assert sample in source and page.locator(f'main a[href="{sample}"]').first.is_visible()
    pdf = page.get_by_role("link", name="Download PDF")
    assert pdf.get_attribute("href") == "/" + PDF
    assert pdf.get_attribute("download") is not None
    with page.expect_download() as event:
        pdf.click()
    check_pdf(event.value.path().read_bytes(), page)


def exercise(base):
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        page = browser.new_page()
        page.set_default_timeout(5000)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)

        def local_only(route):
            if route.request.url.startswith(base + "/"):
                route.continue_()
            else:
                errors.append("Unexpected external request")
                route.abort()

        page.route("**/*", local_only)
        for width in [390, 1280]:
            page.set_viewport_size({"width": width, "height": 850})
            for path in PAGES:
                url = base + "/" + path.removesuffix("index.html")
                response = page.goto(url)
                assert response.ok and page.locator("h1").count() == 1, url
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), url
                if path not in ("index.html", "404.html"):
                    md = page.get_by_role("link", name="View Markdown").get_attribute("href")
                    assert md and md.endswith("/index.md")
                    response = page.request.get(base + md)
                    assert response.ok and "# " + page.locator("h1").inner_text() in response.text()
            page.goto(base)
            check_resume(page, base)
            page.goto(base)
            assert page.locator("#work li").count() == 3
            page.locator('#work h2 a[href="/cars/"]').click()
            for label, method in [("Add a second car", "PUT /collections/"),
                                  ("Delete a collection", "DELETE /collections/"),
                                  ("Find a 1988 Porsche", "GET /cars?")]:
                page.get_by_role("button", name=label).click()
                assert page.locator("pre:visible").first.inner_text().startswith(method)
            box = page.get_by_role("searchbox")
            box.fill("bicycle")
            assert page.get_by_text("No matching request.", exact=False).is_visible()
            box.fill("")
            assert page.locator("#matches details").count() == 7
            page.locator(".evaluation summary").click()
            assert "ClickHouse" in page.locator(".evaluation").inner_text()
            page.get_by_role("link", name="About", exact=True).first.click()
            assert page.locator("h1").inner_text() == "Dan Finn"
        browser.close()
    if errors:
        raise RuntimeError(errors)


def verify(dest):
    if not __debug__:
        raise RuntimeError("Python assertions must be enabled")
    result = subprocess.check_output([sys.executable, ROOT / "tools/report.py"])
    if json.loads(result) != json.loads((ROOT / "web/src/data/catalog.json").read_text()):
        raise ValueError("ClickHouse results differ from the checked-in report")
    build(dest)
    handler = functools.partial(Handler, directory=str(dest))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            exercise(f"http://127.0.0.1:{server.server_port}")
        finally:
            server.shutdown()
            thread.join()
    digest = fingerprint(dest)
    print(f"Verified portfolio SHA-256 {digest}")
    if "GITHUB_STEP_SUMMARY" in os.environ:
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as report:
            report.write(f"Passed build, file, link, search and browser checks.\n\nBuild SHA-256 `{digest}`\n")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python3 deploy/verify.py NEW_DIRECTORY")
    verify(Path(sys.argv[1]))
