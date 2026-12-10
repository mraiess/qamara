"""Create local optimized assets from the user-approved eight-page PDF."""
import argparse
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

parser = argparse.ArgumentParser()
parser.add_argument('pdf', type=Path)
args = parser.parse_args()
out = Path(__file__).resolve().parents[2] / 'shared/equipment-assets'
out.mkdir(parents=True, exist_ok=True)
mapping = {
    **{f'equipment-{n}.jpg': 8+i for i, n in enumerate([1, 2, 3, 4, 5, 9, 10, 11])},
    **{f'crane-{n}.jpg': n+3 for n in [2, 3, 4]},
    'site-1.jpg': 16, 'site-2.jpg': 17, 'logo.jpg': 0, 'cover.jpg': 1,
}
with tempfile.TemporaryDirectory(dir='/tmp/opencode', prefix='qamara-pdf-') as temp:
    prefix = str(Path(temp) / 'image')
    subprocess.run(['pdfimages', '-png', str(args.pdf.resolve()), prefix], check=True)
    assert len(list(Path(temp).glob('image-*.png'))) == 18, 'Unexpected PDF image structure'
    for name, index in mapping.items():
        with Image.open(f'{prefix}-{index:03}.png') as image:
            image = image.convert('RGB')
            image.thumbnail((1000, 1000))
            image.save(out / name, quality=78, optimize=True)
print('Extracted 15 optimized local images; source PDF unchanged.')
