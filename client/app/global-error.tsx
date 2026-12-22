"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 text-center text-[#1C1917]">
        <div className="max-w-md rounded-xl border border-[#E7E2DA] bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="mt-2 text-sm text-[#57534E]">
            A critical application error occurred. Please reload or try again.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 inline-flex h-10 items-center justify-center rounded-md bg-[#881337] px-5 text-sm font-medium text-white hover:bg-[#6B0F2B]"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
