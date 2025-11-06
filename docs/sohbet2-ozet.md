tamam reis 💪
işte **`docs/sohbet2-ozet.md`** dosyasının *tam içeriği*, kopyalayıp direkt kendi dosyana yapıştırabilirsin:

---

# 📘 Sohbet 2 – “Invoice Validation & Status API” Tam Döküm

## 🎯 Amaç

PEPPOL 1.1 projesinde “fatura gönderimi” (submit) zaten çalışıyordu.
Sohbet 2’nin hedefi, bu yapıya **doğrulama (validate)** ve **durum sorgulama (status)** katmanlarını ekleyip,
sistemi güvenlik + hata yönetimi açısından sağlamlaştırmaktı.

---

## ⚙️ 1. Yeni endpoint’ler

Yeni 2 endpoint eklendi:

| Endpoint                      | HTTP | Açıklama                                 |
| ----------------------------- | ---- | ---------------------------------------- |
| `/api/v1/invoices/validate`   | POST | Gönderilmeden önce JSON fatura doğrulama |
| `/api/v1/invoices/status/:id` | GET  | Gönderilen faturanın sistemdeki durumu   |

---

## 🧩 2. Dosya yapısı

```
src/
 ├── controllers/
 │    └── invoicesController.ts
 ├── routes/
 │    └── invoices.ts
 ├── schemas/
 │    └── invoices.ts
 ├── plugins/
 │    └── errorHandler.ts
 ├── outbound.ts
 ├── index.ts
 ├── db.ts
```

---

## 🧠 3. invoice controller

* Görev: submit, validate, status endpointlerinin backend mantığı.
* In-memory `Map` ile fatura durumlarını geçici olarak saklıyor.
* PEPPOL ID regex ve numeric total doğrulama içeriyor.

Temel fonksiyonlar:

```ts
validateInvoice(req, reply)
submitInvoice(req, reply)
checkInvoiceStatus(req, reply)
```

---

## 🧾 4. routes/invoices.ts

* Controller fonksiyonlarını Fastify’a bağladı.
* Fastify schema’larıyla request tiplerini tanımladı:

  ```ts
  import { SubmitBodySchema, StatusParamsSchema } from '../schemas/invoices';
  ```
* Üç rota:

  * POST `/submit`
  * POST `/validate`
  * GET `/status/:id`

---

## 📜 5. schemas/invoices.ts

* @sinclair/typebox kullanıldı.
* JSON şema kuralları tanımlandı:

  ```ts
  export const PeppolId = Type.String({ pattern: '^[0-9]{4}:[A-Za-z0-9._-]+$' });
  export const SubmitBodySchema = Type.Object({ ... });
  export const StatusParamsSchema = Type.Object({ id: Type.String({ minLength: 10 }) });
  ```
* Fastify bu sayede otomatik 400/422 döndürmeye başladı.

---

## 🧱 6. plugins/errorHandler.ts

* Global hata yakalayıcı (Fastify Error Handler) eklendi.
* Tüm hatalar standart formda dönüyor:

  ```json
  {
    "statusCode": 422,
    "code": "A-422",
    "message": "Unprocessable Entity",
    "details": [...]
  }
  ```
* Ayrıca özel 404 handler tanımlandı.

---

## 🧰 7. outbound.ts

* Artık `submit` rotasını içermiyor (çakışma kaldırıldı).
* Yalnızca:

  ```ts
  app.get('/api/v1/outbound/health', ...)
  ```

  içeriyor.
* Mock fonksiyonlar (`mapToUBL`, `validateUBL`, `sendToConnector`) taşındı ama henüz kullanılmadı (sohbet 3’te queue’ye bağlanacak).

---

## 🧾 8. index.ts (ana sunucu)

Tam düzenlenmiş hali:

```ts
import Fastify from 'fastify';
import { testDB } from './db';
import { outboundRoutes } from './outbound';
import { invoiceRoutes } from './routes/invoices';
import { registerErrorHandler } from './plugins/errorHandler';
import rateLimit from '@fastify/rate-limit';
import helmet from '@fastify/helmet';
import cors from '@fastify/cors';

const app = Fastify({ logger: true });

app.get('/health', async () => ({ ok: true, time: new Date().toISOString() }));

async function main() {
  await testDB();

  await app.register(helmet, { contentSecurityPolicy: false });
  await app.register(cors, { origin: true });
  await app.register(rateLimit, { max: 60, timeWindow: '1 minute' });

  await outboundRoutes(app);
  await invoiceRoutes(app);

  await registerErrorHandler(app);

  await app.listen({ port: 3000, host: '0.0.0.0' });
  console.log('API listening on http://localhost:3000');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
```

---

## 🔒 9. Güvenlik & Stabilite

* @fastify/helmet → HTTP güvenlik başlıkları
* @fastify/cors → CORS açık
* @fastify/rate-limit → dakika başı 60 istek limiti
* Global JSON hata formatı
* Schema bazlı otomatik 400/422
* Rate-limit header’ları aktif (`x-ratelimit-*`)

---

## 🧪 10. Testler (manuel curl)

| Test            | Komut         | Beklenen                                             |
| --------------- | ------------- | ---------------------------------------------------- |
| Health          | `/health`     | `{"ok":true}`                                        |
| Valid invoice   | `/validate`   | `200 {"valid":true}`                                 |
| Invalid invoice | `/validate`   | `400 {"statusCode":400,"code":"A-400",...}`          |
| Submit          | `/submit`     | `200 {"id":"...","status":"accepted"}`               |
| Status          | `/status/:id` | `{"id":"...","status":"accepted","timestamp":"..."}` |

---

## 🧾 11. package.json script’leri

```json
"scripts": {
  "dev": "tsx watch src/index.ts",
  "start": "node --enable-source-maps dist/index.js",
  "build": "tsc -p tsconfig.json"
}
```

---

## 🚀 Sonuç

Sohbet 2 tamamlandığında:

* Tüm invoice akışı (validate → submit → status) uçtan uca çalışıyor.
* Hatalar kontrollü, global handler altında.
* Güvenlik + hız limitleri aktif.
* Kod tabanı tamamen TypeScript + Fastify standardında.

---

