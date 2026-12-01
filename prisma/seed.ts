import "dotenv/config";

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";


const prisma = new PrismaClient();

const users = [
  { name: "علي عبدالله", email: "0564716461", password: "Aa123456@", role: "courier" },
  { name: "محمد سعد", email: "0558948944", password: "Mm123456@", role: "courier" },
  { name: "صديق عبدالله", email: "0530940035", password: "Ss123456@", role: "courier" },
  { name: "اسلام صبحي", email: "0548190698", password: "Ee123456@", role: "courier" },
  { name: "حسن فؤاد", email: "0539967516", password: "Hh123456@", role: "courier" },
  { name: "تركي الفتيني", email: "0558350876", password: "Tt123456@", role: "courier" },
  { name: "ابراهيم الفتيني", email: "0531568406", password: "Ii123456@", role: "courier" },
  { name: "محمد عبدالرحمن", email: "0536962591", password: "Mm123456@", role: "courier" },
  { name: "محمود نصر", email: "0571808456", password: "Mm123456@", role: "courier" },
  { name: "عبدالله السر", email: "0559119341", password: "Aa123456@", role: "courier" },
  { name: "هاني عبد الرحمن", email: "0549768019", password: "Hh123456@", role: "courier" },
  { name: "محمد البنا", email: "0592673861", password: "Mo7amed@123", role: "admin" },
];

async function main() {
  for (const user of users) {
    const existing = await prisma.user.findUnique({
      where: { email: user.email },
    });

    if (existing) {
      await prisma.user.update({
        where: { email: user.email },
        data: {
          name: user.name,
          role: user.role,
        },
      });
    } else {
      const passwordHash = await bcrypt.hash(user.password, 12);

      await prisma.user.create({
        data: {
          name: user.name,
          email: user.email,
          passwordHash,
          role: user.role,
        },
      });
    }
  }

  console.log(`Successfully processed ${users.length} users.`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
