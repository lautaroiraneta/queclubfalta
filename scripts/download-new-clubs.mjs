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
        file.close();
        fs.unlinkSync(dest);
        return downloadFile(res.headers.location, dest).then(resolve).catch(reject);
      }
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', reject);
  });
}

const clubs = [
  { id: 18, name: 'Gimnasia Mendoza', wiki: 'Gimnasia_y_Esgrima_de_Mendoza', lang: 'es' },
  { id: 29, name: 'Aldosivi',         wiki: 'Club_Atlético_Aldosivi',         lang: 'es' },
  { id: 30, name: 'Estudiantes RC',   wiki: 'Estudiantes_de_Río_Cuarto',      lang: 'es' },
];

for (const c of clubs) {
  const url = `https://${c.lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(c.wiki)}`;
  const data = await fetchJson(url);
  const imgUrl = data?.originalimage?.source || data?.thumbnail?.source;
  if (!imgUrl) { console.log('NO IMAGE:', c.name, data?.title); continue; }
  await downloadFile(imgUrl, `public/shields/${c.id}.png`);
  console.log('OK', c.name, '->', c.id + '.png');
  await new Promise(r => setTimeout(r, 1000));
}
