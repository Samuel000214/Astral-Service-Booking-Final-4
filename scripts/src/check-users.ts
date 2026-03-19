import { db, usersTable } from "@workspace/db";

async function main() {
  const users = await db.select().from(usersTable);
  console.log(`Total users: ${users.length}`);
  users.forEach((u: any) => {
    console.log(`- ${u.email} (${u.role})`);
  });
  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
