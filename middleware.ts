import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl
    const role = req.nextauth.token?.role

    if (pathname.startsWith("/admin") && !pathname.startsWith("/admin/login")) {
      if (role !== "ADMIN") {
        return NextResponse.redirect(new URL("/admin/login", req.url))
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl
        if (pathname.startsWith("/admin/login")) return true
        if (pathname.startsWith("/admin")) return !!token
        if (pathname.startsWith("/dashboard")) return !!token
        return true
      },
    },
  }
)

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*"],
}
