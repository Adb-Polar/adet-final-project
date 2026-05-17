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
      className="card-surface grid gap-4 p-4 sm:grid-cols-3"
    >
      <div>
        <label htmlFor="subject" className="section-label block mb-1">
          Subject
        </label>
        <input
          id="subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g. Calculus"
          className="input-field"
        />
      </div>
      <div>
        <label htmlFor="course" className="section-label block mb-1">
          Course code
        </label>
        <input
          id="course"
          value={course}
          onChange={(e) => setCourse(e.target.value)}
          placeholder="e.g. MATH 101"
          className="input-field"
        />
      </div>
      <div className="flex items-end">
        <button
          type="submit"
          className="btn-primary w-full"
        >
          Search
        </button>
      </div>
    </form>
  );
}
