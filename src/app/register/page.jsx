import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthLoading } from "@/components/auth-loading";
import { AuthForm } from "@/components/auth-form";
import { getCurrentUser } from "@/lib/auth";

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <RegisterContent />
    </Suspense>
  );
}

async function RegisterContent() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <main className="auth-page">
      <Link className="wordmark" href="/">
        indrobeam<span>.</span>
      </Link>
      <section className="auth-card">
        <span className="eyebrow">YOUR NEXT CHAPTER</span>
        <h1>Make it yours.</h1>
        <p className="auth-intro">Create an account to get started.</p>
        <AuthForm mode="register" />
        <p className="security-note">
          <span aria-hidden="true">◈</span> Passwords are securely hashed with Argon2id.
        </p>
      </section>
      <p className="auth-footer">Thoughtfully made for your next chapter.</p>
    </main>
  );
}
