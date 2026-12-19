import asyncio
from playwright.async_api import async_playwright

async def test_local_demo():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        url = 'https://dist-lake-psi-56.vercel.app'
        await page.goto(url, wait_until='networkidle', timeout=30000)

        # Click "Connection" button to open modal
        conn_btn = page.locator('button:has-text("Connection")').first
        await conn_btn.click()
        await page.wait_for_timeout(1000)

        # Click "Use local demo" button
        local_btn = page.locator('button:has-text("Use local demo")').first
        await local_btn.click()
        await page.wait_for_timeout(2000)

        # Check if modal closed and we're in demo mode
        content = await page.content()
        print("After local demo click, page length:", len(content))

        # Try to navigate to Incidents page
        incidents_nav = page.locator('button:has-text("Incidents")').first
        await incidents_nav.click()
        await page.wait_for_timeout(2000)

        # Check for incident content
        content2 = await page.content()
        if 'INC-042' in content2 or 'Pool saturated' in content2:
            print("Incident INC-042 found!")
        else:
            print("Incident not found yet")

        # Try to click "Verify & retain"
        verify_btn = page.locator('button:has-text("Verify & retain")').first
        if await verify_btn.count() > 0:
            await verify_btn.click()
            await page.wait_for_timeout(2000)
            print("Verify & retain clicked")

        # Try Intelligence Arena
        arena_nav = page.locator('button:has-text("Arena")').first
        await arena_nav.click()
        await page.wait_for_timeout(2000)

        content3 = await page.content()
        if 'Compare' in content3:
            print("Arena page loaded")

        # Try "Try upstream outage"
        upstream_btn = page.locator('button:has-text("Try upstream outage")').first
        if await upstream_btn.count() > 0:
            await upstream_btn.click()
            await page.wait_for_timeout(2000)
            print("Upstream outage test clicked")

        # Take screenshot
        await page.screenshot(path='live_demo_test.png', full_page=True)
        print("Screenshot saved")

        await browser.close()

asyncio.run(test_local_demo())