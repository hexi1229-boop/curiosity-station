#!/usr/bin/env python3
"""Portable Colorfigures illustrations; rebuild without network dependencies."""
from pathlib import Path
import subprocess
import tempfile
import sys
ROOT = Path(__file__).resolve().parents[2]
VENDOR = ROOT / 'tools/colorfigures'
core = (VENDOR / 'assets/core.js').read_text()
for expr in ['c.text', 'text']:
    core = core.replace(expr+'.length*fs*.62', 'Array.from('+expr+').reduce((n,ch)=>n+(ch.codePointAt(0)>127?1:.62),0)*fs')
core = core.replace('it.text.length', 'Array.from(it.text).reduce((n,ch)=>n+(ch.codePointAt(0)>127?1/.62:1),0)')
core = core.replace('fs = u ? 10*u : 8.6*k', 'fs = u ? 10*u : 13*k')
core = core.replace('function setCam(yaw, pitch){ YAW', 'function setCam(yaw, pitch){ if(!Number.isFinite(yaw))yaw=YAW0;if(!Number.isFinite(pitch))pitch=PITCH0; YAW')
out = ROOT / 'assets/mechanics'
out.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory(prefix='mechanics-figures-') as temp:
    p=Path(temp); (p/'scripts').mkdir(); (p/'assets').mkdir()
    (p/'assets/core.js').write_text(core)
    (p/'scripts/build.py').write_text((VENDOR/'scripts/build.py').read_text())
    for kind in ['lever', 'pulley']:
        source=p/(kind+'.html')
        source.write_text('<!doctype html><html lang="zh-CN" data-machine="'+kind+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script>'+ (ROOT/'simplemachines-model.js').read_text()+'</script><script src="core.js"></script></head><body><script>'+ (ROOT/'tools/simplemachines/figure.js').read_text()+'</script></body></html>')
        target=out/(kind+'.html')
        subprocess.run([sys.executable,str(p/'scripts/build.py'),str(source),str(target)],check=True)
        target.write_text('<!--\n'+(VENDOR/'LICENSE').read_text()+'\n-->\n'+target.read_text())
