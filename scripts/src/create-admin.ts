import { db, usersTable } from "../../lib/db/src/index";
import { createHmac } from "crypto";

// Use the same hashing logic as in api-server/src/lib/auth.ts
const JWT_SECRET = process.env.JWT_SECRET || "astral_secret_2024";

function hashPassword(password: string): string {
  return createHmac("sha256", JWT_SECRET).update(password).digest("hex");
}

async function createAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@astral.test";
  const adminPassword = process.env.ADMIN_PASSWORD || "password123";
  const adminName = "Samuel Campion";

  console.log(`Creating admin account: ${adminEmail}`);

  try {
    const [admin] = await db.insert(usersTable).values({
      name: adminName,
      email: adminEmail,
      passwordHash: hashPassword(adminPassword),
      role: "admin",
      isActive: true,
    }).returning();

    console.log("Admin account created successfully!");
    console.log(`ID: ${admin.id}`);
    console.log(`Email: ${admin.email}`);
    console.log("Please make sure to change your password after first login.");
  } catch (err: any) {
    if (err.code === '23505') { // Unique violation
      console.error("Error: A user with this email already exists.");
    } else {
      console.error("Error creating admin account:", err);
    }
  } finally {
    process.exit(0);
  }
}

createAdmin().catch(err => {
  console.error(err);
  process.exit(1);
});
