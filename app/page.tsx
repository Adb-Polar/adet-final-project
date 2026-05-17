import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-background text-foreground font-sans">
      <main className="flex flex-1 w-full max-w-4xl flex-col items-center justify-center py-20 px-6 text-center">
        <h1 className="text-5xl font-extrabold tracking-tight text-blue-600 sm:text-6xl">
          Tutoroo
        </h1>
        <p className="mt-6 text-xl leading-8 text-gray-600 dark:text-gray-400 max-w-2xl">
          A Web-Based Peer-to-Peer Tutoring Platform for Bicol University Students.
          Connect with tutors, master your subjects, and excel in your studies.
        </p>

        <div className="mt-10 flex items-center justify-center gap-x-6">
          <Link
            href="/login"
            className="rounded-md bg-blue-600 px-6 py-3 text-lg font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors"
          >
            Get Started
          </Link>
          <Link
            href="/tutors"
            className="text-lg font-semibold leading-6 text-foreground hover:text-blue-600 transition-colors"
          >
            Browse tutors <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-8 sm:grid-cols-3 text-left">
          <div className="p-6 rounded-xl border border-gray-200 dark:border-gray-800">
            <h3 className="text-lg font-bold">Find Tutors</h3>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Browse listings by subject or course to find the perfect match for your needs.
            </p>
          </div>
          <div className="p-6 rounded-xl border border-gray-200 dark:border-gray-800">
            <h3 className="text-lg font-bold">Peer-to-Peer</h3>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Learn from fellow students who have already mastered the courses you're taking.
            </p>
          </div>
          <div className="p-6 rounded-xl border border-gray-200 dark:border-gray-800">
            <h3 className="text-lg font-bold">Organized</h3>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              No more searching through social media. Everything you need is in one place.
            </p>
          </div>
        </div>
      </main>

      <footer className="w-full py-6 border-t border-gray-200 dark:border-gray-800 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} Tutoroo - Bicol University Peer Tutoring Platform
      </footer>
    </div>
  );
}
