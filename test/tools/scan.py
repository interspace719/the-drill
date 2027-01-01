import re,subprocess,sys,os
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
p=R+'/js/core.js';s0=open(p,encoding='utf8').read()
for h,g in eval(sys.argv[1]):
    hs=h+[h[2]*2.6,h[2]*6.5,h[2]*16]
    open(p,'w',encoding='utf8').write(re.sub(r"const TUNE = \{.*?\};",f"const TUNE = {{ h: {[round(x,3) for x in hs]}, past: 2.4, gate: {g} }};",s0))
    o=subprocess.run(['node',R+'/test/bot.js',sys.argv[2]],capture_output=True,text=True).stdout
    print(h,g);print('\n'.join(l for l in o.split('\n') if '부품별' not in l))
