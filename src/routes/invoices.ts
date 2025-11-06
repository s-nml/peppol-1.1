// src/routes/invoices.ts
import { FastifyInstance } from 'fastify';
import {
  submitInvoice,
  validateInvoice,
  checkInvoiceStatus,
} from '../controllers/invoicesController';
import { SubmitBodySchema, StatusParamsSchema } from '../schemas/invoices';

export async function invoiceRoutes(app: FastifyInstance) {
  app.post(
    '/api/v1/invoices/submit',
    { schema: { body: SubmitBodySchema } },
    submitInvoice
  );

  app.post(
    '/api/v1/invoices/validate',
    { schema: { body: SubmitBodySchema } },
    validateInvoice
  );

  app.get(
    '/api/v1/invoices/status/:id',
    { schema: { params: StatusParamsSchema } },
    checkInvoiceStatus
  );
}
