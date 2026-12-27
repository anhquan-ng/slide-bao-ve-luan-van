"""Kiểm tra bộ slide.
python3 kiem_tra.py <file.pptx> [--pdf file.pdf] [--goc thư mục hoặc file tài liệu gốc] [--an 10,11] [--trich ra.md]
--goc nhận .tex, .md, .txt, .pdf, .docx. --an: các trang dự định ẩn, để tính thời gian còn lại."""
import argparse, re, subprocess, sys, zipfile, pathlib
from lxml import etree
A='{http://schemas.openxmlformats.org/drawingml/2006/main}'; P='{http://schemas.openxmlformats.org/presentationml/2006/main}'; R='{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'
a=argparse.ArgumentParser(); a.add_argument('pptx'); a.add_argument('--pdf'); a.add_argument('--goc'); a.add_argument('--an',default=''); a.add_argument('--trich'); a=a.parse_args()
z=zipfile.ZipFile(a.pptx); ten=set(z.namelist()); loi=0
def rels(f):
    d,b=f.rsplit('/',1); q=f'{d}/_rels/{b}.rels'
    return {r.get('Id'):(r.get('Type').rsplit('/',1)[1],r.get('Target')) for r in etree.fromstring(z.read(q))} if q in ten else {}
pr=rels('ppt/presentation.xml'); trang=['ppt/'+pr[s.get(R+'id')][1] for s in etree.fromstring(z.read('ppt/presentation.xml')).iter(P+'sldId')]  # đúng thứ tự trình chiếu
chu=lambda r:[t for t in (''.join(e.text or '' for e in p.iter(A+'t')) for p in r.iter(A+'p')) if t.strip()]
def tieude(r):
    for s in r.iter(P+'sp'):
        h=s.find('.//'+P+'ph')
        if h is not None and h.get('type') in('title','ctrTitle'): return ' '.join(chu(s))
    return ''
X=[]
for i,f in enumerate(trang,1):
    r=etree.fromstring(z.read(f)); rl=rels(f); nt=[]; bk=''
    for k,t in rl.values():
        if k=='notesSlide':
            n=etree.fromstring(z.read('ppt/'+t.replace('../','')))
            for s in n.iter(P+'sp'):
                h=s.find('.//'+P+'ph')
                if h is not None and h.get('type')=='body': nt+=[l for t in chu(s) for l in t.split('\n') if l.strip()]
        if k=='slideLayout': bk=etree.fromstring(z.read('ppt/'+t.replace('../',''))).find(P+'cSld').get('name') or ''
    X.append(dict(i=i,f=f,r=r,rl=rl,chu=chu(r),nt=nt,ten=tieude(r),bk=bk))
if a.trich: pathlib.Path(a.trich).write_text('\n'.join(f"\n<!-- Trang {x['i']}: {x['ten']} -->\n"+'\n'.join(x['chu'])+'\n--- ghi chú:\n'+'\n'.join(x['nt']) for x in X)); print('đã trích chữ vào',a.trich)

print('\n== Thời gian nói ==')
an={int(v) for v in a.an.split(',') if v}; tong=con=0
for x in X:
    n='\n'.join(x['nt']); m=re.search(r'\[Khoảng (\d+) giây',n)
    if not m: continue
    s=int(m[1]); tong+=s; con+=0 if x['i'] in an else s; v=round(len(re.sub(r'[^\w\s]',' ',n.split('[Khoảng')[0]).split())*60/s)
    if v>175 and s>30: print(f"trang {x['i']}: {v} tiếng/phút, quá nhanh, tăng số giây hoặc cắt lời"); loi+=1
print(f"tổng {tong/60:.1f} phút"+(f", còn {con/60:.1f} phút khi ẩn {len(an)} trang" if an else '') if tong else 'không có dòng [Khoảng N giây] trong ghi chú')

print('\n== Cỡ chữ nhỏ hơn 12 pt ==')
for x in X:
    n=[(int(q.get('sz'))/100,''.join(u.itertext())[:50]) for u in x['r'].iter(A+'r') for q in [u.find(A+'rPr')] if q is not None and q.get('sz') and int(q.get('sz'))<1200]
    if n: print('trang',x['i'],n[:3]); loi+=1

print('\n== Từ ngữ nên xem lại ==')
XAU=r'không chỉ[^.]{0,80}mà còn|đóng vai trò|then chốt|vượt trội|đột phá|toàn diện|kế thừa|thừa kế|tối ưu nhất|mạnh mẽ|—|\blorem\b|\bTODO\b|\[điền'
for x in X:
    for o,L in (('slide',x['chu']),('ghi chú',x['nt'])):
        for l in L:
            for m in re.finditer(XAU,l,re.I): print(f"trang {x['i']} ({o}): “{m[0]}” trong: {l[:110]}"); loi+=1
    for l in x['nt']:
        if re.search(r'trang (tiếp theo|trước|sau)\b',l) and not l.startswith('['): print(f"trang {x['i']} (ghi chú): nhắc trang kề bên, sẽ sai khi ẩn trang: {l[:110]}"); loi+=1

print('\n== Liên kết ==')
so={f:i for i,f in enumerate(trang,1)}
for x in X:
    for h in x['r'].iter(A+'hlinkClick'):
        k=x['rl'].get(h.get(R+'id'))
        if not k or k[0]!='slide': continue
        j=so.get('ppt/slides/'+k[1].rsplit('/',1)[-1]); t=''.join(h.getparent().getparent().itertext()).strip()
        if j is None: print('trang',x['i'],'liên kết hỏng:',t); loi+=1
        elif t!='Về mục lục': print(f"{t}  =>  trang {j}: {X[j-1]['ten']}")

if a.pdf:
    print('\n== Chữ chồng nhau, chữ chạm chân trang ==')
    q=subprocess.run(['pdftotext','-bbox-layout',a.pdf,'-'],capture_output=True,text=True).stdout.split('<page ')[1:]; dem=0
    if len(q)!=len(X): print(f'PDF có {len(q)} trang, slide có {len(X)} trang'); loi+=1
    for x,p in zip(X,q):
        cao=float(re.search(r'height="([\d.]+)"',p)[1]); L=[]
        for m in re.finditer(r'<line xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</line>',p,re.S): L.append(([float(v) for v in m.groups()[:4]],' '.join(re.findall(r'>([^<]+)</word>',m[5]))))
        for n,(b,t) in enumerate(L):
            if x['bk'] not in('Trang mở đầu','Trang kết thúc') and b[1]/cao<.93 and b[3]/cao>.932: print('trang',x['i'],'chạm chân trang:',t[:70]); dem+=1
            for c,u in L[n+1:]:
                if min(b[2],c[2])-max(b[0],c[0])>3 and min(b[3],c[3])-max(b[1],c[1])>4: print('trang',x['i'],'chồng:',t[:50],'|',u[:50]); dem+=1
    print(dem,'chỗ'); loi+=dem

if a.goc:
    print('\n== Số không thấy trong tài liệu gốc ==')
    g=pathlib.Path(a.goc); fs=[g] if g.is_file() else [f for f in sorted(g.rglob('*')) if f.suffix in('.tex','.md','.txt','.bib')]
    if g.is_dir() and not any(f.suffix=='.tex' for f in fs): fs+=[f for f in sorted(g.rglob('*')) if f.suffix in('.pdf','.docx')]
    G=''
    for f in fs:
        if f.suffix=='.pdf': G+=subprocess.run(['pdftotext','-layout',str(f),'-'],capture_output=True,text=True).stdout
        elif f.suffix=='.docx': G+='\n'.join(''.join(e.itertext()) for e in etree.fromstring(zipfile.ZipFile(f).read('word/document.xml')).iter('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}p'))
        else: G+=f.read_text(errors='replace')
        G+='\n'
    G=re.sub(r'\{([.,])\}',r'\1',G).replace('\\,','').replace('$',''); N=set(re.findall(r'\d+(?:[.,]\d+)?',G))
    if len(N)<20: sys.exit(f'DỪNG: chỉ đọc được {len(N)} số từ {len(fs)} file ở {g}. Kiểm tra lại đường dẫn --goc, kết quả đối chiếu không dùng được.')
    N|={v.replace('.',',') for v in N}; dem=0; print(f'(đọc {len(fs)} file, {len(N)} số khác nhau)')
    # số hình, bảng, mục: LaTeX tự đánh số nên không có trong .tex, phải tra trong .aux
    aux=''.join(f.read_text(errors='replace') for f in (g.parent if g.is_file() else g).rglob('*') if f.suffix in('.aux','.toc','.lof','.lot','.loa'))
    REF=set(re.findall(r'\{(?:\\numberline ?\{|\{)?(\d+(?:\.\d+)+)[a-z]?\}',aux)); so_ref=r'\d+(?:\.\d+)+[a-z]?'
    NHAC=re.compile(r'(?:Hình|Bảng|Mục|[Cc]ông thức|[Pp]hương trình|Thuật toán)\s+'+so_ref+r'(?:(?:, | và | đến |–)'+so_ref+')*'); la={}
    if not REF: print('(không có file .aux nên không kiểm tra được số hình, bảng, mục)')
    for x in X:
        for o,L in (('slide',x['chu']),('ghi chú',x['nt'])):
            for l in L:
                if l.strip()==str(x['i']): continue
                if o=='slide' and l.strip().isdigit() and int(l)<=len(X) and any(k=='slide' for k,_ in x['rl'].values()): continue  # số trang trong mục lục
                l2=re.sub(r'\[Khoảng \d+ giây','',l)
                for m in NHAC.finditer(l2):
                    for v in re.findall(so_ref,m[0]):
                        if REF and re.sub('[a-z]$','',v) not in REF: la.setdefault(m[0],set()).add(x['i'])
                l2=NHAC.sub('',l2)
                for n in dict.fromkeys(re.findall(r'\d+(?:[.,]\d+)?',l2)):
                    if n not in N and len(n)>1: print(f"trang {x['i']} ({o}): {n} trong: {l[:110]}"); dem+=1
    print(dem,'số cần giải thích được')
    for r,t in la.items(): print('số tham chiếu không có trong tài liệu gốc:',r,'ở trang',sorted(t)); loi+=1
print(f'\nTổng số lỗi cần xem: {loi} (chưa kể mục số liệu)')
