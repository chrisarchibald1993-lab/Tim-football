import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import CancelBookingButton from "@/components/CancelBookingButton"
import Link from "next/link"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/login")

  const bookings = await prisma.booking.findMany({
    where: { userId: session.user.id },
    include: { match: true },
    orderBy: { match: { date: "asc" } },
  })

  const now = new Date()
  const upcoming = bookings.filter((b) => b.match.date >= now)
  const past = bookings.filter((b) => b.match.date < now)

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold text-gray-800 mb-1">My Bookings</h1>
      <p className="text-gray-500 mb-8">Hello, {session.user.name} 👋</p>

      <section className="mb-10">
        <h2 className="text-xl font-bold text-gray-700 mb-4">
          Upcoming ({upcoming.length})
        </h2>

        {upcoming.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-8 text-center text-gray-400">
            <p className="text-lg">No upcoming bookings</p>
            <Link
              href="/matches"
              className="inline-block mt-4 bg-green-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors text-sm"
            >
              Browse Matches
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.map((booking) => {
              const date = new Date(booking.match.date)
              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-bold text-gray-800">{booking.match.title}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      📅{" "}
                      {date.toLocaleDateString("en-GB", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}{" "}
                      at{" "}
                      {date.toLocaleTimeString("en-GB", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    <p className="text-sm text-gray-500">📍 {booking.match.location}</p>
                    <p className="text-sm text-gray-500">
                      💷 £{booking.match.price.toFixed(2)} per player
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    <span className="inline-block bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full mb-2">
                      Booked ✓
                    </span>
                    <div>
                      <CancelBookingButton bookingId={booking.id} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-gray-700 mb-4">Past Matches ({past.length})</h2>
          <div className="space-y-3">
            {past.map((booking) => {
              const date = new Date(booking.match.date)
              return (
                <div
                  key={booking.id}
                  className="bg-gray-50 rounded-xl border border-gray-100 p-5 opacity-70"
                >
                  <p className="font-semibold text-gray-700">{booking.match.title}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {date.toLocaleDateString("en-GB", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}{" "}
                    · {booking.match.location}
                  </p>
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
