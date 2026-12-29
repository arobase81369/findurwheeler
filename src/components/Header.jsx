import Link from "next/link";
import { NAV_LINKS } from "@/lib/site";
import { AccountLink } from "./AccountLink";
import { CitySelect } from "./CitySelect";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { SearchBox } from "./SearchBox";
import { SellButton } from "./SellButton";

const UTILITY_HREFS = new Set(["/brands", "/dealers"]);
const utilityLinks = NAV_LINKS.filter((link) => UTILITY_HREFS.has(link.href));
const floatLinks = NAV_LINKS.filter((link) => !UTILITY_HREFS.has(link.href));

export function Header() {
  return (
    <>
      <div className="utility">
        <div className="container utility__inner">
          <nav className="utility__nav" aria-label="Explore">
            {utilityLinks.map((link) => (
              <Link key={link.href} href={link.href} className="site-nav__link">
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="utility__search">
            <SearchBox variant="header" />
          </div>
          <CitySelect />
        </div>
      </div>

      <header className="site-header">
        <div className="container site-header__inner">
          <Link href="/" aria-label="FindUrWheeler home">
            <Logo />
          </Link>

          <nav className="site-nav" aria-label="Primary">
            {floatLinks.map((link) => (
              <Link key={link.href} href={link.href} className="site-nav__link">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="site-header__actions">
            <SellButton />
            <AccountLink />
            <MobileMenu links={NAV_LINKS}>
              <SearchBox variant="menu" />
            </MobileMenu>
          </div>
        </div>
      </header>
    </>
  );
}
