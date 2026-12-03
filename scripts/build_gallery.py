"""Build static gallery markup from owner-approved photo metadata and Sharp variants."""
from pathlib import Path
from html import escape
import argparse
import json

ROOT = Path(__file__).resolve().parents[1]
START = '<!-- gallery:generated:start -->'
END = '<!-- gallery:generated:end -->'


def row_widths(ratios, columns):
    # Allocate balanced rows without leaving a single trailing photo.
    count = len(ratios)
    row_count = max(1, (count + (columns - 1) // 2) // columns)
    base, extra = divmod(count, row_count)
    start = 0
    for row in range(row_count):
        size = base + (row < extra)
        group = ratios[start:start + size]
        total = sum(group)
        for ratio in group:
            yield ratio / total, size - 1
        start += size


def row_basis(share, gaps):
    return f'calc({share:.6%} - {share * gaps:.6f} * var(--gallery-gap))'


ICON = '<span class="photo-open" aria-hidden="true"><svg class="ui-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 19 5 5M5 19V5h14"/></svg></span>'


def photo_count(count):
    ending = count % 10
    word = 'nuotraukų' if 11 <= count % 100 <= 19 or ending == 0 else ('nuotrauka' if ending == 1 else 'nuotraukos')
    return f'{count} {word}'


def lower_first(text):
    return text[:1].lower() + text[1:]


def load_gallery(root=ROOT):
    countries = json.loads((root / 'content/gallery.json').read_text(encoding='utf-8'))
    if len(countries) != 3 or {country['id'] for country in countries} != {'lithuania', 'germany', 'france'}:
        raise ValueError('Keep the three supported countries: lithuania, germany, france.')
    sources = set()
    for country in countries:
        if not country['photos']:
            raise ValueError(f"Add photographs before publishing {country['id']}.")
        for bilingual in [country['label'], *(photo['alt'] for photo in country['photos'])]:
            if any(not isinstance(bilingual.get(lang), str) or not bilingual[lang].strip() for lang in ['lt', 'en']):
                raise ValueError('Every country and photograph needs Lithuanian and English text.')
        for photo in country['photos']:
            if photo['source'] in sources:
                raise ValueError(f"Duplicate photograph: {photo['source']}")
            sources.add(photo['source'])
    return countries


def gallery_translations(countries):
    translations = {}
    for country in countries:
        translations[country['label']['lt']] = country['label']['en']
        count = len(country['photos'])
        translations[photo_count(count)] = f"{count} {'photo' if count == 1 else 'photos'}"
        for photo in country['photos']:
            lt, en = photo['alt']['lt'], photo['alt']['en']
            translations[lt] = en
            translations['Atverti nuotrauką: ' + lower_first(lt)] = 'Open photo: ' + lower_first(en)
    return translations


def image_variants(photo, manifest, root):
    if photo['source'] not in manifest:
        raise ValueError(f"No optimized variants for {photo['source']}. Run npm run images.")
    by_format = {'webp': {}, 'avif': {}}
    for variant in manifest[photo['source']]['variants']:
        path = (root / variant['src']).resolve()
        if not path.is_relative_to((root / 'assets/images').resolve()) or not path.is_file():
            raise ValueError(f"Missing image: {variant['src']}. Run npm run images.")
        if variant['width'] <= 0 or variant['height'] <= 0:
            raise ValueError('Image dimensions must be positive.')
        # Keep one resource per real width, including originals smaller than a target size.
        by_format[variant['format']][variant['width']] = variant
    if not all(by_format.values()):
        raise ValueError(f"WebP and AVIF variants are required for {photo['source']}.")
    return {fmt: sorted(variants.values(), key=lambda item: item['width']) for fmt, variants in by_format.items()}


def render_gallery(countries, manifest, root):
    output = ['<div class="country-filters" role="group" aria-label="Pasirinkite šalį">']
    for country in countries:
        key = country['id']
        pressed = 'true' if key == 'lithuania' else 'false'
        output.append(f'<button type="button" data-country-filter="{key}" aria-pressed="{pressed}" aria-controls="country-{key}">{escape(country["label"]["lt"])}</button>')
    output.append('</div>')
    for country in countries:
        key, label = country['id'], escape(country['label']['lt'], quote=True)
        output.append(f'<section class="country-group" id="country-{key}" aria-labelledby="heading-{key}"><div class="country-heading"><h3 id="heading-{key}">{label}</h3><span>{photo_count(len(country["photos"]))}</span></div><div class="country-gallery">')
        photos = country['photos']
        variant_sets = [image_variants(photo, manifest, root) for photo in photos]
        full_images = [variants['webp'][-1] for variants in variant_sets]
        ratios = [image['width'] / image['height'] for image in full_images]
        widths = zip(row_widths(ratios, 3), row_widths(ratios, 2))
        for photo, variants, full, (desktop, tablet) in zip(photos, variant_sets, full_images, widths):
            style = f'--desktop-width:{row_basis(*desktop)};--tablet-width:{row_basis(*tablet)}'
            sizes = f'auto, (max-width: 600px) 90vw, (max-width: 1000px) {tablet[0] * 100:.1f}vw, {desktop[0] * 100:.1f}vw'
            thumb = min(variants['webp'], key=lambda item: abs(item['width'] - 960))
            srcsets = {fmt: ', '.join(f'{escape(v["src"], quote=True)} {v["width"]}w' for v in items) for fmt, items in variants.items()}
            alt = escape(photo['alt']['lt'], quote=True)
            aria = escape('Atverti nuotrauką: ' + lower_first(photo['alt']['lt']), quote=True)
            output.append(f'<button type="button" class="gallery-photo" style="{style}" data-gallery-image data-country="{key}" data-country-label="{label}" data-full="{escape(full["src"], quote=True)}" data-alt="{alt}" aria-label="{aria}"><picture><source type="image/avif" srcset="{srcsets["avif"]}" sizes="{sizes}"><img src="{escape(thumb["src"], quote=True)}" srcset="{srcsets["webp"]}" sizes="{sizes}" width="{full["width"]}" height="{full["height"]}" loading="lazy" decoding="async" alt="{alt}"></picture>{ICON}</button>')
        output.append('</div></section>')
    return '\n'.join(output)


def build(root=ROOT):
    countries = load_gallery(root)
    manifest = {item['source']: item for item in json.loads((root / 'assets/images/manifest.json').read_text(encoding='utf-8'))}
    markup = render_gallery(countries, manifest, root)
    page = (root / 'index.html').read_text(encoding='utf-8')
    # Recognize the previous hand-maintained block on the initial migration only.
    start = page.index(START) if START in page else page.index('<div class="country-filters"')
    end = page.index(END, start) + len(END) if END in page else page.index('<p class="gallery-update">', start)
    page = page[:start] + START + '\n' + markup + '\n' + END + page[end:]
    (root / 'index.html').write_text(page, encoding='utf-8')
    return sum(len(country['photos']) for country in countries)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=ROOT, help='Website directory to build')
    args = parser.parse_args()
    try:
        print(f'Built gallery with {build(args.root)} photos.')
    except (ValueError, KeyError, OSError) as error:
        parser.exit(1, f'Gallery build failed: {error}\n')
