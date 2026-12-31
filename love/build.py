"""Joins the translated game, pictures, sounds and shaders into dist/love and TheDRILL.love"""
import os, re, shutil, zipfile
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = R + '/dist/love'; shutil.rmtree(O, ignore_errors=True); os.makedirs(O + '/wav')
rd = lambda p: open(R + '/' + p, encoding='utf8').read()
js = rd('web/shaders.js'); g = {n: re.search(n + r"_GLSL = `(.*?)`", js, re.S).group(1) for n in ('GROUND', 'COMPOSE', 'FINAL')}
def conv(s, frag):
    s = re.sub(r'varying vec2 v; ?', '', s).replace('uniform', 'extern').replace('texture2D', 'Texel').replace('sampler2D', 'Image').replace('void main(){', 'vec4 effect(vec4 col_, Image tex_, vec2 v, vec2 sc_) {').replace('gl_FragColor =', 'return').replace('gl_FragCoord.xy', frag); return s
ground = conv(g['GROUND'], 'vec2(sc_.x, uA.y - sc_.y)')
comp = conv(g['COMPOSE'], 'vec2(sc_.x, uR.y - sc_.y)').replace('vec2 s = (clamp(p + vec2(uR.z, uR.w), vec2(0.), uR.xy - 1.) + .5) / uR.xy;', 'vec2 s = (clamp(p + vec2(uR.z, uR.w), vec2(0.), uR.xy - 1.) + .5) / uR.xy; s.y = 1. - s.y;').replace('extern Image uS;', '').replace('Texel(uS', 'Texel(tex_')
final = conv(g['FINAL'], 'sc_').replace('extern Image uS;', '').replace('vec3 S(vec2 u)', 'vec3 S(Image tex_, vec2 u)').replace('Texel(uS', 'Texel(tex_').replace('S(v', 'S(tex_, v')
mask = 'extern vec2 e; vec4 effect(vec4 c, Image t, vec2 v, vec2 s) { return vec4(.5 + (1. - length((v * 2. - 1.) * e.x)) * e.y); }'
pre = '#ifdef GL_ES\nprecision highp float;\n#endif\n'
open(O + '/shaders.lua', 'w', encoding='utf8').write('return {\n' + ''.join(f'{k} = [==[{pre}{v}]==],\n' for k, v in (('mask', mask), ('ground', ground), ('compose', comp), ('final', final))) + '}\n')
for f in ('anch', 'core', 'fx', 'ship', 'fly', 'shop', 'lualib_bundle'): shutil.copy(f'{R}/build/love/{f}.lua', O)
shutil.copy(R + '/build/love/main.lua', O + '/main_game.lua')
for f in ('love/main.lua', 'love/conf.lua', 'love/test.lua', 'love/icon.png', 'dist/atlas.lua', 'dist/atlas.png', 'dist/ground.png'): shutil.copy(R + '/' + f, O)
for f in os.listdir(R + '/audio/wav'): shutil.copy(R + '/audio/wav/' + f, O + '/wav')
with zipfile.ZipFile(R + '/dist/TheDRILL.love', 'w', zipfile.ZIP_DEFLATED) as z:
    for d, _, fs in os.walk(O):
        for f in fs: p = os.path.join(d, f); z.write(p, os.path.relpath(p, O))
print('love', os.path.getsize(R + '/dist/TheDRILL.love') // 1024, 'KB')
