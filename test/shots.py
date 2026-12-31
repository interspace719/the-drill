"""Opens the web build at phone size and photographs it. Usage: shots.py script.py"""
import sys, asyncio, runpy
from playwright.sync_api import sync_playwright
def open_game(fn, w=390, h=720, scale=2):
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required']); pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=scale); log = []
        pg.on('console', lambda m: log.append(m.type + ': ' + m.text)); pg.on('pageerror', lambda e: log.append('ERROR ' + str(e))); pg.goto('file:///home/claude/game/dist/web/index.html'); pg.wait_for_function('typeof SCR !== "undefined" && document.getElementById("msg") === null', timeout=20000)
        try: fn(pg)
        finally: print('\n'.join(dict.fromkeys(log)) or 'no console output'); b.close()
