# 用法：npm i @fontsource/noto-sans-sc @fontsource/noto-serif-sc @fontsource/zcool-kuaile @fontsource/inter @fontsource/jetbrains-mono
#       pip install fonttools brotli
#       python assets/fonts/build.py assets/fonts index.html demo/*.html
# 按页面里出现过的字裁出字体子集，生成 fonts.css。改了页面文字以后重新跑一次。
import re,sys,os,glob
from fontTools import subset
from fontTools.ttLib import TTFont
FS=os.environ.get('FONTSOURCE','node_modules/@fontsource/')
out=sys.argv[1]; files=sys.argv[2:]
text=''.join(open(f,encoding='utf8').read() for f in files)
chars=set(c for c in text if ord(c)>=0x20)|set(chr(i) for i in range(0x20,0x7f))|set('，。、：；！？「」『』（）《》——…·￥¥−—–“”‘’　')
os.makedirs(out,exist_ok=True)
fams=[('noto-sans-sc','Noto Sans SC',[400,500,600]),('noto-serif-sc','Noto Serif SC',[600]),('zcool-kuaile','ZCOOL KuaiLe',[400]),('inter','Inter',[400,500,600]),('jetbrains-mono','JetBrains Mono',[400,500])]
css=[];total=0
def rng(s):
    rs=[]
    for p in s.split(','):
        p=p.strip()[2:]
        a,b=(p.split('-')+[None])[:2]
        a=int(a,16);b=int(b,16) if b else a
        rs.append((a,b))
    return rs
for pkg,name,ws in fams:
    for w in ws:
        src=open(f'{FS}{pkg}/{w}.css').read()
        n=0
        for blk in re.findall(r'@font-face\s*{(.*?)}',src,re.S):
            if 'font-style: italic' in blk: continue
            url=re.search(r"url\(\./files/([^)]+\.woff2)\)",blk).group(1)
            ur=re.search(r'unicode-range:\s*([^;]+);',blk).group(1)
            rs=rng(ur)
            use=sorted(c for c in chars if any(a<=ord(c)<=b for a,b in rs))
            if not use: continue
            if pkg in('inter','jetbrains-mono') and not any(ord(c)<0x250 for c in use) : 
                # skip non-latin chunks for latin fonts unless used chars present
                pass
            f=TTFont(f'{FS}{pkg}/files/{url}')
            cmap=f.getBestCmap()
            use=[c for c in use if ord(c) in cmap]
            if not use: continue
            opts=subset.Options();opts.flavor='woff2';opts.layout_features=['*'];opts.name_IDs=['*']
            s=subset.Subsetter(opts);s.populate(unicodes=[ord(c) for c in use]);s.subset(f)
            fn=f'{pkg}-{w}-{n}.woff2';f.flavor='woff2';f.save(f'{out}/{fn}');total+=os.path.getsize(f'{out}/{fn}');n+=1
            css.append(f"@font-face{{font-family:'{name}';font-style:normal;font-weight:{w};font-display:swap;src:url({fn}) format('woff2');unicode-range:{','.join('U+%x'%ord(c) for c in use)}}}")
open(f'{out}/fonts.css','w').write('/* 按页面用到的字从 Noto Sans SC、Noto Serif SC、站酷快乐体、Inter、JetBrains Mono 裁出来的子集，均为 SIL OFL 1.1 许可。重新生成见 README。 */\n'+'\n'.join(css)+'\n')
print(len(css),'faces',total//1024,'KB')
