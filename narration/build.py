import sys
src,addon,out=sys.argv[1:]
s=open(src,encoding='utf-8',newline='').read()
def swap(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old)
    s=s.replace(old,new)
swap("""'mbooxKitLib').textContent + '<\\/script></body></html>';""",
     """'mbooxKitLib').textContent + '<\\/script>' + (typeof mbxNarrationExport==='function'?mbxNarrationExport(0):'') + '</body></html>';""")
swap("""$('mbooxKitLib').textContent+'<\\/script></body></html>';""",
     """$('mbooxKitLib').textContent+'<\\/script>'+(typeof mbxNarrationExport==='function'?mbxNarrationExport((data.cover?1:0)+(data.endpapers?data.endpapers.count:0)):'')+'</body></html>';""")
mark='\n})();\n\n\n/* ==================== Studio 5 responsive workflow'
nl='\r\n' if '\r\n' in s else '\n'
mark=mark.replace('\n',nl)
assert s.count(mark)==1,s.count(mark)
s=s.replace(mark,nl+open(addon,encoding='utf-8').read()+mark)
open(out,'w',encoding='utf-8',newline='').write(s)
