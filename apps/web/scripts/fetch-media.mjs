// Download stable, bundled demo imagery. Run from apps/web: node scripts/fetch-media.mjs
import { access, mkdir, writeFile } from 'node:fs/promises';
const root = new URL('../public/images/', import.meta.url);
await mkdir(root, { recursive: true });
const commons = {
  dalat: ['Da_Lat_-_Xuan_Huong_Lake.jpg', 'P. Hughes', 'CC BY 4.0'],
  hoian: ['Hoi_An_-_HoiAn1441.jpg', 'lumoplank', 'CC0 1.0'],
  sapa: ['Rice_terraces_in_Sapa,_Vietnam.jpg', 'Eerin25', 'CC0 1.0'],
  'cau-rong': ['Dragon_Bridge_at_night_(Danang)_-_DSC02093.JPG', 'Daderot', 'CC0 1.0'],
  'nhatrang-beach': ['Nha_trang_beach.jpg', 'Jeong seolah', 'CC0 1.0'],
  'phuquoc-beach': ['Phu_Quoc_beach_Saigon_Phu_Quoc_Resort_and_Spa.jpg', 'Elmschrat', 'CC0 1.0'],
  'cau-dat': ['Doi_che_Cau_Dat.jpg', 'Khánh Hmoong', 'CC BY 2.0'],
};
const photos = {
  danang: '1559592413-7cec4d0cae2b',
  hanoi: '1509030450996-dd1a26dda07a', hcmc: '1583417319070-4a69db38a482',
  beach: '1507525428034-b723cf961d3e', mountain: '1464822759023-fed622ff2c3b',
  cafe: '1554118811-1e0d58224f24', dining: '1414235077428-338989a2e8c0', market: '1555396273-367ea4eb4db5',
  food: '1569718212165-3a8278d5f624', snack: '1505253758473-96b7015fcd40',
  hotel: '1566073771259-6a8506099945', villa: '1520250497591-112f2f40a3f4', room: '1611892440504-42a792e24d32',
  resort: '1571003123894-1f0594d2b5d9', homestay: '1449158743715-0a90ebb6d2d8',
  car: '1503376780353-7e6692767b70', motorbike: '1558981806-ec527fa84c39',
  'stay-villa': '1540541338287-41700207dee6', 'stay-pool': '1564501049412-61c2a3083791',
  'stay-lobby': '1582719478250-c89cae4dc85b', 'stay-suite': '1618773928121-c32242e63f39',
  'stay-apartment': '1560448204-e02f11c3d0e2', 'stay-city': '1542314831-068cd1dbfeeb',
  'stay-garden': '1551882547-ff40c63fe5fa', 'stay-cozy': '1590490360182-c33d57733427',
  'stay-retreat': '1584132967334-10e028bd69f7', 'stay-home': '1600210492486-724fe5c67fb0',
};
const credits = [];
const jobs = [
  ...Object.entries(commons).map(([name, [file, author, license]]) => async () => {
    const source = `https://commons.wikimedia.org/wiki/File:${file}`;
    const page = await fetch(source);
    if (!page.ok) throw new Error(`${name}: source ${page.status}`);
    const html = await page.text();
    const url = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1]?.replaceAll('&amp;', '&');
    if (!url) throw new Error(`${name}: no preview`);
    await download(name, url);
    credits.push({ name, source, author, license });
  }),
  ...Object.entries(photos).map(([name, id]) => async () => {
    const url = `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;
    await download(name, url);
    credits.push({ name, source: url, license: 'Unsplash License', note: 'Illustrative photography; not a verified photograph of a named business.' });
  }),
];
async function download(name, url) {
  try { await access(new URL(`${name}.jpg`, root)); return; } catch { /* download missing files */ }
  const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
  if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw new Error(`${name}: HTTP ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  await writeFile(new URL(`${name}.jpg`, root), bytes);
  console.log(`${name}: ${bytes.length} bytes`);
}
let failed = false;
for (let i = 0; i < jobs.length; i += 4) {
  for (const result of await Promise.allSettled(jobs.slice(i, i + 4).map(job => job()))) {
    if (result.status === 'rejected') { failed = true; console.error(String(result.reason)); }
  }
}
await writeFile(new URL('credits.json', root), JSON.stringify(credits.sort((a, b) => a.name.localeCompare(b.name)), null, 2));
if (failed) process.exitCode = 1;
