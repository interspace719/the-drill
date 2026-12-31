"""휴대폰 크기로 웹 판을 열어 화면을 찍는다. 예: python test/shots.py 결과.png"""
import sys, os, pathlib
from playwright.sync_api import sync_playwright
PAGE = (pathlib.Path(__file__).resolve().parent.parent / 'dist/web/index.html').as_uri()
CHROME = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)      # 없으면 playwright 가 받은 크롬을 쓴다


def open_game(fn, w=390, h=720, scale=2):
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=['--mute-audio', '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required']); pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=scale); log = []
        pg.on('console', lambda m: log.append(m.type + ': ' + m.text)); pg.on('pageerror', lambda e: log.append('ERROR ' + str(e))); pg.goto(PAGE); pg.wait_for_function('typeof SCR !== "undefined" && document.getElementById("msg") === null', timeout=20000)
        try: fn(pg)
        finally: print('\n'.join(dict.fromkeys(log)) or 'no console output'); b.close()


if __name__ == '__main__':
    def snap(pg): pg.wait_for_timeout(2500); pg.screenshot(path=sys.argv[1] if len(sys.argv) > 1 else 'shot.png')
    open_game(snap)
