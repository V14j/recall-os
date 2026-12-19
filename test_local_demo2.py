import asyncio
from playwright.async_api import async_playwright

async def test_local_demo():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        url = 'https://dist-lake-psi-56.vercel.app'
        await page.goto(url, wait_until='networkidle', timeout=30000)

        # Wait a bit more for page to fully load
        await page.wait_for_timeout(3000)

        # Try to find and click the Connection button using different approaches
        # First, let's see what's on the page
        content = await page.content()

        # Look for the connection button by onclick attribute
        conn_btn = page.locator('button[onclick="setup()"]').first
        if await conn_btn.count() > 0:
            print("Found Connection button via onclick")
            try:
                await conn_btn.click(timeout=5000)
                await page.wait_for_timeout(2000)
            except Exception as e:
                print(f"Click failed: {e}")

        # Check for modal
        modal = page.locator('[role="dialog"], .modal, .overlay').first
        if await modal.count() > 0:
            print("Modal found")

        # Try to find "Use local demo" button
        local_btn = page.locator('button:has-text("Use local demo")').first
        if await local_btn.count() > 0:
            print("Found Use local demo button")
            try:
                await local_btn.click(timeout=5000)
                await page.wait_for_timeout(2000)
                print("Clicked Use local demo")
            except Exception as e:
                print(f"Local demo click failed: {e}")
        else:
            print("Use local demo button not found")
            # List all buttons
            buttons = await page.locator('button').all()
            for btn in buttons:
                try:
                    text = await btn.text_content()
                    if text and 'local' in text.lower():
                        print(f"  Local-related button: {text}")
                except:
                    pass

        # Take screenshot
        await page.screenshot(path='live_demo_test2.png', full_page=True)
        print("Screenshot saved")

        await browser.close()

asyncio.run(test_local_demo())