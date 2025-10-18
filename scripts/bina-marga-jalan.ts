import axios from 'axios';
import FormData from 'form-data';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const BASE_URL = `${process.env.BASE_URL}/api/v1`;
const JSON_PATH = resolve('./document/jalan.json');
const IMAGE_PATH = resolve('./image/image.png');

function toNumberString(val: any): string {
  if (val === null || val === undefined) return '';
  return val.toString().replace(/\./g, '').replace(/,/g, '.');
}

function toISO8601(val: any): string {
  if (!val) return '';
  const s = String(val).trim();
  if (!s) return '';
  if (s.includes('T')) return s;
  return s.replace(' ', 'T');
}

function upper(val: any): string {
  return val == null ? '' : String(val).toUpperCase();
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

      if (
        key === 'latitude' ||
        key === 'longitude' ||
        key === 'segment_length' ||
        key === 'damaged_length' ||
        key === 'damaged_width' ||
        key === 'total_damaged_area' ||
        key === 'daily_traffic_volume'
      ) {
        value = toNumberString(value);
      }

      if (key === 'report_datetime') {
        value = toISO8601(value);
      }

      if (
        key === 'road_type' ||
        key === 'road_class' ||
        key === 'pavement_type' ||
        key === 'damage_level'
      ) {
        value = upper(value);
      }

      form.append(key, value);
    });

    form.append('photos', imageBuffer, { filename: 'image1.png', contentType: 'image/png' });
    form.append('photos', imageBuffer, { filename: 'image2.png', contentType: 'image/png' });

    try {
      await axios.post(`${BASE_URL}/bina-marga`, form, { headers: form.getHeaders() });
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
