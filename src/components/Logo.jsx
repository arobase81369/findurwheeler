/**
 * Site wordmark. The mark is original — a wheel, not a copied car badge.
 */
export function Logo({ className = "" }) {
  return (
    <span className={`logo${className ? ` ${className}` : ""}`}>
      <svg className="logo__mark" viewBox="0 0 36 36" aria-hidden="true">
        <rect width="36" height="36" rx="10" fill="currentColor" />
        <circle cx="18" cy="18" r="9" fill="none" stroke="#4ade80" strokeWidth="2.2" />
        <circle cx="18" cy="18" r="2.2" fill="#4ade80" />
        <path d="M18 9.2v3.2M18 23.6v3.2M9.2 18h3.2M23.6 18h3.2" stroke="#4ade80" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span className="logo__text">
        FindUr<span>Wheeler</span>
      </span>
    </span>
  );
}
