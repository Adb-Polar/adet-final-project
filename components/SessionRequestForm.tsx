"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  getMinBookingDate,
  isSessionBeforeMinBookingDay,
  SESSION_DATE_TOO_SOON_MESSAGE,
} from "@/lib/session-datetime";

export function SessionRequestForm({ listingId }: { listingId: number }) {
  const router = useRouter();
  const [sessionDate, setSessionDate] = useState(() => getMinBookingDate());
  const [sessionTime, setSessionTime] = useState("09:00");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const minDate = getMinBookingDate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    if (isSessionBeforeMinBookingDay(sessionDate)) {
      setMessage(SESSION_DATE_TOO_SOON_MESSAGE);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listing_id: listingId,
          session_date: sessionDate,
          session_time: sessionTime,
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
    <form onSubmit={handleSubmit} className="panel-surface space-y-4 p-5">
      <h3 className="font-semibold">Request a tutoring session</h3>
      <p className="text-sm text-ink-muted">
        Sessions must be scheduled for tomorrow or a later date.
      </p>
      <div>
        <label htmlFor="sessionDate" className="mb-1 block text-sm font-medium">
          Preferred date
        </label>
        <input
          id="sessionDate"
          type="date"
          required
          min={minDate}
          value={sessionDate}
          onChange={(e) => setSessionDate(e.target.value)}
          className="input-field rounded-md py-2"
        />
      </div>
      <div>
        <label htmlFor="sessionTime" className="mb-1 block text-sm font-medium">
          Preferred time
        </label>
        <input
          id="sessionTime"
          type="time"
          required
          value={sessionTime}
          onChange={(e) => setSessionTime(e.target.value)}
          className="input-field rounded-md py-2"
        />
      </div>
      {message && (
        <p
          className={`text-sm ${message.includes("sent") ? "text-brand" : "text-red-500"}`}
        >
          {message}
        </p>
      )}
      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full disabled:opacity-50"
      >
        {loading ? "Sending…" : "Request session"}
      </button>
    </form>
  );
}
