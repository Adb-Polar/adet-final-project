import Link from "next/link";
import { getSession } from "@/lib/auth";
import { LogoutButton } from "@/components/LogoutButton";

export async function AppNav() {
  const session = await getSession();

  return (
    <header className="site-header sticky top-0 z-10">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
        <Link href="/" className="display-title text-xl text-brand">
          Tutoroo
        </Link>

        <div className="flex items-center gap-5 text-sm font-medium">
          {session ? (
            <>
              {session.role === "student" && (
                <>
                  <Link href="/tutors" className="nav-link">
                    Find Tutors
                  </Link>
                  <Link href="/sessions" className="nav-link">
                    My Sessions
                  </Link>
                  <Link href="/student/profile" className="nav-link">
                    Profile
                  </Link>
                </>
              )}
              {session.role === "tutor" && (
                <>
                  <Link href="/tutor/dashboard" className="nav-link">
                    Dashboard
                  </Link>
                  <Link href="/tutor/listings/new" className="nav-link">
                    New Listing
                  </Link>
                  <Link href="/tutor/profile" className="nav-link">
                    Profile
                  </Link>
                </>
              )}
              {session.role === "admin" && (
                <Link href="/admin" className="nav-link">
                  Admin
                </Link>
              )}
              <span className="hidden text-ink-muted sm:inline">
                {session.full_name}
              </span>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link">
                Sign in
              </Link>
              <Link href="/register" className="btn-primary">
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
