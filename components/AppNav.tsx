import Link from "next/link";
import { getSession } from "@/lib/auth";
import { NavLink } from "@/components/NavLink";
import { UserAvatar } from "@/components/UserAvatar";

export async function AppNav() {
  const session = await getSession();

  return (
    <header className="site-header sticky top-0 z-10">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
        <Link href="/tutors" className="display-title text-xl text-brand">
          Tutoroo
        </Link>

        <div className="flex items-center gap-5 text-sm font-medium">
          {session ? (
            <>
              {session.role === "student" && (
                <>
                  <NavLink href="/tutors">Find Tutors</NavLink>
                  <NavLink href="/sessions">My Sessions</NavLink>
                  <NavLink href="/student/profile" exact>
                    Profile
                  </NavLink>
                </>
              )}
              {session.role === "tutor" && (
                <>
                  <NavLink href="/tutor/dashboard">Dashboard</NavLink>
                  <NavLink href="/tutor/sessions">Sessions</NavLink>
                  <NavLink href="/tutor/listings/new">New Listing</NavLink>
                  <NavLink href="/tutor/profile" exact>
                    Profile
                  </NavLink>
                </>
              )}
              {session.role === "admin" && (
                <NavLink href="/admin">Admin</NavLink>
              )}
              <UserAvatar
                name={session.full_name}
                href={
                  session.role === "student"
                    ? "/student/profile"
                    : session.role === "tutor"
                      ? "/tutor/profile"
                      : "/admin"
                }
              />
            </>
          ) : (
            <>
              <NavLink href="/login">Sign in</NavLink>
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
