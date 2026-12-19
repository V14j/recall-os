import json
import os
from datetime import datetime, timezone
from pathlib import Path
from playwright.async_api import async_playwright
import asyncio

TARGET = os.environ.get('RECALL_OS_URL', 'https://dist-lake-psi-56.vercel.app').rstrip('/')
ORIGIN = TARGET
ROOT = Path(__file__).resolve().parent
REPORT = ROOT / 'evaluation' / 'production-browser.json'
report = {
    'target': TARGET,
    'startedAt': datetime.now(timezone.utc).isoformat(),
    'freshContexts': [],
    'checks': {},
    'network': [],
    'pageErrors': [],
    'status': 'running'
}

async def wait_live(page):
    await page.goto(TARGET, wait_until='networkidle', timeout=120000)
    await page.wait_for_function('verifying === null', timeout=120000)
    connected = await page.evaluate('liveVerified')
    if not connected:
        error = await page.evaluate('liveError')
        raise AssertionError(f'Production live verification failed: {error}')
    await page.get_by_role('button', name='Hindsight Live Connected').first.wait_for()

async def run():
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        context = await browser.new_context(viewport={'width': 1440, 'height': 900})
        page = await context.new_page()
        page.set_default_timeout(120000)
        page.on('pageerror', lambda error: report['pageErrors'].append(str(error)))
        page.on('response', lambda response: report['network'].append({'url': response.url, 'status': response.status}) if response.url.startswith('http') else None)

        await wait_live(page)
        report['freshContexts'].append('Automatic live status passed with empty cookies and storage')
        report['checks']['liveStatus'] = await page.locator('#provider').inner_text()
        assert await page.evaluate('document.cookie.includes("recall_judge")') is False, 'HttpOnly session cookie leaked to JavaScript'
        html = await page.content()
        for forbidden in ['DEMO_TOKEN', 'HINDSIGHT_KEY', 'SUPABASE_SERVICE_KEY', 'GROQ_API_KEY', 'Server demo token']:
            assert forbidden not in html, f'Forbidden credential UI/source found: {forbidden}'
        report['checks']['credentialFreeSource'] = True

        await page.locator('#provider').click()
        dialog_text = await page.locator('#connect').inner_text()
        assert 'Hindsight Live Connected' in dialog_text
        assert 'npm start' not in dialog_text and '127.0.0.1:3000' not in dialog_text
        assert not await page.locator('#bankForm').is_visible(), 'Production must not request Hindsight keys'
        await page.screenshot(path=str(ROOT / 'production-connection.png'), full_page=True)
        await page.locator('#connect').get_by_role('button', name='Close ×').click()

        await page.get_by_role('button', name='Explore incident').click()
        await page.get_by_role('button', name='Verify & retain').click()
        await page.wait_for_function('page === 2 && busy === false')
        assert 'Supabase readback verified' in await page.locator('#note').inner_text()
        assert await page.evaluate('records.some(row => row.id === "INC-042")')
        report['checks']['retainReadback'] = True
        await page.screenshot(path=str(ROOT / 'production-universe-desktop.png'), full_page=True)

        second = await browser.new_context(viewport={'width': 1440, 'height': 900})
        fresh_page = await second.new_page()
        fresh_page.set_default_timeout(120000)
        await wait_live(fresh_page)
        assert await fresh_page.evaluate('records.some(row => row.id === "INC-042")')
        report['freshContexts'].append('INC-042 Supabase persistence verified from a second empty browser context')
        report['checks']['freshContextPersistence'] = True
        await second.close()

        await page.evaluate('go(3)')
        await page.get_by_role('button', name='Compare responses').click()
        await page.wait_for_function('busy === false && document.querySelector("#result").textContent.includes("Same model")')
        result_text = await page.locator('#result').inner_text()
        assert 'Hindsight Recall' in result_text and 'Hindsight Reflect' in result_text
        assert 'Without facts' in result_text and 'With recalled facts' in result_text
        report['checks']['realRecallReflectGroqVisible'] = True
        await page.screenshot(path=str(ROOT / 'production-arena-desktop.png'), full_page=True)

        cross_origin = await context.request.post(TARGET + '/api/memory', headers={'Origin': 'https://attacker.invalid', 'Content-Type': 'application/json'}, data={'action': 'check'})
        assert cross_origin.status == 403, f'Cross-origin request returned {cross_origin.status}'
        bad_cookie = await context.request.post(TARGET + '/api/memory', headers={'Origin': ORIGIN, 'Content-Type': 'application/json', 'Cookie': '__Host-recall_judge=invalid'}, data={'action': 'list'})
        assert bad_cookie.status == 401, f'Invalid cookie returned {bad_cookie.status}'
        report['checks']['originAndCookieRejection'] = True

        await page.locator('#provider').click()
        await page.locator('#leave').click()
        assert await page.evaluate('liveVerified') is False
        assert 'Offline fallback' in await page.locator('#mode').inner_text()
        api_count = len([entry for entry in report['network'] if entry['url'].endswith('/api/memory')])
        await page.evaluate('go(3)')
        await page.get_by_role('button', name='Compare responses').click()
        await page.wait_for_function('busy === false')
        assert 'Offline fallback' in await page.locator('#contextLine').inner_text()
        new_api_count = len([entry for entry in report['network'] if entry['url'].endswith('/api/memory')])
        assert new_api_count == api_count, 'Offline compare unexpectedly invoked the live API'
        report['checks']['labelledOfflineFallback'] = True

        for url in [entry['url'] for entry in report['network']]:
            assert url.startswith(ORIGIN + '/'), f'Unexpected browser network origin: {url}'
        report['checks']['sameOriginOnly'] = True
        assert not report['pageErrors'], f'Browser JavaScript errors: {report["pageErrors"]}'
        report['checks']['noBrowserErrors'] = True

        await page.evaluate('go(0)')
        await page.set_viewport_size({'width': 390, 'height': 844})
        await page.screenshot(path=str(ROOT / 'production-home-mobile.png'), full_page=True)
        assert await page.evaluate('document.body.scrollWidth <= innerWidth')
        report['checks']['mobileNoHorizontalOverflow'] = True
        await context.close()
        await browser.close()
        report['status'] = 'passed'

try:
    asyncio.run(run())
except Exception as error:
    report['status'] = 'failed'
    report['failure'] = str(error)
    raise
finally:
    report['completedAt'] = datetime.now(timezone.utc).isoformat()
    REPORT.write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'status': report['status'], 'checks': report['checks'], 'failure': report.get('failure')}, indent=2))
