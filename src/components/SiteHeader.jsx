"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, UserRound, X } from "lucide-react";
import { useState } from "react";
import { useSession, signOut } from "@/lib/auth-client";

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();
  const user = session?.user;
  const role = user?.role;

  if (pathname?.startsWith("/dashboard")) return null;

  async function logout() {
    await signOut();
    setOpen(false);
  }

  return (
    <header className="site-header">
      <div className="container nav-shell">
        <Link href="/" className="brand" aria-label="PizzaHub home">
          <span className="brand-mark" aria-hidden="true">P</span>
          <span>PizzaHub</span>
        </Link>
        <button className="nav-toggle" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav className={open ? "nav-links nav-open" : "nav-links"} aria-label="Main navigation">
          <Link className={pathname === "/" ? "active" : ""} href="/" onClick={() => setOpen(false)}>Home</Link>
          <Link className={pathname?.startsWith("/menu") ? "active" : ""} href="/menu" onClick={() => setOpen(false)}>Browse Menu</Link>
          {user ? (
            <>
              <Link href={`/dashboard/${role || "customer"}`} onClick={() => setOpen(false)}>Dashboard</Link>
              <Link href="/dashboard/profile" className="profile-link" onClick={() => setOpen(false)}>
                {user.image ? <img src={user.image} alt="" /> : <span className="profile-fallback"><UserRound size={16} /></span>}
                <span>{user.name || "My account"}</span>
              </Link>
              <button className="nav-signout" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link href="/sign-in" onClick={() => setOpen(false)}>Sign In</Link>
              <Link href="/sign-up" className="nav-cta" onClick={() => setOpen(false)}>Sign Up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
