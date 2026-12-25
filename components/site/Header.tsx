import Link from "next/link";
import { Spark } from "@/components/brand/TorchLogo";

/**
 * Column-grid navigation. Rendered with mix-blend-mode: difference so the
 * same white type reads over both the light and the dark sections.
 */
export function Header() {
  return (
    <header className="nav">
      <div className="grid nav-grid">
        <Link href="/" className="nav-mark" aria-label="TorchNova home">
          <Spark />
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <a href="/platform" className="c1">What it does</a>
          <a href="/safety" className="c3">Data safety</a>
          <a href="/industries" className="c4">Industries</a>
          <a href="/about" className="c5">Who we are</a>
          <a href="/contact" className="c7">Talk to us</a>
        </nav>
      </div>
    </header>
  );
}
