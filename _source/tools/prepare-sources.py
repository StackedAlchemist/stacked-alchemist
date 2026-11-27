# Regenerates _source/pages from the approved Concept 4.2 sources, then applies the release passes in order.
# Pages written by hand for production (evolution.html, sent.html, 404.html) are left alone.
# Run: python _source/tools/prepare-sources.py   then   node _source/build.mjs
import shutil, subprocess, sys
SRC = 'C:/dev/sa2-concept42/src/'
DST = 'C:/dev/sa2-build/_source/pages/'
for f in ['index', 'services', 'consult', 'forge', 'forge-arcane-ledger', 'crew', 'alchemist', 'credentials', 'mission']:
    shutil.copyfile(SRC + f + '.html', DST + f + '.html')
for step in ['production-pass.py', 'make-grimoire.py', 'philosophy-pass.py', 'round2-pass.py', 'lab2d-pass.py', 'decisions-pass.py', 'purpose-pass.py']:
    subprocess.run([sys.executable, 'C:/dev/sa2-build/_source/tools/' + step], check=True)
print('sources prepared')
