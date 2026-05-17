"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  isSessionInPast,
  toDateInputValue,
  toTimeInputValue,
} from "@/lib/session-datetime";

export function SessionRequestForm({ listingId }: { listingId: number }) {
  const router = useRouter();
  const now = useMemo(() => new Date(), []);
  const [sessionDate, setSessionDate] = useState(() => toDateInputValue(now));
  const [sessionTime, setSessionTime] = useState(() => toTimeInputValue(now));
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const minDate = toDateInputValue(now);
  const minTime =
    sessionDate === minDate ? toTimeInputValue(now) : undefined;

  const handleDateChange = (value: string) => {
    setSessionDate(value);
    if (value === minDate && sessionTime < toTimeInputValue(now)) {
      setSessionTime(toTimeInputValue(now));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    if (isSessionInPast(sessionDate, sessionTime)) {
      setMessage("Session date and time must be in the future.");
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
          onChange={(e) => handleDateChange(e.target.value)}
          className="w-full rounded-md bg-card px-3 py-2 ring-1 ring-inset ring-line focus:ring-2 focus:ring-brand"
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
          min={minTime}
          value={sessionTime}
          onChange={(e) => setSessionTime(e.target.value)}
          className="w-full rounded-md bg-card px-3 py-2 ring-1 ring-inset ring-line focus:ring-2 focus:ring-brand"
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
