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
  await testDB(); // ✅ DB testi

  // ✅ Güvenlik ve hız sınırı plugin’leri
  await app.register(helmet, { contentSecurityPolicy: false });
  await app.register(cors, { origin: true });
  await app.register(rateLimit, {
    max: 60,             // dakikada max 60 istek
    timeWindow: '1 minute',
  });

  // ✅ Ana rotalar
  await outboundRoutes(app);
  await invoiceRoutes(app);

  // ✅ Hata yakalayıcı
  await registerErrorHandler(app);

  // ✅ Sunucuyu dinlemeye al
  await app.listen({ port: 3000, host: '0.0.0.0' });
  console.log('API listening on http://localhost:3000');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
