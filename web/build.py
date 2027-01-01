"""Joins everything into dist/web: index.html (code, readable) and assets.js (pictures and sounds as text)."""
import os, base64, json
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = R + '/dist/web'; os.makedirs(O, exist_ok=True); rd = lambda p: open(R + '/' + p, encoding='utf8').read(); b = lambda p: base64.b64encode(open(R + '/' + p, 'rb').read()).decode()
snd = {f[:-4]: b('audio/wav/' + f) for f in sorted(os.listdir(R + '/audio/wav'))}
open(O + '/assets.js', 'w', encoding='utf8').write('/* 그림과 소리. art/build.py, audio/make.py 가 만든 것을 글자로 담음 */\n' + rd('dist/atlas.js') + 'const ATLAS_PNG="data:image/png;base64,' + b('dist/atlas.png') + '";\nconst GROUND_PNG="data:image/png;base64,' + b('dist/ground.png') + '";\nconst SFX=' + json.dumps(snd) + ';\n')
if os.path.exists(R + '/audio/music/m0.mp3'): open(O + '/music.js', 'w', encoding='utf8').write('/* 배경 음악 세 겹. audio/music.py 가 만든 것을 글자로 담음 */\nwindow.MUSIC=' + json.dumps(dict(len=float(rd('audio/music/len.txt')), src=[b(f'audio/music/m{i}.mp3') for i in range(3)])) + ';\n')
code = '\n'.join(rd(p) for p in ['web/shaders.js', 'js/anch.js', 'js/core.js', 'js/fx.js', 'js/ship.js', 'js/fly.js', 'js/shop.js', 'js/main.js', 'web/pf.js'])
html = f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>The DRILL 개조 시험판</title>
<meta name="claude:search" content="지하에서 드릴선을 조립해 천장을 뚫고 올라가는 솔로 도트 게임. The DRILL 개조 시험판. 모양이 제각각인 부품을 72칸 배에 퍼즐처럼 끼워 별과 짝 조합을 맞추고, 넓은 땅을 좌우로 조종해 바위를 갈아 돈을 벌고 문 3개를 부숴 지상으로 나간다. 마지막 연료는 부스트로 몇 배를 가고, 착륙하면 부품별 성적표를 본다. 커다란 코어 부품 둘레에 작은 보조 부품을 끼우고 전설 부품을 노린다. 확장 칸을 사서 배를 넓히는 백팩식 로그라이크.">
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
<script src="music.js" async></script>
</body>
</html>
'''
open(O + '/index.html', 'w', encoding='utf8').write(html); print({f: os.path.getsize(O + '/' + f) // 1024 for f in os.listdir(O)})
