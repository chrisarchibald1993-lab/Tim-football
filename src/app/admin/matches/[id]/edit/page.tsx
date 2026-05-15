import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import MatchForm from "@/components/MatchForm"

export default async function EditMatchPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "ADMIN") redirect("/admin/login")

  const match = await prisma.match.findUnique({ where: { id: params.id } })
  if (!match) notFound()

  const dateLocal = new Date(match.date.getTime() - match.date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16)

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold text-gray-800 mb-2">Edit Match</h1>
      <p className="text-gray-500 mb-8">Update the match details below.</p>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
        <MatchForm
          initialData={{
            id: match.id,
            title: match.title,
            date: dateLocal,
            location: match.location,
            price: match.price,
            totalSpots: match.totalSpots,
          }}
        />
      </div>
    </div>
  )
}
