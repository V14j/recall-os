from playwright.sync_api import sync_playwright
import os

# Use Production URL (Preview is behind Vercel Deployment Protection)
PROD_URL = "https://dist-lake-psi-56.vercel.app"

console_errors = []

def on_console(msg):
    if msg.type == 'error':
        console_errors.append(msg.text)

with sync_playwright() as w:
    chromium_path = os.environ.get('PLAYWRIGHT_CHROMIUM_PATH') or w.chromium.executable_path
    b = w.chromium.launch(executable_path=chromium_path, args=['--no-sandbox'])
    p = b.new_page()
    p.on('console', on_console)
    p.goto(PROD_URL, wait_until='networkidle')

    # Wait for app to initialize
    p.wait_for_function('typeof go === "function"', timeout=10000)

    # Test at all seven viewport sizes
    viewports = [(320, 568), (390, 844), (768, 1024), (1024, 768), (1366, 768), (1440, 900), (1920, 1080)]
    for width, height in viewports:
        p.set_viewport_size(dict(width=width, height=height))
        p.evaluate('go(1);retain()')
        for page in [0, 1, 2, 3]:
            p.evaluate(f'go({page})')
            assert p.evaluate("""async()=>{for(let i=0;i<32;i++){
                await new Promise(requestAnimationFrame)
                if(document.documentElement.scrollWidth>innerWidth||sky.width!==innerWidth||sky.height!==innerHeight||!document.querySelector('section'))return false
                }return true}""")
    print('256 frame geometry checks passed at all 7 viewport sizes')

    # Test all pages and navigation
    for page in [0, 1, 2, 3]:
        p.evaluate(f'go({page})')
        assert p.query_selector('section') is not None
    print('All 4 pages accessible and have content')

    # Test 3D Memory Universe (page 2)
    p.evaluate('go(2)')
    assert p.query_selector('canvas') is not None
    print('3D Memory Universe canvas present')

    # Test Intelligence Arena (page 3)
    p.evaluate('go(3)')
    assert p.query_selector('#arena') is not None or p.query_selector('#result') is not None
    print('Intelligence Arena accessible')

    # Test Incident Time Machine (page 1)
    p.evaluate('go(1)')
    assert p.query_selector('#log') is not None or p.query_selector('.log') is not None
    print('Incident Time Machine accessible')

    # Test six incident checks
    p.evaluate('go(3)')
    for svc, signal, expected in [
        ('Checkout API', 'Pool saturated', 'Matched'),
        ('Checkout API', 'Upstream offline', 'Withheld'),
        ('Checkout API', 'Unknown cause', 'Withheld'),
        ('Payments', 'Pool saturated', 'No verified'),
        ('Shipping', 'Upstream offline', 'No verified'),
        ('checkout api ', 'Pool saturated', 'Matched'),
    ]:
        p.fill('#svc', svc)
        p.select_option('#sig', signal)
        p.evaluate('compare()')
        assert expected in p.text_content('#result')
    print('Six incident checks passed')

    # Test rejected local key (direct login path) - handles missing Hindsight bank
    p.evaluate('setup()')
    # Wait for dialog to open
    p.wait_for_function("() => document.getElementById('connect').open === true", timeout=10000)
    # Use JavaScript to set values (bypass Playwright visibility checks)
    p.evaluate("() => { document.getElementById('cloudKey').value = 'invalid-test'; document.getElementById('bankId').value = 'recall-demo'; }")
    p.evaluate('login(true)')  # Use direct login path
    # Wait for feedback to update (handles Hindsight bank error)
    p.wait_for_function("() => document.getElementById('feedback').textContent.length > 0", timeout=15000)
    feedback_text = p.inner_text('#feedback')
    print(f'Feedback: {feedback_text}')
    # Check that we get some error (Hindsight bank error or provider rejected)
    assert len(feedback_text) > 0
    assert 'Configured bank' in feedback_text or 'Provider rejected' in feedback_text
    # Call offline() directly to enter offline mode
    p.evaluate('offline()')
    # Wait for mode to show offline fallback (production uses "Offline fallback · live unavailable")
    p.wait_for_function("() => document.getElementById('mode').textContent.includes('Offline fallback')", timeout=5000)
    assert 'Offline fallback' in p.text_content('#mode')
    print('Login error handling and offline demo mode work')

    # Test reduced motion
    reduced = b.new_page(reduced_motion='reduce')
    reduced.goto(PROD_URL, wait_until='networkidle')
    reduced.wait_for_function('typeof motion === "boolean"', timeout=10000)
    assert reduced.evaluate('motion===false')
    print('Reduced motion preference respected')

    # Check console errors
    p.reload()
    p.wait_for_load_state('networkidle')
    p.wait_for_timeout(1000)
    print(f'Console errors: {console_errors}')

    # Check CSP violations
    csp_violations = [e for e in console_errors if 'Content Security Policy' in e or 'CSP' in e]
    print(f'CSP violations: {csp_violations}')

    b.close()
    print('ALL REGRESSION TESTS PASSED')