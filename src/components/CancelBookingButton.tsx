"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

export default function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleCancel = async () => {
    if (!confirm("Cancel this booking?")) return
    setLoading(true)
    await fetch(`/api/bookings/${bookingId}`, { method: "DELETE" })
    router.refresh()
    setLoading(false)
  }

  return (
    <button
      onClick={handleCancel}
      disabled={loading}
      className="text-sm text-red-600 hover:text-red-800 font-medium transition-colors disabled:opacity-50"
    >
      {loading ? "Cancelling..." : "Cancel Booking"}
    </button>
  )
}
