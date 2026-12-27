"""Xuất công thức LaTeX thành PNG nền trong suốt.
python3 cong_thuc.py <thư mục slide>
Đọc cong_thuc.txt (tên<TAB>mã LaTeX, dòng bắt đầu bằng # là ghi chú) và lenh.tex (\\newcommand của tài liệu gốc, không bắt buộc)."""
import sys, subprocess, tempfile, pathlib
D=pathlib.Path(sys.argv[1]); (D/'img').mkdir(exist_ok=True); lenh=(D/'lenh.tex').read_text() if (D/'lenh.tex').exists() else ''; loi=0
for i,l in enumerate((D/'cong_thuc.txt').read_text().splitlines(),1):
    if not l.strip() or l.startswith('#'): continue
    if '\t' not in l: print(f'dòng {i}: thiếu dấu TAB giữa tên và công thức'); loi+=1; continue
    ten,ma=[x.strip() for x in l.split('\t',1)]
    with tempfile.TemporaryDirectory() as T:
        (pathlib.Path(T)/'c.tex').write_text('\\documentclass[border=1pt]{standalone}\n\\usepackage[utf8]{inputenc}\\usepackage[T5,T1]{fontenc}\\usepackage{amsmath,amssymb,bm,xcolor}\\definecolor{t}{HTML}{1A1A1A}\n'+lenh+'\n\\begin{document}\\color{t}$\\displaystyle '+ma+'$\\end{document}\n')
        r=subprocess.run(['pdflatex','-interaction=nonstopmode','-halt-on-error','c.tex'],cwd=T,capture_output=True,text=True,errors='replace')
        if r.returncode: print('LỖI',ten,'|',' '.join([x for x in r.stdout.splitlines() if x.startswith('!')][:2])); loi+=1; continue
        subprocess.run(['pdftocairo','-png','-transp','-singlefile','-r','600',T+'/c.pdf',str(D/'img'/ten)],check=True); print('img/'+ten+'.png')
sys.exit(bool(loi))
