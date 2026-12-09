"""Extract optimized local reference images; never alter the source DOCX."""
import hashlib
import io
import json
import zipfile
from pathlib import Path

from PIL import Image, ImageOps

PROJECT = Path(__file__).resolve().parents[3]
SOURCE = PROJECT / 'docs/sources/Rapport_Journalier QAMARA.docx'
OUT = Path(__file__).resolve().parents[1]


def extract():
    assets = OUT / 'assets'
    assets.mkdir(exist_ok=True)
    result = {
        'source': SOURCE.name,
        'sourceSha256': hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
        'date': '2026-11-30',
        'photos': [],
    }
    with zipfile.ZipFile(SOURCE) as archive:
        members = {Path(name).name.lower(): name for name in archive.namelist()
                   if name.startswith('word/media/')}
        names = ['image1.jpeg', 'image2.jfif'] + [
            next(name for name in members if name.startswith(f'image{i}.'))
            for i in range(5, 46)
        ]
        for index, name in enumerate(names):
            original = archive.read(members[name])
            image = ImageOps.exif_transpose(Image.open(io.BytesIO(original))).convert('RGB')
            image.thumbnail((1400, 1400))
            output = 'logo.jpg' if index == 0 else 'cover.jpg' if index == 1 else f'photo-{index-1:02}.jpg'
            image.save(assets / output, quality=87, optimize=True)
            item = dict(file='assets/' + output, width=image.width, height=image.height,
                        original=name, originalSha256=hashlib.sha256(original).hexdigest())
            if index < 2:
                result['logo' if index == 0 else 'cover'] = item
            else:
                result['photos'].append(item)
    assert len(result['photos']) == 41
    runtime = '/* Generated local DOCX reference assets; not current-day uploaded photos. */\n'
    runtime += 'const REPORT_V2_REFERENCE = ' + json.dumps(result, ensure_ascii=False, indent=2) + ';\n'
    (OUT / 'reference-data.js').write_text(runtime)
    assert hashlib.sha256(SOURCE.read_bytes()).hexdigest() == result['sourceSha256']
    print('PASS: logo, cover and 41 source photos optimized locally; source DOCX unchanged.')


if __name__ == '__main__':
    extract()
