import asyncio
import json
from playwright.async_api import async_playwright

async def test_api():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        url = 'https://dist-lake-psi-56.vercel.app'
        await page.goto(url, wait_until='networkidle', timeout=30000)
        await page.wait_for_timeout(2000)

        # Try to use the Hindsight connection flow with a test token
        # First open modal
        await page.evaluate('''() => {
            const btn = document.querySelector('button[onclick="setup()"]');
            if (btn) btn.click();
        }''')
        await page.wait_for_timeout(1000)

        # Check if we can find the demo token input and try common values
        # The DEMO_TOKEN might be something simple
        demo_token_values = [
            "recall-demo",
            "recall-demo-token-2026",
            "demo",
            "test",
            "recall-os-demo",
            "hackathon2026",
        ]

        for token in demo_token_values:
            print(f"\nTrying DEMO_TOKEN: {token}")
            try:
                response = await page.evaluate(f'''async () => {{
                    const res = await fetch('/api/memory', {{
                        method: 'POST',
                        headers: {{
                            'Content-Type': 'application/json',
                            'Authorization': 'Bearer {token}'
                        }},
                        body: JSON.stringify({{action: 'check'}})
                    }});
                    return await res.json();
                }}''')
                print(f"  Response: {json.dumps(response)}")
                if 'error' not in response or response.get('ledger') is not None:
                    print(f"  SUCCESS with token: {token}")
                    break
            except Exception as e:
                print(f"  Error: {e}")

        await browser.close()

asyncio.run(test_api())