// Prepare responsive delivery assets while retaining untouched originals.
const sharp = require('sharp');
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const input = 'assets/originals';
const output = 'assets/images';
async function discover(directory) {
 const entries = await fs.readdir(directory, {withFileTypes:true});
 const groups = await Promise.all(entries.map(entry => {
  const file = path.join(directory, entry.name);
  if (entry.isDirectory()) return discover(file);
  return /\.(jpe?g|png|tiff?|webp|avif)$/i.test(entry.name) ? [file] : [];
 }));
 return groups.flat().sort();
}
(async () => {
 await fs.mkdir(input, {recursive:true});
 const photos = await discover(input);
 if (!photos.length) {
  console.log('No photographs found. Add originals using assets/PHOTO-GUIDE.md. No images generated.');
  return;
 }
 await fs.mkdir(output, {recursive:true});
 const manifest = [];
 for (const source of photos) {
  const relative = path.relative(input, source).split(path.sep).join('/');
  const hash = crypto.createHash('sha256').update(relative).digest('hex').slice(0,10);
  const stem = path.parse(source).name.normalize('NFKD').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase() || 'photo';
  const basename = `${stem}-${hash}`;
  const image = sharp(source).rotate();
  const metadata = await sharp(source).metadata();
  const variants = [];
  for (const width of [480,960,1600,2400]) {
   for (const format of ['webp','avif']) {
    const filename = `${basename}-${width}.${format}`;
    const resized = image.clone().resize({width,withoutEnlargement:true});
    const encoder = format==='webp' ? resized.webp({quality:80}) : resized.avif({quality:50});
    const info = await encoder.toFile(path.join(output,filename));
    variants.push({src:`assets/images/${filename}`,width:info.width,height:info.height,bytes:info.size,format});
   }
  }
  manifest.push({source:relative,original:{width:metadata.width,height:metadata.height},variants});
  console.log(`Prepared ${relative}`);
 }
 await fs.writeFile(path.join(output,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 console.log(`Prepared ${photos.length} photographs. Review publication permissions before integration.`);
})().catch(error => {console.error(error);process.exitCode=1});
