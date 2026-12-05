"""Manual e2e when desktop VS Code can't run (no GTK): start the VS Code *web server* build with the
.vsix installed, then type /** + Enter in real files through Chromium and print the files.
Setup: see e2e/README.md."""
import sys, time, pathlib
from playwright.sync_api import sync_playwright
import os
WS = os.environ.get("WS", "/tmp/vsserver/ws")
files = sys.argv[1:]
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage"])
    pg = b.new_page(viewport={"width": 1400, "height": 900})
    pg.goto(f"http://127.0.0.1:8123/?folder={WS}")
    pg.wait_for_selector(".monaco-workbench", timeout=60000)
    time.sleep(6)
    for f in files:
        pg.keyboard.press("Control+p"); time.sleep(1)
        pg.keyboard.type(f); time.sleep(1); pg.keyboard.press("Enter"); time.sleep(3)
        pg.click(".monaco-editor .view-lines"); time.sleep(0.5)
        pg.keyboard.press("Control+Home"); time.sleep(0.3)
        pg.keyboard.type("/**"); time.sleep(0.3)
        pg.keyboard.press("Enter"); time.sleep(2)
        pg.keyboard.press("Control+s"); time.sleep(1.5)
        print("=====", f); print(pathlib.Path(WS, f).read_text())
    pg.screenshot(path="/tmp/vsserver/shot.png")
    b.close()
