
import { PrismaClient as SQLiteClient } from "./generated/sqlite-client";
import { PrismaClient as PostgresClient } from "@prisma/client";

const source = new SQLiteClient();
const target = new PostgresClient();

async function main() {
  console.log("🔍 Reading old SQLite database...");

  // Read data from the old SQLite database
  const users = await source.user.findMany();
  const reports = await source.report.findMany();

  console.log(`👥 Users found: ${users.length}`);
  console.log(`📊 Reports found: ${reports.length}`);

  // Check if Neon already contains data
  const existingUsers = await target.user.count();
  const existingReports = await target.report.count();

  if (existingUsers > 0 || existingReports > 0) {
    throw new Error(
      "❌ Neon database is not empty. Migration stopped to protect existing data."
    );
  }

  console.log("🚀 Starting migration...");

  // Transfer everything inside a transaction
  await target.$transaction(async (tx) => {
    // Transfer users first
    if (users.length > 0) {
      await tx.user.createMany({
        data: users,
      });
    }

    // Transfer reports after users
    if (reports.length > 0) {
      await tx.report.createMany({
        data: reports,
      });
    }
  });

  // Verify transferred data
  const migratedUsers = await target.user.count();
  const migratedReports = await target.report.count();

  console.log("================================");
  console.log("✅ Migration completed successfully!");
  console.log(`👥 Users migrated: ${migratedUsers}`);
  console.log(`📊 Reports migrated: ${migratedReports}`);
  console.log("================================");

  if (
    migratedUsers !== users.length ||
    migratedReports !== reports.length
  ) {
    throw new Error("⚠️ Migration count mismatch!");
  }
}

main()
  .catch((error) => {
    console.error("❌ Migration failed:");
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await source.$disconnect();
    await target.$disconnect();
  });
