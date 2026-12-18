# Kuruçay'dan Yetişenler video arşivi

Kuruçay Beldesi'nin (Tavşanlı, Kütahya) video arşivi. Site GitHub Pages'te yayınlanır, videolar Google Drive'dan oynatılır.

Adres: https://kurucaydanyetisenler.github.io

## Yeni video ekleme

1. Videoyu Google Drive'a yükleyin.
2. Paylaş → Genel erişim → **Bağlantıya sahip olan herkes** (Görüntüleyen).
3. Paylaşım linkindeki ID'yi kopyalayın: `https://drive.google.com/file/d/` **ID** `/view`
4. `videolar.json` dosyasına bir satır ekleyin:

```json
{ "baslik": "Videonun adı", "tarih": "2026-12-19", "kategori": "Sohbet", "sure": "12:30", "drive": "DRIVE_ID" }
```

- `kategori`: Sohbet, Defin, Düğün ve sünnet, Mevlid ve ikram, Belde
- `drive` boş bırakılırsa video "kayıp" olarak gösterilir.

## Dosyalar

- `index.html`: sayfa
- `style.css`: tasarım
- `app.js`: listeyi `videolar.json`'dan okuyup defteri oluşturur
- `logo.jpg`: logo
