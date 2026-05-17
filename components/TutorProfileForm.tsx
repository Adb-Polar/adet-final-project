"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Profile = {
  bio: string | null;
  course: string | null;
  year_level: string | null;
  availability: string | null;
};

export function TutorProfileForm({ initial }: { initial: Profile | null }) {
  const router = useRouter();
  const [bio, setBio] = useState(initial?.bio ?? "");
  const [course, setCourse] = useState(initial?.course ?? "");
  const [yearLevel, setYearLevel] = useState(initial?.year_level ?? "");
  const [availability, setAvailability] = useState(initial?.availability ?? "");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const inputClass =
    "w-full rounded-md border-0 py-2 px-3 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 bg-transparent";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/tutor/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bio,
          course,
          year_level: yearLevel,
          availability,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Profile saved!");
        router.refresh();
      } else {
        setMessage(data.message || "Save failed");
      }
    } catch {
      setMessage("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Bio</label>
        <textarea
          rows={4}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Course / program</label>
        <input
          value={course}
          onChange={(e) => setCourse(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Year level</label>
        <input
          value={yearLevel}
          onChange={(e) => setYearLevel(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Availability</label>
        <input
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          placeholder="e.g. Weekdays after 5 PM"
          className={inputClass}
        />
      </div>
      {message && (
        <p
          className={`text-sm ${message.includes("saved") ? "text-green-600" : "text-red-500"}`}
        >
          {message}
        </p>
      )}
      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
      >
        {loading ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
