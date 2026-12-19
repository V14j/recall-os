import asyncio
from playwright.async_api import async_playwright

async def test_local_demo():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        url = 'https://dist-lake-psi-56.vercel.app'
        await page.goto(url, wait_until='networkidle', timeout=30000)

        # Wait for page to fully load
        await page.wait_for_timeout(3000)

        # Use JavaScript to click the Connection button
        await page.evaluate('''() => {
            const btn = document.querySelector('button[onclick="setup()"]');
            if (btn) btn.click();
        }''')
        await page.wait_for_timeout(2000)

        # Check if modal is visible now
        modal = page.locator('#modal, [role="dialog"], .modal, .overlay').first
        if await modal.count() > 0:
            print("Modal found after JS click")

        # Check for "Use local demo" button visibility
        local_btn = page.locator('#leave, button:has-text("Use local demo")').first
        is_visible = await local_btn.is_visible()
        print(f"Use local demo visible: {is_visible}")

        # Use JS to click local demo
        await page.evaluate('''() => {
            const btn = document.getElementById('leave') || document.querySelector('button:has-text("Use local demo")');
            if (btn) btn.click();
        }''')
        await page.wait_for_timeout(2000)

        # Check if modal closed
        content = await page.content()
        print("Page length after local demo:", len(content))

        # Navigate to Incidents
        incidents_nav = page.locator('button:has-text("Incidents")').first
        await incidents_nav.click()
        await page.wait_for_timeout(2000)

        content2 = await page.content()
        if 'INC-042' in content2 or 'Pool saturated' in content2:
            print("Incident INC-042 found!")
        else:
            print("Incident not found")
            # Check for any incident content
            if 'incident' in content2.lower():
                print("Some incident content found")

        # Try Intelligence Arena
        arena_nav = page.locator('button:has-text("Arena")').first
        await arena_nav.click()
        await page.wait_for_timeout(2000)

        content3 = await page.content()
        if 'Compare' in content3 or 'Memory' in content3:
            print("Arena page loaded")

        # Try "Try upstream outage"
        upstream_btn = page.locator('button:has-text("Try upstream outage")').first
        if await upstream_btn.count() > 0:
            await page.evaluate('''() => {
                const btn = document.querySelector('button:has-text("Try upstream outage")');
                if (btn) btn.click();
            }''')
            await page.wait_for_timeout(2000)
            print("Upstream outage test clicked")

        # Take screenshot
        await page.screenshot(path='live_demo_test3.png', full_page=True)
        print("Screenshot saved")

        await browser.close()

asyncio.run(test_local_demo())