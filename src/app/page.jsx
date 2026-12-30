import Link from "next/link";

export default function Home() {
  return (
    <main className="landing-page">
      <header className="landing-header">
        <Link className="wordmark" href="/">
          indrobeam<span>.</span>
        </Link>
        <nav aria-label="Main navigation">
          <Link className="nav-link" href="/login">
            Sign in
          </Link>
          <Link className="button button-primary" href="/register">
            Get started <span aria-hidden="true">↗</span>
          </Link>
        </nav>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> A LITTLE MORE YOU</span>
          <h1>Step into<br />what’s <em>next.</em></h1>
          <p>A considered space to make room for what matters. Start with a secure account, then make it your own.</p>
          <div className="hero-actions">
            <Link className="button button-primary button-large" href="/register">
              Create your account <span aria-hidden="true">↗</span>
            </Link>
            <Link className="text-link" href="/login">
              I already have an account
            </Link>
          </div>
        </div>
        <div aria-hidden="true" className="hero-art">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-sun" />
          <div className="art-horizon" />
          <div className="art-caption"><span>01</span> YOUR SPACE, YOUR PACE</div>
        </div>
      </section>
      <footer className="landing-footer">
        <span>MAKE SPACE FOR WHAT’S NEXT</span>
        <span>BUILT WITH CARE <span aria-hidden="true">✳</span></span>
      </footer>
    </main>
  );
}
