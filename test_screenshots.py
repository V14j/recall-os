from playwright.sync_api import sync_playwright
import os

PROD_URL = "https://dist-lake-psi-56.vercel.app"
SCREENSHOT_DIR = "screenshots"

os.makedirs(SCREENSHOT_DIR, exist_ok=True)

viewports = [
    (320, 568, "mobile-small"),
    (390, 844, "mobile-large"),
    (768, 1024, "tablet-portrait"),
    (1024, 768, "tablet-landscape"),
    (1366, 768, "laptop"),
    (1440, 900, "desktop"),
    (1920, 1080, "desktop-large"),
]

with sync_playwright() as w:
    chromium_path = os.environ.get('PLAYWRIGHT_CHROMIUM_PATH') or w.chromium.executable_path
    b = w.chromium.launch(executable_path=chromium_path, args=['--no-sandbox'])

    for width, height, name in viewports:
        p = b.new_page()
        p.goto(PROD_URL, wait_until='networkidle')
        p.wait_for_function('typeof go === "function"', timeout=10000)
        p.set_viewport_size(dict(width=width, height=height))
        p.wait_for_timeout(500)  # Let layout settle

        # Capture all 4 pages
        for page_num in [0, 1, 2, 3]:
            p.evaluate(f'go({page_num})')
            p.wait_for_timeout(300)
            screenshot_path = f"{SCREENSHOT_DIR}/{name}_page{page_num}.png"
            p.screenshot(path=screenshot_path, full_page=True)
            print(f"Captured {screenshot_path}")

        p.close()

    b.close()
    print("All screenshots captured!")