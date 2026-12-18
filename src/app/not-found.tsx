import Link from 'next/link';

// Replaces Next's built-in 404, which injects an inline white body background.
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-h2 font-extrabold">Page not found</h1>
      <p className="text-text-soft">This page doesn&apos;t exist.</p>
      <Link
        href="/"
        className="inline-flex min-h-12 items-center rounded-pill bg-accent px-6 font-semibold text-on-accent"
      >
        Back to home
      </Link>
    </main>
  );
}
