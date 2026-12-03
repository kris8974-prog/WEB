# VOMEDA photo handoff

Put your original files in assets/originals:
- factory: building/interior overview; landscape orientation works well for the introduction.
- production: machinery and people working, with enough surrounding context.
- projects: completed work. Use one subfolder per project if useful.
- details: close-ups of actual materials, joints and finishes.
- team: optional approved portraits or people at work.

You can keep the camera filenames. Subfolders are supported. JPG, PNG, TIFF, WebP and AVIF are accepted. Keep full-resolution originals; do not overwrite them with edited copies. Export HEIC/RAW to JPEG or TIFF first. Videos can be placed beside photos but are not processed by the photo script.

For each project, add a short text file describing what VOMEDA actually made, materials if known, and any restrictions on publication. State which photos belong together. Do not include customer names or locations unless approved for publication. Note permission to publish identifiable employees or client spaces. Mark uncertain facts as unknown.

After files arrive, choose a hero and matching image pairs, write accurate Lithuanian captions/alt text, and integrate optimized versions into the page. Upload alone does not publish a photo or modify the page.

Run npm run images to generate responsive WebP/AVIF variants and assets/images/manifest.json. Source originals stay unchanged. Generated files strip embedded metadata by default. The manifest records source path, dimensions and variants; it does not certify publication permission. Original files are excluded from Git by default; explicitly share approved optimized files when publishing.

## Adding a photograph to the country gallery

The gallery's editable photo list is `content/gallery.json`. Each of the three countries contains an ordered `photos` list. The website follows that order. Keep the existing country IDs: `lithuania`, `germany`, `france`.

1. Copy the approved original into `assets/originals/projects/lithuania`, `germany` or `france`.
2. Run `npm run images` to prepare its responsive variants.
3. Add an entry to that country's `photos` list in `content/gallery.json`. `source` is the exact filename/path relative to `assets/originals`; spaces and Lithuanian characters are supported. Supply a concise visual description in both languages. For example (replace the sample filename and descriptions):

```json
{
  "source": "projects/lithuania/nuotrauka.jpg",
  "alt": {
    "lt": "Medinės durys koridoriuje",
    "en": "Wooden door in a hallway"
  }
}
```

4. Run `npm run build`. This rebuilds the Lithuanian gallery, English page, photo counts and shared translations. No separate edits to gallery HTML or translation files are needed.
5. Run `npm run test:build`, then review the gallery in `npm start`. Run `npm test` before saving a release.

Move entries to reorder photos; remove an entry to stop displaying it. The builder does not delete originals or image assets. Missing optimized files, missing language text and duplicate photo entries stop the gallery build. Each supported country must contain at least one approved photo.

Do not edit between the `gallery:generated:start` and `gallery:generated:end` comments in `index.html`, or edit generated `en.html` directly. The introduction, gallery footer and layout remain outside the generated photo list. Gallery descriptions remain accessible alternatives; visible photo captions have not been restored.
