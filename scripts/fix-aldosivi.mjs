import https from 'https';
import fs from 'fs';

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'queclubfalta/1.0' } }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => { try { resolve(JSON.parse(d)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, { headers: { 'User-Agent': 'queclubfalta/1.0' } }, res => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        file.close(); fs.unlinkSync(dest);
        return downloadFile(res.headers.location, dest).then(resolve).catch(reject);
      }
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', reject);
  });
}

// Use Wikimedia Commons API to get the actual SVG/PNG shield
const candidates = [
  'File:Escudo_del_Club_Atlético_Aldosivi.svg',
  'File:Aldosivi_escudo.svg',
  'File:CA_Aldosivi.svg',
  'File:Club_Atlético_Aldosivi.svg',
];

for (const file of candidates) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url&iiurlwidth=200&titles=${encodeURIComponent(file)}&origin=*`;
  const data = await fetchJson(url);
  const pages = Object.values(data.query.pages);
  const info = pages[0]?.imageinfo?.[0];
  console.log(file, '->', info?.thumburl ?? 'NOT FOUND');
  if (info?.thumburl) {
    await downloadFile(info.thumburl, 'public/shields/29.png');
    console.log('Downloaded!');
    break;
  }
  await new Promise(r => setTimeout(r, 800));
}
