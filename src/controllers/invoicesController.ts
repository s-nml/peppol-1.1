// src/controllers/invoicesController.ts
import { FastifyRequest, FastifyReply } from 'fastify';
import { v4 as uuidv4 } from 'uuid';

type SubmitBody = {
  invoiceNumber: string;
  seller: { name: string; peppolId: string };
  buyer: { name: string; peppolId: string };
  total: number;
};

type StatusParams = { id: string };

type StatusRecord = { status: 'accepted' | 'pending' | 'rejected'; timestamp: string };
const statusStore = new Map<string, StatusRecord>();

function isPeppolId(str?: string): boolean {
  return !!str && /^[0-9]{4}:[A-Za-z0-9._-]+$/.test(str);
}

function validateInvoicePayload(payload: SubmitBody | undefined): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!payload) return { valid: false, errors: ['Empty body'] };

  const { invoiceNumber, seller, buyer, total } = payload;

  if (!invoiceNumber || typeof invoiceNumber !== 'string') {
    errors.push('Missing or invalid invoiceNumber');
  }

  if (!seller || typeof seller !== 'object') {
    errors.push('Missing seller');
  } else {
    if (!seller.name) errors.push('Missing seller.name');
    if (!seller.peppolId || !isPeppolId(seller.peppolId)) {
      errors.push('Invalid seller.peppolId (expected NNNN:ID)');
    }
  }

  if (!buyer || typeof buyer !== 'object') {
    errors.push('Missing buyer');
  } else {
    if (!buyer.name) errors.push('Missing buyer.name');
    if (!buyer.peppolId || !isPeppolId(buyer.peppolId)) {
      errors.push('Invalid buyer.peppolId (expected NNNN:ID)');
    }
  }

  const amount = Number(total);
  if (!Number.isFinite(amount) || amount <= 0) {
    errors.push('Invalid total (must be > 0 number)');
  }

  return { valid: errors.length === 0, errors };
}

export async function validateInvoice(
  req: FastifyRequest<{ Body: SubmitBody }>,
  reply: FastifyReply
) {
  const { valid, errors } = validateInvoicePayload(req.body);
  return reply.status(valid ? 200 : 422).send({ valid, errors });
}

export async function submitInvoice(
  req: FastifyRequest<{ Body: SubmitBody }>,
  reply: FastifyReply
) {
  const { valid, errors } = validateInvoicePayload(req.body);
  if (!valid) return reply.status(422).send({ valid: false, errors });

  const id = uuidv4();
  const record: StatusRecord = { status: 'accepted', timestamp: new Date().toISOString() };
  statusStore.set(id, record);

  return reply.send({ id, status: record.status });
}

export async function checkInvoiceStatus(
  req: FastifyRequest<{ Params: StatusParams }>,
  reply: FastifyReply
) {
  const { id } = req.params;
  const record = statusStore.get(id);
  if (!record) {
    // önceki davranışı koruyorum ({"error":"Invoice not found"})
    return reply.status(404).send({ error: 'Invoice not found' });
  }
  return reply.send({ id, ...record });
}
