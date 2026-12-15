"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSession, signOut } from "@/lib/auth-client";

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [navOpen, setNavOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileMenuRef = useRef(null);
  const { data: session } = useSession();
  const user = session?.user;
  const role = user?.role || "customer";
  const displayName = typeof user?.name === "string" && user.name.trim()
    ? user.name.trim()
    : user?.email?.split("@")[0] || "My account";
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";
  const ordersHref = role === "vendor"
    ? "/dashboard/vendor/orders"
    : role === "admin"
      ? "/dashboard/admin/transactions"
      : "/dashboard/customer/orders";
  const ordersLabel = role === "admin" ? "Transactions" : "My orders";

  useEffect(() => {
    if (!profileOpen) return;

    function closeOnPointerDown(event) {
      if (!profileMenuRef.current?.contains(event.target)) setProfileOpen(false);
    }

    function closeOnEscape(event) {
      if (event.key === "Escape") setProfileOpen(false);
    }

    document.addEventListener("pointerdown", closeOnPointerDown);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnPointerDown);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [profileOpen]);

  function closeMenus() {
    setNavOpen(false);
    setProfileOpen(false);
  }

  async function logout() {
    await signOut();
    closeMenus();
    router.replace("/");
  }

  return (
    <header className="site-header">
      <div className="container nav-shell">
        <Link href="/" className="brand" aria-label="PizzaHub home" onClick={closeMenus}>
          <span className="brand-mark" aria-hidden="true">P</span>
          <span>PizzaHub</span>
        </Link>
        <nav className={navOpen ? "nav-links nav-open" : "nav-links"} id="site-navigation" aria-label="Main navigation">
          <Link className={pathname === "/" ? "active" : ""} href="/" onClick={closeMenus}>Home</Link>
          <Link className={pathname?.startsWith("/menu") ? "active" : ""} href="/menu" onClick={closeMenus}>Browse menu</Link>
          {user && (
            <Link className={pathname?.startsWith("/dashboard") ? "active" : ""} href={`/dashboard/${role}`} onClick={closeMenus}>
              Dashboard
            </Link>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <Link className="orders-link" href={ordersHref} aria-label={ordersLabel} title={ordersLabel} onClick={closeMenus}>
                <ShoppingBag size={20} aria-hidden="true" />
              </Link>
              <div className="account-menu" ref={profileMenuRef}>
                <button
                  className="account-trigger"
                  type="button"
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  onClick={() => setProfileOpen((isOpen) => !isOpen)}
                >
                  {user.image ? (
                    <img className="account-avatar" src={user.image} alt="" />
                  ) : (
                    <span className="account-avatar account-avatar-fallback" aria-hidden="true">
                      {initials}
                    </span>
                  )}
                  <span className="account-name">{displayName}</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </button>
                {profileOpen && (
                  <div className="account-dropdown" role="menu">
                    <div className="account-summary">
                      <strong>{displayName}</strong>
                      <span>{user.email ? `${user.email} · ` : ""}{role}</span>
                    </div>
                    <Link role="menuitem" href={`/dashboard/${role}`} onClick={closeMenus}>Dashboard</Link>
                    <Link role="menuitem" href="/dashboard/profile" onClick={closeMenus}>Profile settings</Link>
                    <button role="menuitem" type="button" onClick={logout}>Sign out</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link className="nav-auth-link" href="/sign-in" onClick={closeMenus}>Sign in</Link>
              <Link className="nav-cta" href="/sign-up" onClick={closeMenus}>Sign up</Link>
            </>
          )}
          <button
            className="nav-toggle"
            type="button"
            aria-label={navOpen ? "Close navigation" : "Open navigation"}
            aria-controls="site-navigation"
            aria-expanded={navOpen}
            onClick={() => {
              setProfileOpen(false);
              setNavOpen((isOpen) => !isOpen);
            }}
          >
            {navOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}
