"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type SessionCancelButtonProps = {
  sessionId: number;
  redirectTo?: string;
  fullWidth?: boolean;
};

export function SessionCancelButton({
  sessionId,
  redirectTo,
  fullWidth = false,
}: SessionCancelButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleCancel = async () => {
    if (!window.confirm("Cancel this booking?")) return;

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`/api/sessions/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Failed to cancel session");
        return;
      }

      if (redirectTo) {
        router.push(redirectTo);
      }
      router.refresh();
    } catch {
      setMessage("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={
        fullWidth
          ? "flex w-full flex-col gap-2"
          : "flex flex-col items-end gap-2"
      }
    >
      <button
        type="button"
        onClick={handleCancel}
        disabled={loading}
        className={`btn-ghost border-red-200 text-red-700 hover:bg-red-50 disabled:opacity-50 ${
          fullWidth ? "w-full" : ""
        }`}
      >
        {loading ? "Cancelling…" : "Cancel booking"}
      </button>
      {message && <p className="text-sm text-red-600">{message}</p>}
    </div>
  );
}
