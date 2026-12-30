export function AuthLoading() {
  return (
    <main className="auth-page">
      <span className="wordmark">indrobeam<span>.</span></span>
      <section aria-busy="true" className="auth-card">
        <span className="eyebrow">SECURE ACCOUNT</span>
        <p className="auth-intro">Checking your session…</p>
      </section>
      <p className="auth-footer">Thoughtfully made for your next chapter.</p>
    </main>
  );
}
