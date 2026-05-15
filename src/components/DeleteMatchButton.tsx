"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

export default function DeleteMatchButton({ matchId }: { matchId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleDelete = async () => {
    if (!confirm("Delete this match? All bookings will also be removed.")) return
    setLoading(true)
    await fetch(`/api/matches/${matchId}`, { method: "DELETE" })
    router.refresh()
    setLoading(false)
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="text-sm text-red-600 hover:text-red-800 font-medium transition-colors disabled:opacity-50"
    >
      {loading ? "Deleting..." : "Delete"}
    </button>
  )
}
