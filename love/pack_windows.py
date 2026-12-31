"""LÖVE 를 깔지 않아도 켜지는 윈도우용 폴더를 만든다.
   쓰는 법: python love/pack_windows.py <love-11.5-win64 폴더> [결과.zip]"""
import os, sys, zipfile
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else R + '/dist/TheDRILL-windows.zip'
rd = lambda p: open(p, 'rb').read()
guide = '1. 이 압축을 먼저 전부 풉니다. 압축 안에서 바로 켜면 dll 을 못 찾는다고 나옵니다.\r\n2. TheDRILL.exe 를 더블클릭합니다. dll 파일들과 같은 폴더에 있어야 합니다.\r\n3. "Windows의 PC 보호" 창이 뜨면 추가 정보 > 실행을 누릅니다. 서명이 없는 개인 제작 파일이라 뜹니다.\r\n\r\n조작: 마우스로 끌기, 좌우 화살표, Space(발진과 과부하), R(돌리기), F11(전체 화면)\r\n'
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('TheDRILL/TheDRILL.exe', rd(W + '/love.exe') + rd(R + '/dist/TheDRILL.love'))
    for f in sorted(os.listdir(W)):
        if f.endswith('.dll'): z.write(os.path.join(W, f), 'TheDRILL/' + f)
    z.write(W + '/license.txt', 'TheDRILL/love-license.txt'); z.writestr('TheDRILL/README.txt', ('\ufeff' + guide).encode('utf8'))
print(out, os.path.getsize(out) // 1024, 'KB')
