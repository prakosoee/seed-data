import axios from 'axios';
import FormData from 'form-data';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const BASE_URL = `${process.env.BASE_URL}/api/v1`;
const JSON_PATH = resolve('./document/tatabangunan.json');
const IMAGE_PATH = resolve('./image/image.png');

function toNumberString(val: any): string {
  if (val === null || val === undefined) return '';
  return val.toString().replace(/\./g, '').replace(/,/g, '.');
}

function toInt(val: any): number {
  if (val === null || val === undefined) return 0;
  const s = String(val).trim().toLowerCase();
  if (s === 'lainnya') return 0;
  const parsed = parseInt(s.replace(/\D+/g, ''), 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

async function main() {
  const records = JSON.parse(readFileSync(JSON_PATH, 'utf8'));
  const imageBuffer = readFileSync(IMAGE_PATH);

  let success = 0;
  let failed = 0;

  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    const form = new FormData();

    Object.keys(record).forEach((key) => {
      let value: any = record[key];

      if (key === 'latitude' || key === 'longitude' || key === 'floor_area') {
        value = toNumberString(value);
      }

      if (key === 'floor_count') {
        value = toInt(value);
      }

      if (key === 'last_year_construction') {
        value = toInt(value);
      }

      form.append(key, value);
    });

    form.append('photos', imageBuffer, { filename: 'image1.png', contentType: 'image/png' });
    form.append('photos', imageBuffer, { filename: 'image2.png', contentType: 'image/png' });

    try {
      await axios.post(`${BASE_URL}/reports`, form, { headers: form.getHeaders() });
      success++;
      console.log(`OK [${i + 1}/${records.length}]`);
    } catch (e: any) {
      failed++;
      console.error(`FAIL [${i + 1}/${records.length}]`, e?.response?.data || e?.message);
    }
  }

  console.log(`Done. Success: ${success}, Failed: ${failed}`);
}

main().catch((e) => {
  console.error('Fatal error:', e);
  process.exit(1);
});
