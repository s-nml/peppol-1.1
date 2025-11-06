import { FastifyInstance } from 'fastify';

export type SubmitBody = {
  invoiceNumber: string;
  seller: { name: string; peppolId: string };
  buyer: { name: string; peppolId: string };
  total: number;
};

// JSON → “UBL” (mock)
export function mapToUBL(json: SubmitBody): string {
  return `
<Invoice>
  <ID>${json.invoiceNumber}</ID>
  <AccountingSupplierParty>
    <PartyName>${json.seller.name}</PartyName>
    <EndpointID>${json.seller.peppolId}</EndpointID>
  </AccountingSupplierParty>
  <AccountingCustomerParty>
    <PartyName>${json.buyer.name}</PartyName>
    <EndpointID>${json.buyer.peppolId}</EndpointID>
  </AccountingCustomerParty>
  <LegalMonetaryTotal>${json.total.toFixed(2)}</LegalMonetaryTotal>
</Invoice>`.trim();
}

// Basit UBL kontrolü (ileride XSD/Schematron gelecek)
export function validateUBL(xml: string): boolean {
  return xml.includes('<Invoice>') && xml.includes('<ID>') && xml.includes('</Invoice>');
}

// Dış konektöre gönderim mock’u
export async function sendToConnector(xml: string): Promise<'accepted' | 'failed'> {
  console.log('📤 Sent to mock connector (length):', xml.length);
  return 'accepted';
}

// Outbound’a ait rotaları burada toplayacağız (şimdilik submit yok!)
export async function outboundRoutes(app: FastifyInstance) {
  // Çakışmayı önlemek için /api/v1/invoices/submit burada TANIMLI DEĞİL.
  // İstersen basit bir health/ping route bırakabiliriz:
  app.get('/api/v1/outbound/health', async () => ({ ok: true }));
}
