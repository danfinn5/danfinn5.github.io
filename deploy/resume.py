"""Print the résumé from the Astro build and check it against the web page."""
from io import BytesIO
import os
import re
import subprocess
import sys
import unicodedata
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright
from pypdf import PdfReader

sys.dont_write_bytecode = True
from public import PHONE, WEB

PDF = "resume/Daniel-Finn-Resume.pdf"


def normalized(text):
    # Ignore line wraps, list markers and font ligatures. Keep punctuation and order.
    return re.sub(r"[\s•]+", "", unicodedata.normalize("NFKC", text))


def check_pdf(data, page):
    reader = PdfReader(BytesIO(data))
    if len(reader.pages) != 1:
        raise ValueError("The résumé must fit on one page")
    pdf = reader.pages[0]
    text = pdf.extract_text()
    article = page.locator(".resume-copy")
    if PHONE.search(text):
        raise ValueError("Check the résumé for a private phone number")
    if normalized(text) != normalized(article.text_content()):
        raise ValueError("PDF text or reading order changed. Run python deploy/resume.py")
    urls = {str(a.get_object()["/A"]["/URI"]) for a in pdf["/Annots"]}
    expected = set(article.locator("a").evaluate_all("(links) => links.map(a => a.href)"))
    if urls != expected or any(urlsplit(url).scheme not in ("https", "mailto") for url in urls):
        raise ValueError("PDF links differ from web links or contain local URLs")


def render():
    subprocess.run(["pnpm", "exec", "astro", "build"], cwd=WEB, check=True)
    dist = (WEB / "dist").resolve()

    def local_asset(route):
        url = urlsplit(route.request.url)
        file = (dist / url.path.lstrip("/")).resolve()
        if url.netloc == "localhost" and file.is_relative_to(dist) and file.is_file():
            route.fulfill(path=file)
        else:
            route.abort()

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        page = browser.new_page(java_script_enabled=False)
        page.route("**/*", local_asset)
        page.goto("http://localhost/resume/index.html")
        data = page.pdf(prefer_css_page_size=True, print_background=True, tagged=True)
        check_pdf(data, page)
        browser.close()
    target = WEB / "public" / PDF
    target.parent.mkdir(exist_ok=True)
    target.write_bytes(data)
    print("Updated", target)


if __name__ == "__main__":
    render()
