"""Joins everything into dist/web: index.html (code, readable) and assets.js (pictures and sounds as text)."""
import os, base64, json
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = R + '/dist/web'; os.makedirs(O, exist_ok=True); rd = lambda p: open(R + '/' + p, encoding='utf8').read(); b = lambda p: base64.b64encode(open(R + '/' + p, 'rb').read()).decode()
snd = {f[:-4]: b('audio/wav/' + f) for f in sorted(os.listdir(R + '/audio/wav'))}
open(O + '/assets.js', 'w', encoding='utf8').write('/* 그림과 소리. art/build.py, audio/make.py 가 만든 것을 글자로 담음 */\n' + rd('dist/atlas.js') + 'const ATLAS_PNG="data:image/png;base64,' + b('dist/atlas.png') + '";\nconst GROUND_PNG="data:image/png;base64,' + b('dist/ground.png') + '";\nconst SFX=' + json.dumps(snd) + ';\n')
code = '\n'.join(rd(p) for p in ['web/shaders.js', 'build/anch.js', 'build/core.js', 'build/fx.js', 'build/ship.js', 'build/fly.js', 'build/shop.js', 'build/main.js', 'web/pf.js'])
html = f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>The DRILL</title>
<meta name="claude:search" content="지하에서 드릴선을 조립해 천장을 뚫고 올라가는 솔로 도트 게임. 백팩식 부품 배치, 문 부수기, 과부하.">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover">
<style>
html, body {{ height: 100%; margin: 0; background: #0b080d; overflow: hidden; overscroll-behavior: none; }}
body {{ display: flex; align-items: center; justify-content: center; }}
#c {{ display: block; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; image-rendering: auto; }}
#msg {{ position: fixed; color: #d8c4b4; font: 15px sans-serif; }}
</style>
</head>
<body>
<canvas id="c"></canvas><div id="msg">불러오는 중</div>
<script src="assets.js"></script>
<script>
{code}
PF.start();
</script>
</body>
</html>
'''
open(O + '/index.html', 'w', encoding='utf8').write(html); print({f: os.path.getsize(O + '/' + f) // 1024 for f in os.listdir(O)})
