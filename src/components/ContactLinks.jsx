import { CONTACT } from "@/lib/site";

/** Public email and phone links. Renders nothing until they are configured. */
export function ContactLinks({ className }) {
  if (!CONTACT.email && !CONTACT.phone) return null;
  return (
    <ul className={`contact-links${className ? ` ${className}` : ""}`}>
      {CONTACT.email ? (
        <li>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        </li>
      ) : null}
      {CONTACT.phone ? (
        <li>
          <a href={`tel:${CONTACT.phone.replace(/[^\d+]/g, "")}`}>{CONTACT.phone}</a>
        </li>
      ) : null}
    </ul>
  );
}
