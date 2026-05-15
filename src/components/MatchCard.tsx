"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useState } from "react"

type MatchCardProps = {
  match: {
    id: string
    title: string
    date: string
    location: string
    price: number
    totalSpots: number
    _count: { bookings: number }
    userBookingId?: string | null
  }
}

export default function MatchCard({ match }: MatchCardProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const spotsLeft = match.totalSpots - match._count.bookings
  const isFull = spotsLeft <= 0
  const isBooked = !!match.userBookingId
  const date = new Date(match.date)

  const handleBook = async () => {
    if (!session) {
      router.push("/login")
      return
    }
    setLoading(true)
    setError("")
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ matchId: match.id }),
    })
    if (res.ok) {
      router.refresh()
    } else {
      const data = await res.json()
      setError(data.error || "Booking failed")
    }
    setLoading(false)
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      <div className="bg-green-600 px-5 py-3">
        <h3 className="text-white font-bold text-lg leading-tight">{match.title}</h3>
      </div>
      <div className="p-5 space-y-3">
        <div className="flex items-start gap-2 text-gray-600 text-sm">
          <span className="mt-0.5">📅</span>
          <span>
            {date.toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}{" "}
            at{" "}
            {date.toLocaleTimeString("en-GB", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
        <div className="flex items-center gap-2 text-gray-600 text-sm">
          <span>📍</span>
          <span>{match.location}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-600 text-sm">
          <span>💷</span>
          <span>£{match.price.toFixed(2)} per player</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span>👥</span>
          <span
            className={
              isFull
                ? "text-red-500 font-semibold"
                : spotsLeft <= 3
                ? "text-amber-600 font-semibold"
                : "text-green-600 font-semibold"
            }
          >
            {isFull ? "Full" : `${spotsLeft} spot${spotsLeft !== 1 ? "s" : ""} left`}
          </span>
          <span className="text-gray-400">/ {match.totalSpots} total</span>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="pt-1">
          {isBooked ? (
            <div className="w-full bg-green-50 text-green-700 border border-green-200 px-4 py-2 rounded-lg text-sm font-medium text-center">
              ✓ You&apos;re booked in!
            </div>
          ) : isFull ? (
            <div className="w-full bg-gray-100 text-gray-500 px-4 py-2 rounded-lg text-sm font-medium text-center">
              Match Full
            </div>
          ) : (
            <button
              onClick={handleBook}
              disabled={loading}
              className="w-full bg-green-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-green-700 active:bg-green-800 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Booking..." : session ? "Book Now" : "Login to Book"}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
