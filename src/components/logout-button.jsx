"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function signOut() {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
      if (!response.ok) {
        setError("Could not sign out. Please try again.");
        setIsSubmitting(false);
        return;
      }
      router.replace("/login");
    } catch {
      setError("Could not reach the server. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <>
      {error && <span className="form-message" role="status">{error}</span>}
      <button className="button button-secondary" disabled={isSubmitting} onClick={signOut} type="button">
        {isSubmitting ? "Signing out…" : "Sign out"}
      </button>
    </>
  );
}
