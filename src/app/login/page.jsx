import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthLoading } from "@/components/auth-loading";
import { AuthForm } from "@/components/auth-form";
import { getCurrentUser } from "@/lib/auth";

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <LoginContent />
    </Suspense>
  );
}

async function LoginContent() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <main className="auth-page">
      <Link className="wordmark" href="/">
        indrobeam<span>.</span>
      </Link>
      <section className="auth-card">
        <span className="eyebrow">WELCOME BACK</span>
        <h1>Good to see you.</h1>
        <p className="auth-intro">Sign in to continue to your account.</p>
        <AuthForm mode="login" />
        <p className="security-note">
          <span aria-hidden="true">◈</span> Your account is protected with secure, private sessions.
        </p>
      </section>
      <p className="auth-footer">Thoughtfully made for your next chapter.</p>
    </main>
  );
}
