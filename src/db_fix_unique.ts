import { db } from './db';

async function main() {
  await db.query(`
    alter table if exists counterparties
    add constraint counterparties_peppol_id_key unique (peppol_id);
  `);
  console.log('✅ Unique constraint added on counterparties.peppol_id');
  await db.end();
}

main().catch((e) => {
  console.error('❌ Fix failed:', e);
  process.exit(1);
});
