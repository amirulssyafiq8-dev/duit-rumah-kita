# Duit Rumah Kita

App kewangan keluarga untuk suami dan isteri: komitmen bulanan, bil belum dibayar, belanja harian, belanja pantas, baki ASB/PTPTN dan tabung simpanan.

Kod ini awam. Data tidak disimpan dalam repo: ia disimpan dalam Google Sheet peribadi anda, dan hanya boleh dibaca atau ditulis dengan kunci app.

## Pasang (sekali sahaja)

1. Buat Google Sheet baharu, contohnya "Duit Rumah Kita – Data". Jangan kongsi Sheet ini secara awam.
2. Dalam Sheet: **Extensions > Apps Script**. Padam kod sedia ada, tampal isi `backend/Code.gs`, kemudian Save.
3. Pilih fungsi `setup` dan tekan **Run**. Beri kebenaran bila diminta.
4. Buka **Execution log** dan salin **Kunci app**. Simpan di tempat selamat, contohnya password manager.
5. **Deploy > New deployment > Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Salin URL Web app dan masukkan ke dalam `config.js`:
   ```js
   window.DRK_API = 'https://script.google.com/macros/s/.../exec';
   ```
7. Buka app di GitHub Pages dan masukkan kunci app sekali pada setiap telefon, termasuk telefon isteri.

## Nota

- Untuk tukar kunci, jalankan `setup()` semula. Kunci lama terus tidak sah, dan setiap telefon perlu memasukkan kunci baharu.
- Jika kod `Code.gs` diubah, buat **Deploy > Manage deployments > Edit > New version** supaya URL yang sama guna kod baharu.
- App memuat semula data setiap minit dan setiap kali dibuka semula, jadi rekod suami dan isteri selari.
