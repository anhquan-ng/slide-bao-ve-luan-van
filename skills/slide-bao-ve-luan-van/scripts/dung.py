"""Dựng slide, ghi nhãn dấu phẩy, kiểm tra và xuất ảnh để xem.
python3 dung.py <thư mục slide> [--goc tài liệu gốc] [--ten file.pptx] [--an 10,11] [--ghi-de] [--luu tên_bản]"""
import argparse, glob, hashlib, os, pathlib, shutil, subprocess, sys
a=argparse.ArgumentParser(); a.add_argument('thumuc'); a.add_argument('--goc'); a.add_argument('--ten'); a.add_argument('--an',default=''); a.add_argument('--ghi-de',action='store_true'); a.add_argument('--luu'); a=a.parse_args()
D=pathlib.Path(a.thumuc).resolve(); SK=pathlib.Path(__file__).resolve().parent.parent; nha=os.path.expanduser('~')
if not (D/'bai.js').exists(): sys.exit(f'Không có {D}/bai.js. Sao từ {SK}/assets/mau_bai.js')
cu=sorted(p for p in D.glob('*.pptx') if not p.name.startswith('~$'))
if a.ten: out=D/a.ten
elif len(cu)==1: out=cu[0]
elif cu: sys.exit('Có nhiều file .pptx, chọn bằng --ten')
else: out=D/'slide_bao_ve.pptx'
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest(); dau=D/'.lan_dung_truoc'
if out.exists() and not a.ghi_de and not (dau.exists() and dau.read_text().strip()==sha(out)): sys.exit(f'DỪNG: {out.name} đã khác lần dựng trước, có thể người dùng đã sửa tay. Đưa phần sửa vào bai.js rồi chạy lại với --ghi-de.')
if a.luu and out.exists():
    b=D/('ban_'+a.luu)
    if b.exists(): sys.exit(f'{b} đã có, chọn tên khác')
    b.mkdir(); shutil.copy2(out,b)
    truoc=D/'.bai_lan_truoc.js'  # bai.js ứng với file .pptx đang có, vì bai.js hiện tại có thể đã sửa
    shutil.copy2(truoc if truoc.exists() else D/'bai.js',b/'bai.js'); print('đã giữ bản cũ ở',b)
# ---- tìm công cụ
def pptx_skill():
    for p in [os.environ.get('PPTX_SKILL','')]+[q for m in ('.claude/skills/pptx','.claude/skills/*/pptx','.claude/skills/synced/*/pptx','.config/Claude/local-agent-mode-sessions/skills-plugin/*/*/skills/pptx') for q in sorted(glob.glob(f'{nha}/{m}'))]+['/mnt/skills/public/pptx']:
        if p and os.path.exists(p+'/scripts/apply_theme.js'): return p
    sys.exit('Không thấy skill pptx. Đặt biến PPTX_SKILL trỏ tới thư mục của skill đó.')
def node():
    n=[shutil.which('node')]+sorted(glob.glob(f'{nha}/.cache/codex-runtimes/*/dependencies/node/bin/node'))+sorted(glob.glob(f'{nha}/.nvm/versions/node/*/bin/node'))
    for x in filter(None,n):
        g=pathlib.Path(x).resolve().parent.parent
        for m in [os.environ.get('NODE_PATH',''),str(g/'node_modules'),str(g/'lib/node_modules'),str(D/'node_modules')]:
            if m and os.path.isdir(m+'/pptxgenjs'): return x,m
    sys.exit('Không thấy node kèm pptxgenjs. Cài bằng: npm install pptxgenjs (trong thư mục slide), hoặc đặt NODE_PATH.')
PS=pptx_skill(); N,M=node(); env={**os.environ,'PPTX_SKILL':PS,'NODE_PATH':M,'SK':str(SK)}
def chay(*c,**k):
    r=subprocess.run([str(x) for x in c],env=env,**k)
    if r.returncode: sys.exit(f'Lỗi ở bước: {pathlib.Path(str(c[1])).name}')
tam=D/'.dang_dung.pptx'; chay(N,D/'bai.js',tam); chay(sys.executable,SK/'scripts/nhan_phay.py',tam); chay(sys.executable,PS+'/scripts/office/validate.py',tam)
os.replace(tam,out); dau.write_text(sha(out)); shutil.copy2(D/'bai.js',D/'.bai_lan_truoc.js')
# ---- xuất ảnh
xem=D/'xem'; shutil.rmtree(xem,ignore_errors=True); xem.mkdir()
subprocess.run([sys.executable,PS+'/scripts/office/soffice.py','--headless','--convert-to','pdf','--outdir',str(xem),str(out)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,env=env)
pdf=xem/(out.stem+'.pdf')
if not pdf.exists(): sys.exit('LibreOffice không xuất được PDF, chưa kiểm tra được hình thức.')
chay('pdftoppm','-jpeg','-r','110',pdf,xem/'t')
from PIL import Image
A=sorted(xem.glob('t-*.jpg'))
for k in range(0,len(A),6):
    T=Image.new('RGB',(1970,((len(A[k:k+6])+1)//2)*556),'#777')
    for i,f in enumerate(A[k:k+6]): T.paste(Image.open(f).resize((980,551),Image.LANCZOS),((i%2)*990,(i//2)*556))
    T.save(xem/f'tam_{k+1:02d}-{min(k+6,len(A)):02d}.jpg',quality=88)
c=[SK/'scripts/kiem_tra.py',out,'--pdf',pdf,'--trich',xem/'chu.md','--an',a.an]+(['--goc',a.goc] if a.goc else [])
r=subprocess.run([sys.executable]+[str(x) for x in c],env=env)
print(f'\n{out}: {len(A)} trang, {out.stat().st_size/1e6:.1f} MB. Xem ảnh ở {xem}/tam_*.jpg'); sys.exit(r.returncode)
