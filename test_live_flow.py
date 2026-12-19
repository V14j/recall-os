import asyncio
from playwright.async_api import async_playwright

async def test_live():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        url = 'https://dist-lake-psi-56.vercel.app'
        await page.goto(url, wait_until='networkidle', timeout=30000)

        # Get page content
        content = await page.content()

        # Look for demo-related buttons/text
        import re
        # Find buttons
        buttons = re.findall(r'<button[^>]*>([^<]+)</button>', content)
        print("Buttons found:", buttons)

        # Look for demo/hindsight text
        if 'demo' in content.lower():
            print("Demo text found in page")
        if 'hindsight' in content.lower():
            print("Hindsight text found in page")
        if 'local' in content.lower():
            print("Local text found in page")
        if 'continue' in content.lower():
            print("Continue text found in page")

        # Try clicking "Connect Hindsight" or similar
        try:
            # Look for connect button
            connect_btn = page.locator('button:has-text("Connect")').first
            if await connect_btn.count() > 0:
                print("Found Connect button")
                await connect_btn.click()
                await page.wait_for_timeout(2000)
                content2 = await page.content()
                print("After click, page length:", len(content2))
        except Exception as e:
            print("Connect button error:", e)

        # Try "Continue in local demo"
        try:
            continue_btn = page.locator('button:has-text("Continue")').first
            if await continue_btn.count() > 0:
                print("Found Continue button")
                await continue_btn.click()
                await page.wait_for_timeout(2000)
        except Exception as e:
            print("Continue button error:", e)

        # Check for input fields
        inputs = await page.locator('input').all()
        print(f"Input fields: {len(inputs)}")
        for inp in inputs:
            try:
                placeholder = await inp.get_attribute('placeholder')
                type_attr = await inp.get_attribute('type')
                print(f"  Input: placeholder={placeholder}, type={type_attr}")
            except:
                pass

        await browser.close()

asyncio.run(test_live())