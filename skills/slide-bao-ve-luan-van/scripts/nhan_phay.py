"""Ghi nhãn số liệu trên biểu đồ cột bằng dấu phẩy thập phân, để không phụ thuộc ngôn ngữ của máy chiếu."""
import sys, zipfile, re, shutil
from lxml import etree
C='http://schemas.openxmlformats.org/drawingml/2006/chart'; A='http://schemas.openxmlformats.org/drawingml/2006/main'
f=sys.argv[1]; tmp=f+'.tmp'
with zipfile.ZipFile(f) as zi, zipfile.ZipFile(tmp,'w',zipfile.ZIP_DEFLATED) as zo:
    for it in zi.infolist():
        d=zi.read(it.filename)
        if re.match(r'ppt/charts/chart\d+\.xml$',it.filename):
            r=etree.fromstring(d); n=0
            for ser in r.iter(f'{{{C}}}ser'):
                dl=ser.find(f'{{{C}}}dLbls')
                if dl is None or ser.getparent().tag!=f'{{{C}}}barChart' or dl.find(f'{{{C}}}showVal').get('val')!='1': continue
                g=ser.getparent().find(f'{{{C}}}grouping')
                if g is not None and g.get('val')!='clustered': continue
                fmt=dl.find(f'{{{C}}}numFmt').get('formatCode'); dec=len(fmt.split('.')[1]) if '.' in fmt else 0; pos='outEnd'
                if dl.find(f'{{{C}}}dLblPos') is None:
                    p=etree.Element(f'{{{C}}}dLblPos'); p.set('val',pos); dl.find(f'{{{C}}}showLegendKey').addprevious(p)
                for q in ser.findall(f'{{{C}}}dPt'): dl.addprevious(q)  # đúng thứ tự lược đồ: dPt trước dLbls
                rpr=dl.find(f'.//{{{A}}}defRPr')
                for i,pt in enumerate(ser.findall(f'{{{C}}}val//{{{C}}}pt')):
                    t=f"{float(pt.find(f'{{{C}}}v').text):.{dec}f}".replace('.',',')
                    rp=etree.tostring(rpr).decode().replace('a:defRPr','a:rPr')
                    x=f'''<c:dLbl xmlns:c="{C}" xmlns:a="{A}"><c:idx val="{pt.get('idx')}"/><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:r>{rp}<a:t>{t}</a:t></a:r></a:p></c:rich></c:tx><c:dLblPos val="{pos}"/><c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbl>'''
                    dl.insert(i,etree.fromstring(x)); n+=1
            for t in r.iter(f'{{{C}}}majorTickMark'): t.set('val','none')
            etree.cleanup_namespaces(r); d=etree.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True); print(it.filename,n,'nhãn')
        zo.writestr(it,d)
shutil.move(tmp,f)
