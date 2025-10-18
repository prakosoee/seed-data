import axios from 'axios';
import FormData from 'form-data';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const BASE_URL = `${process.env.BASE_URL}/api/v1`;
const JSON_PATH = resolve('./document/tataruang.json');
const IMAGE_PATH = resolve('./image/image.png');

function toNumberString(val: any): string {
  if (val === null || val === undefined) return '';
  return val.toString().replace(/\./g, '').replace(/,/g, '.');
}

function toISO8601(val: any): string {
  if (!val) return '';
  const s = String(val).trim();
  if (!s) return '';
  // Expecting 'yyyy-MM-dd HH:mm:ss' -> 'yyyy-MM-ddTHH:mm:ss'
  if (s.includes('T')) return s; // already ISO-like
  return s.replace(' ', 'T');
}

async function main() {
  const json = JSON.parse(readFileSync(JSON_PATH, 'utf8'));
  const imageBuffer = readFileSync(IMAGE_PATH);

  let success = 0;
  let failed = 0;

  for (let i = 0; i < json.length; i++) {
    const record = json[i];
    const form = new FormData();

    Object.keys(record).forEach((key) => {
      let value: any = record[key];

      if (key === 'latitude' || key === 'longitude') {
        value = toNumberString(value);
      }

      if (key === 'report_datetime') {
        value = toISO8601(value);
      }

      form.append(key, value);
    });

    // Always attach two photos (duplicate dummy image)
    form.append('photos', imageBuffer, { filename: 'image1.png', contentType: 'image/png' });
    form.append('photos', imageBuffer, { filename: 'image2.png', contentType: 'image/png' });

    try {
      await axios.post(`${BASE_URL}/spatial-planning`, form, { headers: form.getHeaders() });
      success++;
      console.log(`OK [${i + 1}/${json.length}]`);
    } catch (e: any) {
      failed++;
      console.error(`FAIL [${i + 1}/${json.length}]`, e?.response?.data || e?.message);
    }
  }

  console.log(`Done. Success: ${success}, Failed: ${failed}`);
}

main().catch((e) => {
  console.error('Fatal error:', e);
  process.exit(1);
});
