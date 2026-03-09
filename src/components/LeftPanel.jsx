export default function LeftPanel({ mode }) {
  const t =
    mode === "register"
      ? { h: <>Create your<br /> <em>account.</em></>, s: "Join us today. Fill in your details and get started in seconds." }
      : { h: <>Welcome<br /> <em>back.</em></>, s: "Sign in to access your account and pick up right where you left off." };

  return (
    <div className="panel-left">
      <div className="brand">
        <div className="brand-dot" />
        <span className="brand-name">Nexus</span>
      </div>
      <div className="panel-hero">
        <h1>{t.h}</h1>
        <p>{t.s}</p>
      </div>
      <p className="panel-footer">© 2026 Nexus · All rights reserved</p>
    </div>
  );
}
