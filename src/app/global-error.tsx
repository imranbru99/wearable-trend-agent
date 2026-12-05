"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Segoe UI, sans-serif", background: "#e7ecee", color: "#1a2126", margin: 0 }}>
        <main style={{ maxWidth: 640, margin: "4rem auto", padding: "0 1.5rem" }}>
          <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", color: "#0e9aab" }}>Rail interrupted</p>
          <h1 style={{ fontSize: "2.4rem", lineHeight: 1.1 }}>Traceweek could not render this page.</h1>
          <p>The day rows are unchanged. Try again, or open the server note at /server-error once the app responds.</p>
          <button type="button" onClick={() => reset()} style={{ marginTop: "1rem", padding: "0.6rem 1rem", background: "#0e9aab", color: "#042226", border: 0 }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
