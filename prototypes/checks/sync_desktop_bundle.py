"""Refresh the copyable desktop folder from the maintained shared sources."""
from pathlib import Path
import shutil

PROTOTYPES = Path(__file__).resolve().parents[1]
DEST = PROTOTYPES / 'desktop-browser'
FILES = {
    'shared': ['app.js', 'app.css', 'cranes.js', 'equipment-reference.js',
               'dashboard.js', 'dashboard.css'],
    'report-v2': ['reference-data.js', 'report-v2.js', 'report-v2.css'],
}


def bundled_text(source):
    text = source.read_text()
    return text.replace('../shared/equipment-assets/', 'equipment-assets/').replace(
        '../report-v2/downloads/', 'downloads/').replace(
        "new URL('../desktop-browser/?report=v1#preview',reportV2Base)",
        "new URL('?report=v1#preview',reportV2Base)")


def sync(check=False):
    for directory, names in FILES.items():
        for name in names:
            text = bundled_text(PROTOTYPES / directory / name)
            target = DEST / name
            if check:
                assert target.read_text() == text, f'Stale desktop copy: {name}'
            else:
                target.write_text(text)
    for source, name in [
        (PROTOTYPES / 'shared/equipment-assets', 'equipment-assets'),
        (PROTOTYPES / 'report-v2/assets', 'assets'),
        (PROTOTYPES / 'report-v2/downloads', 'downloads'),
    ]:
        assert source.is_dir(), f'Missing local assets: {source}'
        if check:
            for item in source.rglob('*'):
                if item.is_file():
                    target = DEST / name / item.relative_to(source)
                    assert target.read_bytes() == item.read_bytes(), f'Stale/missing asset: {target}'
        else:
            shutil.copytree(source, DEST / name, dirs_exist_ok=True)


if __name__ == '__main__':
    import sys
    sync(check='--check' in sys.argv)
    print('PASS: standalone desktop files synchronized and local assets present.')
