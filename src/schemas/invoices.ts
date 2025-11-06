// src/schemas/invoices.ts
import { Type } from '@sinclair/typebox';

// PEPPOL ID: 4 rakam + ":" + serbest ID (harf/rakam . _ -)
export const PeppolId = Type.String({ pattern: '^[0-9]{4}:[A-Za-z0-9._-]+$' });

export const SubmitBodySchema = Type.Object({
  invoiceNumber: Type.String({ minLength: 1 }),
  seller: Type.Object({
    name: Type.String({ minLength: 1 }),
    peppolId: PeppolId,
  }),
  buyer: Type.Object({
    name: Type.String({ minLength: 1 }),
    peppolId: PeppolId,
  }),
  total: Type.Number({ exclusiveMinimum: 0 }),
});

export const StatusParamsSchema = Type.Object({
  id: Type.String({ minLength: 10 }),
});
