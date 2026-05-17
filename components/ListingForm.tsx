"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type ListingFormProps = {
  initial?: {
    id: number;
    subject_name: string;
    course_code: string | null;
    description: string | null;
    rate_per_hour: number | null;
    status: string;
  };
};

export function ListingForm({ initial }: ListingFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initial);

  const [subjectName, setSubjectName] = useState(initial?.subject_name ?? "");
  const [courseCode, setCourseCode] = useState(initial?.course_code ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [ratePerHour, setRatePerHour] = useState(
    initial?.rate_per_hour?.toString() ?? "",
  );
  const [status, setStatus] = useState(initial?.status ?? "active");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const payload = {
      subject_name: subjectName,
      course_code: courseCode || null,
      description: description || null,
      rate_per_hour: ratePerHour ? Number(ratePerHour) : null,
      status,
    };

    try {
      const url = isEdit ? `/api/listings/${initial!.id}` : "/api/listings";
      const method = isEdit ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        router.push("/tutor/dashboard");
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

  const inputClass =
    "w-full rounded-md border-0 py-2 px-3 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-600 bg-transparent";

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Subject *</label>
        <input
          required
          value={subjectName}
          onChange={(e) => setSubjectName(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Course code</label>
        <input
          value={courseCode}
          onChange={(e) => setCourseCode(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Rate per hour (₱)</label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={ratePerHour}
          onChange={(e) => setRatePerHour(e.target.value)}
          className={inputClass}
        />
      </div>
      {isEdit && (
        <div>
          <label className="block text-sm font-medium mb-1">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={inputClass}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      )}
      {message && <p className="text-sm text-red-500">{message}</p>}
      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
      >
        {loading ? "Saving…" : isEdit ? "Update listing" : "Create listing"}
      </button>
    </form>
  );
}
