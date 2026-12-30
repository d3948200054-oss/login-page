import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LogoutButton } from "@/components/logout-button";
import { getCurrentUser } from "@/lib/auth";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main aria-busy="true" className="dashboard-page">
          <header className="dashboard-header">
            <span className="wordmark">indrobeam<span>.</span></span>
          </header>
          <section className="dashboard-card">
            <p className="auth-intro">Checking your session…</p>
          </section>
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link className="wordmark" href="/">
          indrobeam<span>.</span>
        </Link>
        <LogoutButton />
      </header>
      <section className="dashboard-card">
        <span className="eyebrow">YOUR PRIVATE SPACE</span>
        <h1>Welcome, {user.name}.</h1>
        <p>You’re signed in. This protected page is available only to your account.</p>
        <div className="session-status">
          <span className="status-dot" />
          Your session is active and protected
        </div>
      </section>
    </main>
  );
}
