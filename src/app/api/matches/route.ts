import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const matches = await prisma.match.findMany({
    where: { date: { gte: new Date() } },
    orderBy: { date: "asc" },
    include: { _count: { select: { bookings: true } } },
  })
  return NextResponse.json(matches)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { title, date, location, price, totalSpots } = await req.json()

  if (!title || !date || !location || price == null) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }

  const match = await prisma.match.create({
    data: {
      title,
      date: new Date(date),
      location,
      price: parseFloat(price),
      totalSpots: totalSpots ? parseInt(totalSpots) : 12,
    },
  })

  return NextResponse.json(match, { status: 201 })
}
