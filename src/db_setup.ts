import { db } from './db';

async function main() {
  await db.query(`
    create table if not exists counterparties (
      id uuid default gen_random_uuid() primary key,
      peppol_id text not null,
      name text,
      routing_profile text,
      created_at timestamptz default now()
    );

    create table if not exists documents (
      id uuid default gen_random_uuid() primary key,
      direction text not null check (direction in ('out','in')),
      type text not null,               -- e.g. 'invoice'
      status text not null default 'received',
      sender_id uuid,
      receiver_id uuid,
      created_at timestamptz default now(),
      updated_at timestamptz default now(),
      foreign key (sender_id) references counterparties(id),
      foreign key (receiver_id) references counterparties(id)
    );

    create table if not exists document_events (
      id uuid default gen_random_uuid() primary key,
      document_id uuid not null,
      event_type text not null,         -- validated/mapped/sent/ack/err
      payload jsonb,
      created_at timestamptz default now(),
      foreign key (document_id) references documents(id)
    );

    create table if not exists files (
      id uuid default gen_random_uuid() primary key,
      document_id uuid not null,
      kind text not null,               -- original/mapped/ack
      storage_url text,
      checksum text,
      created_at timestamptz default now(),
      foreign key (document_id) references documents(id)
    );
  `);

  console.log('✅ Tables are ready');
  await db.end();
}

main().catch((e) => {
  console.error('❌ Setup failed:', e);
  process.exit(1);
});
