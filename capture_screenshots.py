from playwright.sync_api import sync_playwright
import os

with sync_playwright() as pw:
    chromium_path = os.environ.get('PLAYWRIGHT_CHROMIUM_PATH') or pw.chromium.executable_path
    browser = pw.chromium.launch(executable_path=chromium_path, args=['--no-sandbox'])

    viewports = [
        (1920, 1080, "1920x1080_presentation"),
        (1440, 900, "1440x900_desktop"),
        (1366, 768, "1366x768_laptop"),
        (768, 1024, "768x1024_tablet"),
        (390, 844, "390x844_mobile"),
        (320, 568, "320x568_small_mobile"),
    ]

    pages_to_capture = [
        (0, "home"),
        (1, "incidents"),
        (2, "universe"),
        (3, "arena"),
    ]

    for width, height, vp_name in viewports:
        page = browser.new_page(viewport={'width': width, 'height': height})
        page.goto('http://127.0.0.1:3000')
        page.wait_for_timeout(1000)

        for page_num, page_name in pages_to_capture:
            page.evaluate(f'go({page_num})')
            page.wait_for_timeout(800)

            filename = f'screenshots/{vp_name}_{page_name}.png'
            page.screenshot(path=filename, full_page=True)
            print(f'Captured: {filename}')

        page.close()

    browser.close()
    print('All screenshots captured!')