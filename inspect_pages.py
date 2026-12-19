import asyncio
from playwright.async_api import async_playwright

async def inspect():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        viewports = [
            (320, 568, 'mobile'),
            (390, 844, 'mobile'),
            (768, 1024, 'tablet'),
            (1024, 768, 'laptop'),
            (1366, 768, 'laptop'),
            (1440, 900, 'desktop'),
            (1920, 1080, 'presentation'),
        ]

        pages = [
            ('/', 'home'),
            ('/arena', 'arena'),
            ('/band', 'band'),
            ('/universe', 'universe'),
        ]

        url = 'https://dist-lake-psi-56.vercel.app'

        for path, page_name in pages:
            print(f'\n=== {page_name} ===')
            for w, h, name in viewports:
                await page.set_viewport_size({'width': w, 'height': h})
                await page.goto(url + path, wait_until='networkidle', timeout=30000)

                title = await page.title()
                canvas = await page.locator('canvas').count()
                nav = await page.locator('nav, header').count()
                h1 = await page.locator('h1').count()

                body_text = await page.locator('body').inner_text()
                text_len = len(body_text)

                # Check for buttons
                buttons = await page.locator('button').count()

                print(f'  {name} ({w}x{h}): title="{title}" canvas={canvas} nav={nav} h1={h1} btns={buttons} text={text_len}')

                await page.screenshot(path=f'inspect_{page_name}_{name}_{w}x{h}.png', full_page=True)

        await browser.close()

asyncio.run(inspect())