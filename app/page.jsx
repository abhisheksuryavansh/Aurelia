import Script from "next/script";

export default function Home() {
  return (
    <>
      <div className="gate" id="gate" hidden />
      <div className="wrap" id="app">
        <header>
          <div className="logo">
            AURELIA
            <small>THE 2027 EDITION</small>
          </div>
          <button className="pill" id="who" type="button">
            Profile
          </button>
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
      <input type="file" id="pic" accept="image/*" hidden />
      <Script src="/aurelia.js" strategy="afterInteractive" />
    </>
  );
}
