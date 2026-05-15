import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import MatchCard from "@/components/MatchCard"

export const dynamic = "force-dynamic"

export default async function MatchesPage() {
  const session = await getServerSession(authOptions)

  const rawMatches = await prisma.match.findMany({
    where: { date: { gte: new Date() } },
    orderBy: { date: "asc" },
    include: { _count: { select: { bookings: true } } },
  })

  let userBookings: Record<string, string> = {}
  if (session?.user?.id) {
    const bookings = await prisma.booking.findMany({
      where: {
        userId: session.user.id,
        matchId: { in: rawMatches.map((m) => m.id) },
      },
      select: { id: true, matchId: true },
    })
    bookings.forEach((b) => {
      userBookings[b.matchId] = b.id
    })
  }

  const matches = rawMatches.map((m) => ({
    ...m,
    date: m.date.toISOString(),
    userBookingId: userBookings[m.id] ?? null,
  }))

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-4xl font-extrabold text-gray-800 mb-2">Upcoming Matches</h1>
      <p className="text-gray-500 mb-8">All available 6-a-side matches — book your spot below.</p>

      {matches.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-4">🏟️</div>
          <p className="text-xl font-medium">No upcoming matches scheduled</p>
          <p className="mt-2 text-sm">Check back soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      )}
    </div>
  )
}
