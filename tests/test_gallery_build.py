"""Exercise gallery generation in an isolated copy, without editing the website."""
from pathlib import Path
import json
import subprocess
import sys
import tempfile
import unittest

PROJECT = Path(__file__).resolve().parents[1]


class GalleryBuildTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        for name in ['content/gallery.json', 'assets/images/manifest.json', 'index.html']:
            target = self.root / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes((PROJECT / name).read_bytes())
        for photo in json.loads((self.root / 'assets/images/manifest.json').read_text(encoding='utf-8')):
            for variant in photo['variants']:
                (self.root / variant['src']).touch()

    def build(self):
        return subprocess.run([sys.executable, str(PROJECT / 'scripts/build_gallery.py'),
                               '--root', str(self.root)], capture_output=True, text=True, encoding='utf-8')

    def test_catalog_addition_updates_count_and_escapes_description(self):
        catalog_path = self.root / 'content/gallery.json'
        catalog = json.loads(catalog_path.read_text(encoding='utf-8'))
        photo = json.loads(json.dumps(catalog[0]['photos'][0]))
        photo['source'] = 'projects/lithuania/new-photo.png'
        photo['alt'] = {'lt': 'Naujas gaminys & detalė <bandymas>', 'en': 'New piece & detail <test>'}
        catalog[0]['photos'].append(photo)
        catalog_path.write_text(json.dumps(catalog), encoding='utf-8')
        manifest_path = self.root / 'assets/images/manifest.json'
        manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
        asset = next(item.copy() for item in manifest if item['source'] == catalog[0]['photos'][0]['source'])
        asset['source'] = photo['source']
        manifest.append(asset)
        manifest_path.write_text(json.dumps(manifest), encoding='utf-8')
        result = self.build()
        self.assertEqual(result.returncode, 0, result.stderr)
        page = (self.root / 'index.html').read_text(encoding='utf-8')
        self.assertIn('8 nuotraukos', page)
        self.assertIn('Naujas gaminys &amp; detalė &lt;bandymas&gt;', page)
        first_output = (self.root / 'index.html').read_bytes()
        self.assertEqual(self.build().returncode, 0)
        self.assertEqual(first_output, (self.root / 'index.html').read_bytes())

    def test_missing_optimized_image_fails_before_overwriting_page(self):
        original = (self.root / 'index.html').read_bytes()
        for asset in (self.root / 'assets/images').glob('*.webp'):
            asset.unlink()
        result = self.build()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('Missing image', result.stderr)
        self.assertEqual(original, (self.root / 'index.html').read_bytes())


if __name__ == '__main__':
    unittest.main()
