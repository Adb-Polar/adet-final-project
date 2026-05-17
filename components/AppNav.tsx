import Link from "next/link";
import { getSession } from "@/lib/auth";
import { LogoutButton } from "@/components/LogoutButton";

export async function AppNav() {
  const session = await getSession();

  return (
    <header className="border-b border-gray-200 dark:border-gray-800 bg-background">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-xl font-bold text-blue-600">
          Tutoroo
        </Link>

        <div className="flex items-center gap-4 text-sm font-medium">
          {session ? (
            <>
              {session.role === "student" && (
                <>
                  <Link href="/tutors" className="hover:text-blue-600">
                    Find Tutors
                  </Link>
                  <Link href="/sessions" className="hover:text-blue-600">
                    My Sessions
                  </Link>
                </>
              )}
              {session.role === "tutor" && (
                <>
                  <Link href="/tutor/dashboard" className="hover:text-blue-600">
                    Dashboard
                  </Link>
                  <Link href="/tutor/listings/new" className="hover:text-blue-600">
                    New Listing
                  </Link>
                  <Link href="/tutor/profile" className="hover:text-blue-600">
                    Profile
                  </Link>
                </>
              )}
              {session.role === "admin" && (
                <Link href="/admin" className="hover:text-blue-600">
                  Admin
                </Link>
              )}
              <span className="text-gray-500 hidden sm:inline">
                {session.full_name}
              </span>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-blue-600">
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-500"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
