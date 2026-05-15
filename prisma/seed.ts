import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 12)

  await prisma.user.upsert({
    where: { email: "admin@timfootball.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@timfootball.com",
      passwordHash,
      role: "ADMIN" as const,
    },
  })

  console.log("✅ Admin seeded:")
  console.log("   Email:    admin@timfootball.com")
  console.log("   Password: admin123")
  console.log("   ⚠️  Change the password after first login!")
}

main().catch(console.error).finally(() => prisma.$disconnect())
