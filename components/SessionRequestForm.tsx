"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SessionRequestForm({ listingId }: { listingId: number }) {
  const router = useRouter();
  const [sessionDate, setSessionDate] = useState("");
  const [sessionTime, setSessionTime] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listing_id: listingId,
          session_date: sessionDate,
          session_time: sessionTime || undefined,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Session request sent!");
        router.push("/sessions");
        router.refresh();
      } else {
        setMessage(data.message || "Request failed");
      }
    } catch {
      setMessage("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
      <h3 className="font-semibold">Request a tutoring session</h3>
      <div>
        <label htmlFor="sessionDate" className="block text-sm font-medium mb-1">
          Preferred date
        </label>
        <input
          id="sessionDate"
          type="date"
          required
          value={sessionDate}
          onChange={(e) => setSessionDate(e.target.value)}
          className="w-full rounded-md py-2 px-3 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 bg-transparent"
        />
      </div>
      <div>
        <label htmlFor="sessionTime" className="block text-sm font-medium mb-1">
          Preferred time (optional)
        </label>
        <input
          id="sessionTime"
          type="time"
          value={sessionTime}
          onChange={(e) => setSessionTime(e.target.value)}
          className="w-full rounded-md py-2 px-3 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 bg-transparent"
        />
      </div>
      {message && (
        <p
          className={`text-sm ${message.includes("sent") ? "text-green-600" : "text-red-500"}`}
        >
          {message}
        </p>
      )}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
      >
        {loading ? "Sending…" : "Request session"}
      </button>
    </form>
  );
}
