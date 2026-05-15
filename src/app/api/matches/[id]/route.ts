import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const match = await prisma.match.findUnique({
    where: { id: params.id },
    include: { _count: { select: { bookings: true } } },
  })
  if (!match) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(match)
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { title, date, location, price, totalSpots } = await req.json()

  const match = await prisma.match.update({
    where: { id: params.id },
    data: {
      title,
      date: new Date(date),
      location,
      price: parseFloat(price),
      totalSpots: parseInt(totalSpots),
    },
  })

  return NextResponse.json(match)
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await prisma.match.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
