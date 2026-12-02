import React from "react";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="industrial-grid flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-xs font-black uppercase tracking-[0.4em] text-red-600">
        ERROR 404
      </p>
      <h1 className="metallized-heading mt-3 text-4xl font-black uppercase tracking-tight sm:text-6xl">
        Route Not Found
      </h1>
      <p className="mt-4 max-w-md text-sm text-[var(--text-secondary)]">
        The requested industrial catalog page or SKU code could not be located.
      </p>
      <div className="mt-8 flex gap-3">
        <Link
          href="/"
          className="rounded-full bg-red-600 px-6 py-3 text-xs font-black uppercase tracking-widest text-white hover:bg-red-700"
        >
          Return Home
        </Link>
        <Link
          href="/products"
          className="rounded-full border border-[var(--border-subtle)] px-6 py-3 text-xs font-black uppercase tracking-widest hover:border-red-600"
        >
          Open Catalog
        </Link>
      </div>
    </div>
  );
}
