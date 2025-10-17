import axios from "axios";
import { readFileSync } from "fs";
import FormData from "form-data";
import { resolve } from "path";

// Fungsi delay
function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Fungsi untuk mengirim data dengan multipart/form-data
async function uploadAgricultureData() {
  try {
    // Baca data dari JSON
    // food
    // const jsonPath = resolve("./document/food_fix.json");

    // horti
    // const jsonPath = resolve("./document/horti_fix.json");

    // plantation
    const jsonPath = resolve("./document/plantation_fix.json");

    const jsonContent = readFileSync(jsonPath, "utf-8");
    const records = JSON.parse(jsonContent);

    // Baca file foto
    const imagePath = resolve("./image/image.png");
    const imageBuffer = readFileSync(imagePath);

    let successCount = 0;
    let failCount = 0;

    // Loop untuk setiap record di JSON
    for (let i = 0; i < records.length; i++) {
      try {
        const record = records[i];
        const formData = new FormData();

        // Tambahkan semua field dari JSON ke form data
        Object.keys(record).forEach((key) => {
          let value = record[key];

          // Fix format latitude dan longitude
          if (key === "latitude" || key === "longitude") {
            // Hapus semua titik dan ganti koma dengan titik untuk format desimal yang benar
            value = value.toString().replace(/\./g, "").replace(/,/g, ".");
          }

          formData.append(key, value);
        });

        // Tambahkan foto ke form data
        formData.append("photos", imageBuffer, {
          filename: "image.png",
          contentType: "image/png",
        });

        // Kirim data menggunakan axios
        const response = await axios.post(
          "http://localhost/api/v1/agriculture",
          formData,
          {
            headers: {
              ...formData.getHeaders(),
            },
          }
        );

        successCount++;
        console.log(`✓ Data ${i + 1}/${records.length} berhasil diupload`);

        // Delay 1 detik sebelum request berikutnya
        if (i < records.length - 1) {
          await delay(1000);
        }
      } catch (error) {
        failCount++;
        if (axios.isAxiosError(error)) {
          console.error(`✗ Data ${i + 1}/${records.length} gagal:`, error.response?.data || error.message);
        } else {
          console.error(`✗ Data ${i + 1}/${records.length} gagal:`, error);
        }

        // Delay 1 detik juga jika error
        if (i < records.length - 1) {
          await delay(1000);
        }
      }
    }

    console.log(`\n=== Upload Selesai ===`);
    console.log(`Berhasil: ${successCount}`);
    console.log(`Gagal: ${failCount}`);
    console.log(`Total: ${records.length}`);
  } catch (error) {
    console.error("Error:", error);
  }
}

// Jalankan fungsi
uploadAgricultureData();
