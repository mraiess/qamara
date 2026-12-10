"""Standard-library checks for documentation, prototype structure and native design."""
import json
import hashlib
import re
import zipfile
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[2]


def check():
    documents = list(ROOT.rglob('*.md'))
    for path in documents:
        text = path.read_text()
        assert len(re.findall(r'^```', text, re.M)) % 2 == 0, f'Unclosed fence: {path}'
        for link in re.findall(r'\[[^\]]*\]\(([^)]+)\)', text):
            if ':' in link or link.startswith('#'):
                continue
            target = unquote(link.split('#')[0])
            assert (path.parent / target).exists(), f'Broken link: {path}: {link}'

    for name in ['phone-browser', 'desktop-browser']:
        path = ROOT / 'prototypes' / name / 'index.html'
        text = path.read_text()
        assert '<style>' not in text and '<script>' not in text, f'Duplicated inline code: {path}'
        if name == 'phone-browser':
            assert '../shared/app.js' in text and '../shared/app.css' in text, path
        else:
            assert 'src="app.js"' in text and 'href="app.css"' in text, path
            assert '../' not in text, f'Desktop entry depends on parent folder: {path}'
        for asset in re.findall(r'(?:src|href)="([^"]+)"', text):
            if ':' in asset or asset.startswith(('?', '#')):
                continue
            assert (path.parent / asset).exists(), f'Missing browser asset: {path}: {asset}'

    native = ROOT / 'design/figcraft/QAMARA_Phone_Browser_Preview.figcraft'
    compat = ROOT / 'prototypes/QAMARA_Phone_Browser_Preview.figcraft'
    assert compat.is_symlink() and compat.resolve() == native.resolve()
    with zipfile.ZipFile(native) as archive:
        assert archive.testzip() is None
        doc = json.loads(archive.read('document.json'))
    nodes = doc['nodes']
    roots = nodes['1']['children']
    assert len(roots) == 73, 'Update documented frame count when the design changes.'
    count = 0
    for node in nodes.values():
        for interaction in node.get('interactions', []):
            for action in interaction.get('actions', []):
                if action['type'] == 'navigate':
                    assert action['dest'] in roots
                    count += 1
    assert count == 677, 'Update documented hotspot count when the design changes.'

    for path in [*ROOT.glob('prototypes/checks/*.py'), *ROOT.glob('design/tools/*.py')]:
        compile(path.read_text(), str(path), 'exec')
    manifest = json.loads((ROOT / 'docs/sources/import-manifest.json').read_text())
    for imported in manifest['files']:
        path = ROOT / imported['project_path']
        assert path.is_file(), f'Missing imported reference: {path}'
        assert hashlib.sha256(path.read_bytes()).hexdigest() == imported['copied_sha256'], f'Changed reference snapshot: {path}'
    print(f'PASS: {len(documents)} Markdown files; relative links/fences; shared prototype assets; '
          f'compatibility symlink; 73 native frames/{count} navigation targets; Python syntax; '
          f'{len(manifest["files"])} imported reference checksums.')


if __name__ == '__main__':
    check()
