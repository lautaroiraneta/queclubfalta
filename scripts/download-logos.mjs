/**
 * Downloads club logos from the Wikipedia REST API and saves them to public/shields/
 * Run: node scripts/download-logos.mjs
 */

import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.join(__dirname, '..', 'public', 'shields');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Map of club id to their English Wikipedia page title
const clubs = [
  { id: 1,  name: 'River Plate',             wiki: 'Club_Atlético_River_Plate', lang: 'es' },
  { id: 2,  name: 'Boca Juniors',            wiki: 'Boca_Juniors' },
  { id: 3,  name: 'Racing Club',             wiki: 'Racing_Club_de_Avellaneda' },
  { id: 4,  name: 'Independiente',           wiki: 'Club_Atlético_Independiente' },
  { id: 5,  name: 'San Lorenzo',             wiki: 'San_Lorenzo_de_Almagro' },
  { id: 6,  name: 'Huracán',                 wiki: 'Club_Atlético_Huracán' },
  { id: 7,  name: 'Vélez Sarsfield',         wiki: 'Club_Atlético_Vélez_Sarsfield' },
  { id: 8,  name: 'Estudiantes',             wiki: 'Estudiantes_de_La_Plata' },
  { id: 9,  name: 'Rosario Central',         wiki: 'Rosario_Central' },
  { id: 10, name: "Newell's Old Boys",       wiki: "Newell's_Old_Boys" },
  { id: 11, name: 'Talleres',                wiki: 'Club_Atlético_Talleres_(Córdoba)' },
  { id: 12, name: 'Belgrano',                wiki: 'Club_Atlético_Belgrano' },
  { id: 13, name: 'Atlético Tucumán',        wiki: 'Club_Atlético_Tucumán' },
  { id: 14, name: 'Lanús',                   wiki: 'Club_Atlético_Lanús' },
  { id: 15, name: 'Banfield',                wiki: 'Club_Atlético_Banfield' },
  { id: 16, name: 'Defensa y Justicia',      wiki: 'Defensa_y_Justicia' },
  { id: 17, name: 'Argentinos Juniors',      wiki: 'Argentinos_Juniors' },
  { id: 18, name: 'Godoy Cruz',              wiki: 'Godoy_Cruz_Antonio_Tomba' },
  { id: 19, name: 'Unión',                   wiki: 'Club_Atlético_Unión_(Santa_Fe)', lang: 'es' },
  { id: 20, name: 'Gimnasia y Esgrima',      wiki: 'Club_de_Gimnasia_y_Esgrima_La_Plata' },
  { id: 21, name: 'Platense',                wiki: 'Club_Atlético_Platense' },
  { id: 22, name: 'Tigre',                   wiki: 'Club_Atlético_Tigre' },
  { id: 23, name: 'Sarmiento',               wiki: 'Club_Atlético_Sarmiento_(Junín)' },
  { id: 24, name: 'Independiente Rivadavia', wiki: 'Independiente_Rivadavia' },
  { id: 25, name: 'Instituto',               wiki: 'Instituto_Atlético_Central_Córdoba' },
  { id: 26, name: 'Barracas Central',        wiki: 'Barracas_Central' },
  { id: 27, name: 'Central Córdoba',         wiki: 'Club_Atlético_Central_Córdoba_(Santiago_del_Estero)', lang: 'es' },
  { id: 28, name: 'Deportivo Riestra',       wiki: 'Club_Deportivo_Riestra' },
  { id: 29, name: 'San Martín',              wiki: 'Club_Atlético_San_Martín_(San_Juan)', lang: 'es' },
  { id: 30, name: 'Colón',                   wiki: 'Club_Atlético_Colón' },
];

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: { 'User-Agent': 'queclubfalta-logo-downloader/1.0' }
    }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return fetchJson(res.headers.location).then(resolve).catch(reject);
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch (e) { reject(new Error(`JSON parse error for ${url}: ${e.message}`)); }
      });
    });
    req.on('error', reject);
    req.setTimeout(10000, () => { req.destroy(); reject(new Error('Timeout')); });
  });
}

function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(destPath);
    const req = https.get(url, {
      headers: { 'User-Agent': 'queclubfalta-logo-downloader/1.0' }
    }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        file.close();
        fs.unlinkSync(destPath);
        return downloadFile(res.headers.location, destPath).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        file.close();
        fs.unlinkSync(destPath);
        return reject(new Error(`HTTP ${res.statusCode}`));
      }
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    });
    req.on('error', (err) => { fs.unlinkSync(destPath); reject(err); });
    req.setTimeout(15000, () => { req.destroy(); reject(new Error('Timeout')); });
  });
}

async function processClub(club) {
  const lang = club.lang || 'en';
  const apiUrl = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${club.wiki}`;
  const destPath = path.join(outputDir, `${club.id}.png`);

  if (fs.existsSync(destPath)) {
    console.log(`  ✓ ${club.name} (ya existe)`);
    return true;
  }

  try {
    const data = await fetchJson(apiUrl);
    const imageUrl = data?.originalimage?.source || data?.thumbnail?.source;

    if (!imageUrl) {
      console.warn(`  ✗ ${club.name}: no image found in Wikipedia`);
      return false;
    }

    await downloadFile(imageUrl, destPath);
    console.log(`  ✓ ${club.name}`);
    return true;
  } catch (err) {
    console.warn(`  ✗ ${club.name}: ${err.message}`);
    return false;
  }
}

async function main() {
  console.log(`Descargando logos a: ${outputDir}\n`);

  const results = [];
  for (const club of clubs) {
    const ok = await processClub(club);
    results.push({ ...club, ok });
    // Delay to avoid Wikipedia rate limiting
    await new Promise(r => setTimeout(r, 1200));
  }

  const failed = results.filter(r => !r.ok);
  console.log(`\n✅ ${results.length - failed.length}/${results.length} logos descargados`);
  if (failed.length > 0) {
    console.log('❌ Fallaron:');
    failed.forEach(c => console.log(`   - ${c.name} (id ${c.id})`));
  }
}

main().catch(console.error);
