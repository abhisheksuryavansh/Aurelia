import Script from "next/script";

export default function Home() {
  return (
    <>
      <div className="gate" id="gate" hidden />
      <aside className="side-panel" id="side-panel" aria-label="Side options" />
      <aside className="side-dock" id="side-dock" aria-label="Quick side options" />
      <div className="wrap" id="app">
        <header>
          <button className="pill" id="who" type="button">
            Profile
          </button>
          <div className="brand-lockup">
            <div className="logo" style={{ textAlign: "right" }}>
              AURELIA
              <small>THE HABIT TRACKER</small>
            </div>
            <img
              src="/icon.png"
              alt="Aurelia logo"
              className="brand-icon"
              width={36}
              height={36}
            />
          </div>
        </header>
        <main id="view" />
      </div>
      <nav id="nav" aria-label="Main navigation" />
      <div className="veil" id="veil">
        <div
          className="sheet"
          id="sheet"
          role="dialog"
          aria-modal="true"
        />
      </div>
      <input type="file" id="file" accept=".json,application/json" hidden />
      <Script src="/aurelia.js" strategy="afterInteractive" />
    </>
  );
}
