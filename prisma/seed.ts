import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminLogin = process.env.ADMIN_LOGIN || "admin";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

  const hash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { login: adminLogin },
    update: {},
    create: {
      login: adminLogin,
      password: hash,
      lastName: "Администратор",
      firstName: "Системы",
      middleName: null,
      position: "Системный администратор",
      phone: null,
      role: "ADMIN",
    },
  });

  console.log(`Admin user created: ${admin.login} (id: ${admin.id})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
