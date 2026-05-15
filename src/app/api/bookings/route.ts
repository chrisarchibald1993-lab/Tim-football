import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { Prisma } from "@prisma/client"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Login required" }, { status: 401 })
  }

  const { matchId } = await req.json()
  if (!matchId) {
    return NextResponse.json({ error: "Match ID required" }, { status: 400 })
  }

  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: { _count: { select: { bookings: true } } },
  })

  if (!match) {
    return NextResponse.json({ error: "Match not found" }, { status: 404 })
  }

  if (match._count.bookings >= match.totalSpots) {
    return NextResponse.json({ error: "Match is full" }, { status: 409 })
  }

  try {
    const booking = await prisma.booking.create({
      data: { userId: session.user.id, matchId },
    })
    return NextResponse.json(booking, { status: 201 })
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2002"
    ) {
      return NextResponse.json({ error: "Already booked" }, { status: 409 })
    }
    throw e
  }
}
