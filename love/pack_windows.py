"""LÖVE 를 깔지 않아도 켜지는 윈도우용 폴더를 만든다.
   쓰는 법: python love/pack_windows.py <love-11.5-win64 폴더> [결과.zip]"""
import os, sys, struct, zipfile
import pefile
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else R + '/dist/TheDRILL-windows.zip'
rd = lambda p: open(p, 'rb').read()
guide = '1. 이 압축을 먼저 전부 풉니다. 압축 안에서 바로 켜면 dll 을 못 찾는다고 나옵니다.\r\n2. TheDRILL.exe 를 더블클릭합니다. dll 파일들과 같은 폴더에 있어야 합니다.\r\n3. "Windows의 PC 보호" 창이 뜨면 추가 정보 > 실행을 누릅니다. 서명이 없는 개인 제작 파일이라 뜹니다.\r\n\r\n조작: 마우스로 끌기, 좌우 화살표, Space(발진과 과부하), R(돌리기), F11(전체 화면)\r\n'


def with_icon(path):
    """love.exe 안의 아이콘을 우리 것으로 바꾼다. 크기가 같은 자리에 그대로 덮어쓰므로 나머지는 건드리지 않는다"""
    pe = pefile.PE(path); raw = bytearray(rd(path)); ico = Image.open(R + '/love/icon.ico')
    for e in pe.DIRECTORY_ENTRY_RESOURCE.entries:
        if e.id != pefile.RESOURCE_TYPE['RT_ICON']: continue
        for i in e.directory.entries:
            for l in i.directory.entries:
                d = l.data.struct; at = pe.get_offset_from_rva(d.OffsetToData); n = struct.unpack('<i', raw[at + 4:at + 8])[0]; im = ico.ico.getimage((n, n)).convert('RGBA'); row = (n + 31) // 32 * 4; px = im.load(); b = struct.pack('<IiiHHIIiiII', 40, n, n * 2, 1, 32, 0, n * n * 4 + row * n, 0, 0, 0, 0)
                b += b''.join(bytes((px[x, y][2], px[x, y][1], px[x, y][0], px[x, y][3])) for y in range(n - 1, -1, -1) for x in range(n)); m = bytearray(row * n)
                for y in range(n):
                    for x in range(n):
                        if px[x, n - 1 - y][3] == 0: m[y * row + x // 8] |= 128 >> (x % 8)
                b += bytes(m); assert len(b) == d.Size, (n, len(b), d.Size); raw[at:at + len(b)] = b
    return bytes(raw)


with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('TheDRILL/TheDRILL.exe', with_icon(W + '/love.exe') + rd(R + '/dist/TheDRILL.love'))
    for f in sorted(os.listdir(W)):
        if f.endswith('.dll'): z.write(os.path.join(W, f), 'TheDRILL/' + f)
    z.write(W + '/license.txt', 'TheDRILL/love-license.txt'); z.writestr('TheDRILL/README.txt', ('\ufeff' + guide).encode('utf8'))
print(out, os.path.getsize(out) // 1024, 'KB')
