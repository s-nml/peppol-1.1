# 🧩 Sohbet 1 – Outbound Happy-Path (Tamamlanan Aşamalar)

## 1. Ortam Kurulumu
- GitHub repo oluşturuldu: `peppol-1.1`
- GitHub Codespaces ortamı açıldı ve Node 20 tabanlı **Dev Container** yapılandırıldı
  - İmaj: `mcr.microsoft.com/devcontainers/javascript-node:20`
  - Port 3000 yönlendirildi, `npm install` sonrası otomatik yapı kuruldu
- Ortam başarıyla rebuild edildi ve hatasız açıldı ✅

---

## 2. Proje Başlangıcı (Sprint 0)
- Node + TypeScript projesi başlatıldı  
  - `npm init -y`, `fastify`, `typescript`, `tsx`, `@types/node` yüklendi
- `tsconfig.json` sadeleştirilerek backend’e uygun hale getirildi
- İlk API (`src/index.ts`) Fastify ile kuruldu  
  - `/health` endpoint’i `{ ok: true }` döndürdü
- API test edildi → Çalışır durumda ✅

---

## 3. Veritabanı (PostgreSQL / Neon)
- **Neon.tech** üzerinde ücretsiz PostgreSQL veritabanı açıldı  
- `.env` dosyasına `DATABASE_URL` eklendi  
- `src/db.ts` oluşturuldu → `pg` + `dotenv` ile bağlantı sağlandı  
- `testDB()` fonksiyonu çalıştı ve “✅ DB Connected” çıktısı alındı  

---

## 4. Tablo Yapısı
- `src/db_setup.ts` dosyasıyla tablolar oluşturuldu:
  - `counterparties`
  - `documents`
  - `document_events`
  - `files`
- Script çalıştırıldı → “✅ Tables are ready” sonucu alındı  

---

## 5. Outbound Akışı (Sprint 1)
- `src/outbound.ts` eklendi:
  - JSON fatura alıyor (`/api/v1/invoices/submit`)
  - Mock dönüşüm: JSON → UBL (XML)
  - Basit validasyon (mock)
  - Satıcı / alıcı kayıtlarını `counterparties` tablosuna yazıyor
  - `documents`, `document_events`, `files` tablolarına ilgili kayıtları ekliyor
  - Mock “connector” çağrısı yapılıyor, durum **accepted** olarak dönüyor
- `src/index.ts` güncellendi → outbound route’ları yüklüyor
- API test komutu (`curl …/submit`) başarıyla çalıştı:
  ```json
  {"id":"<uuid>","status":"accepted"}
