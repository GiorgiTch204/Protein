import Link from "next/link";
import { Zap } from "lucide-react";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { href: "/products?category=PROTEIN", label: "Protein" },
      { href: "/products?category=CREATINE", label: "Creatine" },
      { href: "/products?category=PRE_WORKOUT", label: "Pre-Workout" },
      { href: "/products?category=ACCESSORY", label: "Accessories" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/quality", label: "Quality & Testing" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/shipping", label: "Shipping & Returns" },
      { href: "/faq", label: "FAQ" },
      { href: "/account", label: "My Account" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="container grid grid-cols-2 gap-8 py-12 sm:grid-cols-2 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surge-gradient shadow-glow">
              <Zap className="h-[18px] w-[18px] text-surge-foreground" strokeWidth={2.5} />
            </span>
            Forge<span className="text-surge-2 dark:text-surge">Fuel</span>
          </Link>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Clinically dosed, third-party tested sports nutrition for people who train with intent.
          </p>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4 className="font-display text-sm font-semibold">{col.title}</h4>
            <ul className="mt-3 flex flex-col gap-2">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border py-6">
        <p className="container text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} ForgeFuel. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
