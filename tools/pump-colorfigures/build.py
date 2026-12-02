#!/usr/bin/env python3
"""Build the committed pump page from vendored Colorfigures and local course files."""
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
VENDOR = ROOT / 'tools/colorfigures'
core = (VENDOR / 'assets/core.js').read_text()
# Local compatibility: Chinese label metrics, readable callouts, finite camera inputs.
for expr in ['c.text', 'text']:
    core = core.replace(expr + '.length*fs*.62', 'Array.from(' + expr + ').reduce((n,ch)=>n+(ch.codePointAt(0)>127?1:.62),0)*fs')
core = core.replace('it.text.length', 'Array.from(it.text).reduce((n,ch)=>n+(ch.codePointAt(0)>127?1/.62:1),0)')
core = core.replace('fs = u ? 10*u : 8.6*k', 'fs = u ? 10*u : 11*k')
core = core.replace("btn = document.getElementById('btns');", 'btn = null; // controls sit below this illustration')
core = core.replace('function setCam(yaw, pitch){ YAW', 'function setCam(yaw, pitch){ if(!Number.isFinite(yaw))yaw=YAW0;if(!Number.isFinite(pitch))pitch=PITCH0; YAW')

page = '''<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>打气筒：给空气修一条单行道 · 马斯克的太空学校</title>
<meta name="theme-color" content="#f7f4eb"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="好奇心小站">
<link rel="manifest" href="app.webmanifest"><link rel="apple-touch-icon" href="assets/icon-180.png">
<link rel="icon" href="assets/icon.svg"><link rel="preload" href="pump-figure.js" as="script">
<script src="learning-feedback.js"></script><script src="pump-model.js"></script><script src="pump-content.js"></script>
<script src="core.js"></script></head><body><script src="pump-figure.js"></script></body></html>'''
with tempfile.TemporaryDirectory(prefix='pump-build-') as temp:
    work = Path(temp)
    (work / 'scripts').mkdir()
    (work / 'assets').mkdir()
    (work / 'assets/core.js').write_text(core)
    (work / 'scripts/build.py').write_text((VENDOR / 'scripts/build.py').read_text())
    source = work / 'input.html'
    source.write_text(page)
    out = ROOT / 'pump.html'
    subprocess.run([sys.executable, str(work / 'scripts/build.py'), str(source), str(out)], check=True)
    page = out.read_text()

page = page.replace('<html lang="zh-CN">', '<!--\n' + (VENDOR / 'LICENSE').read_text() + '\n-->\n<html lang="zh-CN">', 1)
page = page.replace('</body>', '''
<link rel="stylesheet" href="learning-feedback.css"><link rel="stylesheet" href="pump-course.css">
<script>requestAnimationFrame(()=>{document.getElementById("viewline").prepend(document.querySelector(".vset"));document.querySelector(".zm").setAttribute("aria-label","缩小");document.querySelector(".zi").setAttribute("aria-label","放大");document.querySelector(".zp").setAttribute("aria-label","复原缩放");});</script>
<script src="pump-course.js"></script><script src="app.js"></script></body>''', 1)
out.write_text(page)
print('Built pump.html:', out.stat().st_size, 'bytes')
