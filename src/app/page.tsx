import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import MatchCard from "@/components/MatchCard"
import Link from "next/link"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  const session = await getServerSession(authOptions)

  const rawMatches = await prisma.match.findMany({
    where: { date: { gte: new Date() } },
    orderBy: { date: "asc" },
    take: 6,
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
    <div>
      <section className="bg-gradient-to-br from-green-800 to-green-600 text-white py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-6xl mb-4">⚽</div>
          <h1 className="text-5xl font-extrabold mb-4 tracking-tight">
            Tim&apos;s Football
          </h1>
          <p className="text-xl text-green-100 mb-10 max-w-2xl mx-auto">
            Friendly 6-a-side football matches for all abilities. Book your spot,
            show up, and enjoy the beautiful game.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/matches"
              className="bg-white text-green-700 font-bold px-8 py-3 rounded-full hover:bg-green-50 transition-colors text-lg"
            >
              View All Matches
            </Link>
            {!session && (
              <Link
                href="/register"
                className="border-2 border-white text-white font-bold px-8 py-3 rounded-full hover:bg-white/10 transition-colors text-lg"
              >
                Create Account
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-14">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Upcoming Matches</h2>
          <Link
            href="/matches"
            className="text-green-600 font-semibold hover:text-green-700 text-sm"
          >
            View all →
          </Link>
        </div>

        {matches.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-4">🏟️</div>
            <p className="text-xl font-medium">No upcoming matches yet</p>
            <p className="mt-2 text-sm">Check back soon — new matches are added regularly!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-green-50 border-t border-green-100 py-14 px-4">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-4xl mb-3">📋</div>
            <h3 className="font-bold text-gray-800 mb-1">Browse Matches</h3>
            <p className="text-gray-600 text-sm">See all upcoming 6-a-side fixtures with date, location and price.</p>
          </div>
          <div>
            <div className="text-4xl mb-3">🔐</div>
            <h3 className="font-bold text-gray-800 mb-1">Create an Account</h3>
            <p className="text-gray-600 text-sm">Register for free to book your spot in any match.</p>
          </div>
          <div>
            <div className="text-4xl mb-3">⚽</div>
            <h3 className="font-bold text-gray-800 mb-1">Play Football</h3>
            <p className="text-gray-600 text-sm">Show up, play, and have fun. It&apos;s that simple.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
