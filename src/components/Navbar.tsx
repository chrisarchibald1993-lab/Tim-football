"use client"

import { useSession, signOut } from "next-auth/react"
import Link from "next/link"

export default function Navbar() {
  const { data: session } = useSession()

  return (
    <nav className="bg-green-600 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-tight hover:text-green-100">
          ⚽ Tim&apos;s Football
        </Link>
        <div className="flex items-center gap-5 text-sm font-medium">
          <Link href="/matches" className="hover:text-green-200 transition-colors">
            Matches
          </Link>
          {session ? (
            <>
              {session.user.role === "ADMIN" ? (
                <Link href="/admin" className="hover:text-green-200 transition-colors">
                  Admin Panel
                </Link>
              ) : (
                <Link href="/dashboard" className="hover:text-green-200 transition-colors">
                  My Bookings
                </Link>
              )}
              <span className="text-green-200 hidden sm:inline">{session.user.name}</span>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="bg-white text-green-700 px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-green-50 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-green-200 transition-colors">
                Login
              </Link>
              <Link
                href="/register"
                className="bg-white text-green-700 px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-green-50 transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
