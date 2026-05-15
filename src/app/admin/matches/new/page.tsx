import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import MatchForm from "@/components/MatchForm"

export default async function NewMatchPage() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "ADMIN") redirect("/admin/login")

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold text-gray-800 mb-2">Create Match</h1>
      <p className="text-gray-500 mb-8">Fill in the details for the new match.</p>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
        <MatchForm />
      </div>
    </div>
  )
}
