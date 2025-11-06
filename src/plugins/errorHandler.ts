import { FastifyInstance, FastifyError } from 'fastify';

export interface ApiErrorShape {
  statusCode: number;     // HTTP status
  code: string;           // uygulama hata kodu
  message: string;        // okunabilir mesaj
  details?: unknown;      // validasyon/detay
}

export async function registerErrorHandler(app: FastifyInstance) {
  // 404 için özel handler (route bulunamadı)
  app.setNotFoundHandler((req, reply) => {
    const payload: ApiErrorShape = {
      statusCode: 404,
      code: 'A-404',
      message: `Route not found: ${req.method} ${req.url}`,
    };
    reply.status(404).send(payload);
  });

  // Genel hata yakalayıcı
  app.setErrorHandler((err: FastifyError, _req, reply) => {
    const status = (err.statusCode && Number(err.statusCode)) || 500;

    let code = 'A-000';
    if (status === 400) code = 'A-400';
    else if (status === 401) code = 'A-401';
    else if (status === 403) code = 'A-403';
    else if (status === 404) code = 'A-404';
    else if (status === 409) code = 'A-409';
    else if (status === 422) code = 'A-422';
    else if (status >= 500) code = 'A-500';

    const payload: ApiErrorShape = {
      statusCode: status,
      code,
      message: err.message || 'Internal Server Error',
      details: (err as any).validation || (err as any).details,
    };

    reply.status(status).send(payload);
  });
}
