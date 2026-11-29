import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {

  // Users created successfully! 
  const users = [
    {
      name: "علي عبدالله",
      email: "0564716461",
      password: "Aa123456@",
      role: "courier",
    },
    {
      name: "محمد سعد",
      email: "0558948944",
      password: "Mm123456@",
      role: "courier",
    },
    {
      name: "صديق عبدالله",
      email: "0530940035",
      password: "Ss123456@",
      role: "courier",
    },
    {
      name: "اسلام صبحي",
      email: "0548190698",
      password: "Ee123456@",
      role: "courier",
    },
    {
      name: "حسن فؤاد",
      email: "0539967516",
      password: "Hh123456@",
      role: "courier",
    },
    {
      name: "تركي الفتيني",
      email: "0558350876",
      password: "Tt123456@",
      role: "courier",
    },
    {
      name: "ابراهيم الفتيني",
      email: "0531568406",
      password: "Ii123456@",
      role: "courier",
    },
    {
      name: "محمد عبدالرحمن",
      email: "0536962591",
      password: "Mm123456@",
      role: "courier",
    },
    {
      name: "محمود نصر",
      email: "0571808456",
      password: "Mm123456@",
      role: "courier",
    },
    {
      name: "عبدالله السر",
      email: "0559119341",
      password: "Aa123456@",
      role: "courier",
    },
    {
      name: "هاني عبد الرحمن",
      email: "0549768019",
      password: "Hh123456@",
      role: "courier",
    },
    {
      name: "محمد البنا",
      email: "0592673861",
      password: "Mo7amed@123",
      role: "admin",
    },
  ];

  // User creation
  for (const user of users) {
    const passwordHash = await bcrypt.hash(user.password, 12);
  
    await prisma.user.upsert({
      where: {
        email: user.email,
      },
      update: {
        name: user.name,
        passwordHash,
        role: user.role,
      },
      create: {
        name: user.name,
        email: user.email,
        passwordHash,
        role: user.role,
      },
    });
  }

  // console.log("Users created successfully!");
}

main()
  .catch((error) => {
    // console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
