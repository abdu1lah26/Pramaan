import pg from "pg";
import { scryptSync, randomBytes } from "node:crypto";

function hashPin(pin) {
  const salt = randomBytes(16);
  const hash = scryptSync(pin, salt, 32);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

const WEAVERS = [
  { id: "22222222-2222-2222-2222-222222222222", name: "Ramesh Yadav", group: "Varanasi Handloom Weavers Group", phone: "9000000001", pin: "4821" },
  { id: "33333333-3333-3333-3333-333333333333", name: "Shabnam Ansari", group: "Varanasi Handloom Weavers Group", phone: "9000000002", pin: "7364" },
  { id: "44444444-4444-4444-4444-444444444444", name: "Kailash Maurya", group: "Mirzapur Weavers Cooperative", phone: "9000000003", pin: "2950" },
];

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
for (const w of WEAVERS) {
  await client.query(
    `INSERT INTO artisans (id, name, group_name, phone, pin_hash)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (id) DO UPDATE SET name = $2, group_name = $3, phone = $4, pin_hash = $5,
       failed_attempts = 0, locked_until = NULL`,
    [w.id, w.name, w.group, w.phone, hashPin(w.pin)]
  );
  console.log(`seeded ${w.name}: phone ${w.phone}, PIN ${w.pin}`);
}
await client.end();