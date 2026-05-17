"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
          role,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        router.push("/login");
      } else {
        setMessage(data.message || "Registration failed");
      }
    } catch (error) {
      console.error("Registration error:", error);
      setMessage("An unexpected error occurred.");
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
      <div className="card-surface w-full max-w-md p-8">
        <div className="text-center">
          <Link href="/tutors" className="display-title text-2xl text-brand">
            Tutoroo
          </Link>
          <h2 className="mt-4 display-title text-xl">Create account</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Join as a student or list yourself as a tutor.
          </p>
          {message && (
            <p
              className={`mt-4 text-sm ${
                message.includes("failed") || message.includes("error")
                  ? "text-red-600"
                  : "text-brand"
              }`}
            >
              {message}
            </p>
          )}
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="fullName" className="section-label">
              Full name
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="input-field mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="email" className="section-label">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="password" className="section-label">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="role" className="section-label">
              Register as
            </label>
            <select
              id="role"
              name="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="input-field mt-1.5"
            >
              <option value="student">Student</option>
              <option value="tutor">Tutor</option>
            </select>
          </div>

          <button type="submit" className="btn-primary w-full py-2.5">
            Create account
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-ink-muted">
          Already have an account?{" "}
          <Link href="/login" className="link-brand">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
