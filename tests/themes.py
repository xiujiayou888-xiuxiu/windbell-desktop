"""Offline smoke test of the community build. No WebView2 bridge or real apps."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
page_file = root / "src/summer/installer/build/app.html"
with sync_playwright() as pl:
    browser = pl.chromium.launch(headless=True, executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.context.set_offline(True)
    page.emulate_media(reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(page_file.as_uri() + "#61", wait_until="domcontentloaded")
    page.wait_for_function("typeof scene !== 'undefined' && !!scene && !locked")
    for number in range(1, 91):
        page.evaluate("n => {closeLayers();changeTheme(n);used()}", number)
        page.wait_for_function("n => current === n && !locked && scene.isConnected", arg=number,timeout=5000)
        page.wait_for_timeout(85)
        assert not errors, (number, errors)
        if number in (8,45,61):
            page.wait_for_timeout(600)
            page.screenshot(path=root / "qa" / f"theme-{number}.png")
    assert page.evaluate("art.length===146 && allThemes.length===90")
    print("90 themes mounted without page errors")
    browser.close()

