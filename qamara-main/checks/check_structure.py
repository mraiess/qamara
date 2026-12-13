#!/usr/bin/env python3
from pathlib import Path
import sys

root = Path(__file__).resolve().parents[1]
required = [
    'GUIDE.md',
    'checks/preview-checklist.md',
    'docs/INDEX.md',
    'docs/02-decisions.md',
    'docs/03-design-tokens.md',
    'docs/04-ux.md',
    'docs/05-architecture.md',
    'docs/06-domain-model.md',
    'docs/07-contracts.md',
    'docs/08-security.md',
    'docs/09-media-and-export.md',
    'database/Dictionnaire_de_donnees_sans_betonetarmature.pdf',
    'database/MCD_QAMARA_BEACHE_sans_betonetarmature.pdf',
    'database/MLD_QAMARA_BEACHE_sans_betonetarmature.pdf',
    'previews/desktop/index.html',
    'styles/tokens.css',
    'styles/preview-base.css',
    'pages/INDEX.md',
]
missing = [p for p in required if not (root / p).exists()]
if missing:
    print('MISSING')
    for p in missing:
        print(' -', p)
    sys.exit(1)

# quick sanity: local refs in preview index resolve
html = (root / 'previews/desktop/index.html').read_text(encoding='utf-8')
import re
refs = re.findall(r'''(?:src|href)=["']([^"']+)["']''', html)
bad = []
for ref in refs:
    if ref.startswith(('http://','https://','data:','#','mailto:')):
        continue
    target = (root / 'previews/desktop' / ref).resolve()
    if not target.exists():
        bad.append(ref)
if bad:
    print('BROKEN_PREVIEW_REFS')
    for b in bad:
        print(' -', b)
    sys.exit(1)

print(f'OK qamara-main structure ({len(required)} required files, {len(refs)} preview refs checked)')
