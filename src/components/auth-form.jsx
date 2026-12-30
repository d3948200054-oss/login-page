"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AuthForm({ mode }) {
  const isRegistration = mode === "register";
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = Object.fromEntries(form.entries());

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error ?? "Something went wrong. Please try again.");
        return;
      }

      if (isRegistration) {
        setMessage(result.message ?? "Your request has been received. Try signing in.");
        formElement.reset();
        return;
      }

      router.replace("/dashboard");
    } catch {
      setMessage("Unable to reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {isRegistration && (
        <label>
          <span>Full name</span>
          <input
            autoComplete="name"
            maxLength={80}
            name="name"
            placeholder="Your name"
            required
          />
        </label>
      )}
      <label>
        <span>Email address</span>
        <input
          autoComplete="email"
          maxLength={254}
          name="email"
          placeholder="you@example.com"
          required
          type="email"
        />
      </label>
      <label>
        <span>Password</span>
        <input
          autoComplete={isRegistration ? "new-password" : "current-password"}
          maxLength={128}
          minLength={isRegistration ? 12 : 1}
          name="password"
          placeholder={isRegistration ? "At least 12 characters" : "Enter your password"}
          required
          type="password"
        />
        {isRegistration && (
          <small>Use 12–128 characters. Your password is never stored as plain text.</small>
        )}
      </label>
      {message && (
        <p aria-live="polite" className="form-message" role="status">
          {message}
        </p>
      )}
      <button className="button button-primary form-submit" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Please wait…" : isRegistration ? "Create account" : "Sign in"}
      </button>
      <p className="form-switch">
        {isRegistration ? "Already have an account?" : "New to Indrobeam?"}{" "}
        <Link href={isRegistration ? "/login" : "/register"}>
          {isRegistration ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
