import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import DeleteMatchButton from "@/components/DeleteMatchButton"

export const dynamic = "force-dynamic"

export default async function AdminPage() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "ADMIN") redirect("/admin/login")

  const matches = await prisma.match.findMany({
    orderBy: { date: "asc" },
    include: { _count: { select: { bookings: true } } },
  })

  const now = new Date()

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">Admin Panel</h1>
          <p className="text-gray-500 mt-1">Manage all football matches</p>
        </div>
        <Link
          href="/admin/matches/new"
          className="bg-green-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-green-700 transition-colors"
        >
          + New Match
        </Link>
      </div>

      {matches.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center text-gray-400">
          <div className="text-5xl mb-4">🏟️</div>
          <p className="text-xl font-medium">No matches yet</p>
          <Link
            href="/admin/matches/new"
            className="inline-block mt-4 bg-green-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors text-sm"
          >
            Create your first match
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {matches.map((match) => {
            const date = new Date(match.date)
            const isPast = date < now
            const spotsLeft = match.totalSpots - match._count.bookings

            return (
              <div
                key={match.id}
                className={`bg-white rounded-xl border shadow-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isPast ? "opacity-60 border-gray-100" : "border-gray-100"
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-gray-800">{match.title}</p>
                    {isPast && (
                      <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-medium">
                        Past
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    📅{" "}
                    {date.toLocaleDateString("en-GB", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    at{" "}
                    {date.toLocaleTimeString("en-GB", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  <p className="text-sm text-gray-500">📍 {match.location}</p>
                  <p className="text-sm text-gray-500">
                    💷 £{match.price.toFixed(2)} · 👥{" "}
                    <span
                      className={
                        spotsLeft === 0
                          ? "text-red-500 font-medium"
                          : "text-green-600 font-medium"
                      }
                    >
                      {match._count.bookings}/{match.totalSpots} booked
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-4 flex-shrink-0">
                  <Link
                    href={`/admin/matches/${match.id}/edit`}
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
                  >
                    Edit
                  </Link>
                  <DeleteMatchButton matchId={match.id} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
