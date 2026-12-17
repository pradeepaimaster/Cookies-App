export function Footer() {
  return (
    <footer className="mt-24 border-t border-line print:hidden">
      <div className="mx-auto flex max-w-page flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>© {new Date().getFullYear()} Crumbs &amp; Co. Baked fresh every morning.</p>
        <p>Free delivery on orders above ₹999 · Try code SWEET10</p>
      </div>
    </footer>
  );
}
