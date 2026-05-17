"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function ListingSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [subject, setSubject] = useState(searchParams.get("subject") ?? "");
  const [course, setCourse] = useState(searchParams.get("course") ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (subject.trim()) params.set("subject", subject.trim());
    if (course.trim()) params.set("course", course.trim());
    const query = params.toString();
    router.push(query ? `/tutors?${query}` : "/tutors");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-4 rounded-xl border border-gray-200 dark:border-gray-800 p-4 sm:grid-cols-3"
    >
      <div>
        <label htmlFor="subject" className="block text-sm font-medium mb-1">
          Subject
        </label>
        <input
          id="subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g. Calculus"
          className="w-full rounded-md border-0 py-2 px-3 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 bg-transparent"
        />
      </div>
      <div>
        <label htmlFor="course" className="block text-sm font-medium mb-1">
          Course code
        </label>
        <input
          id="course"
          value={course}
          onChange={(e) => setCourse(e.target.value)}
          placeholder="e.g. MATH 101"
          className="w-full rounded-md border-0 py-2 px-3 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 bg-transparent"
        />
      </div>
      <div className="flex items-end">
        <button
          type="submit"
          className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
        >
          Search
        </button>
      </div>
    </form>
  );
}
