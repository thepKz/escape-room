import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright


def play(browser, mobile):
    viewport = dict(width=390, height=844) if mobile else dict(width=1440, height=900)
    page = browser.new_page(viewport=viewport, is_mobile=mobile, has_touch=mobile, service_workers='block')
    page.set_default_timeout(8500)
    page.set_default_navigation_timeout(30000)
    page.add_init_script('''const originalNow = performance.now.bind(performance);
        window.offset = 0;
        performance.now = () => originalNow() + window.offset;''')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda response: errors.append(response.url) if response.status >= 400 else None)

    def click(selector):
        item = page.locator(selector)
        if mobile:
            item.tap()
        else:
            item.click()

    def snap(name):
        if len(sys.argv) > 2:
            page.screenshot(path=Path(sys.argv[2]) / f'g2-{viewport["width"]}-{name}.png')
        assert page.evaluate('''() => [...document.querySelectorAll('dialog,.g2-bar,.g2-top')]
            .every(el => el.clientWidth + 2 >= el.scrollWidth)'''), name

    def advance(minutes):
        page.evaluate('minutes => window.offset = minutes * 60000', minutes)
        page.wait_for_timeout(1150)

    def moment(name):
        page.wait_for_selector(f'.g2-stage[data-moment="{name}"]')

    def act(*actions):
        for action in actions:
            click(f'[data-act="{action}"]')

    def open_spot(name):
        click(f'.g2-spot[data-id="{name}"]')
        while page.locator('.g2-zoom').count():
            click('.join' if page.locator('.join').count() else '.slot:enabled >> nth=0')

    def solve(name, *actions):
        assert page.locator(f'dialog[data-lock="{name}"]').count(), name
        act(*actions)
        snap(name)
        act('submit')
        assert not page.locator('[data-lock]').count(), name
        if page.locator('.join').count():
            click('.join')
            click('.slot:enabled')

    try:
        page.goto(sys.argv[1])
        click('.sf-notice .sf-primary')
        click('[data-skip]')
        page.wait_for_selector('.g2-spot')
        page.evaluate('document.fonts.ready')
        snap('start')
        if mobile:
            click('.zoom-scene')
            assert page.locator('.g2-viewport').evaluate('view => view.scrollWidth > view.clientWidth')
            click('.zoom-scene')
        click('.g2-snd')
        open_spot('H1')
        act('submit', 'up0')
        page.keyboard.press('h')
        for _ in range(3):
            click('.hint .primary')
        assert page.locator('.hint li').count() == 3
        page.keyboard.press('Escape')
        page.keyboard.press('Shift+h')
        click('[data-pref="quiet"]')
        click('[data-screen="S22"] .sf-primary')
        page.reload()
        page.wait_for_selector('.g2.quiet')
        if not mobile:
            page.keyboard.press('Escape')
            click('.pause .g2-mbody button >> nth=0')
            click('.pause .primary')
            assert not page.locator('.g2.quiet').count()
        open_spot('H1')
        solve('H1', 'up0', 'up0', 'up1', *(['up2'] * 5))
        open_spot('H2')
        solve('H2', '7')
        advance(10)
        open_spot('H3')
        page.locator('input[type=range]').press('ArrowRight')
        page.keyboard.press('ArrowRight')
        solve('H3')
        moment('M06')
        open_spot('H4')
        if not mobile:
            page.locator('[data-act="C"]').drag_to(page.locator('[data-drop="1"]'))
            solve('H4', 'B')
        else:
            solve('H4', 'B', 'C')
        open_spot('len-thang-xoan')
        open_spot('S1')
        solve('S1', 'lime', 'oil', '17')
        advance(21)
        open_spot('S2')
        solve('S2', 'echo2C', 'C', 'T', 'V', 'T')
        moment('M07')
        open_spot('S3')
        solve('S3', 'flip')
        open_spot('len-phong-nhat-ky')
        advance(34)
        open_spot('N1')
        solve('N1', 'mirror', '06')
        moment('M08')
        advance(45)
        open_spot('bat-up')
        for order in [3, 2, 4, 1]:
            click(f'.tray button:nth-child({order})')
        moment('M09')
        open_spot('N2')
        for item in page.locator('input[type=range]').all():
            for _ in range(4):
                item.press('ArrowLeft')
        solve('N2')
        open_spot('N3')
        solve('N3', 'B', 'R')
        open_spot('N4')
        act('T', 'N', 'I', 'M')
        for index, value in enumerate(['13', '87', '04']):
            page.locator(f'[data-act="gap{index}"]').fill(value)
        solve('N4')
        open_spot('len-buong-den')
        open_spot('D1')
        for _ in range(2):
            page.locator('input[type=range]').press('ArrowRight')
        solve('D1')
        open_spot('D2')
        solve('D2', 'pin', '3', '1', '2')
        advance(51)
        advance(52)
        moment('M10')
        advance(63)
        moment('M11')
        if not mobile:
            click('.g2-caption button')
        else:
            assert not page.locator('.g2-caption button').count()
        advance(91)
        assert page.locator('.g2-stage[data-storm="6"]').count()
        open_spot('D3')
        act('submit')
        assert 'về 0' in page.locator('.miss').inner_text()
        solve('D3', '0:0', '1:0', '1:1', '2:0', '2:1', '2:2')
        click('.exit .g2-mbody button >> nth=' + str(int(mobile)))
        page.reload()
        ending = 'khan-xo' if mobile else 'got-khuyet'
        page.wait_for_selector(f'[data-ending="{ending}"]')
        snap('ending')
        click('summary')
        assert page.locator('tbody tr').count() == 14
        click('.g2-win .g2-mbody button')
        click('.confirm .primary')
        assert page.locator('.g2-progress').inner_text() == '0/14'
        assert not errors, errors
        print(f'PASS {viewport["width"]}x{viewport["height"]} {ending}: 14/14, M06-M11, 91 min, reload, report, reset')
    except Exception:
        print(errors, page.url)
        raise
    finally:
        page.close()


with sync_playwright() as runtime:
    executable = os.environ.get('CHROME_PATH')
    chromium = runtime.chromium.launch(executable_path=executable) if executable else runtime.chromium.launch(channel='chrome')
    for use_touch in [False, True]:
        play(chromium, use_touch)
    chromium.close()
