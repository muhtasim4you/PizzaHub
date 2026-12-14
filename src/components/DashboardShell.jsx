"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, ChevronDown, CircleUserRound, ClipboardList, CreditCard, LayoutDashboard, Menu, PackagePlus, Pizza, Store, Users, Utensils, X } from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";

const links = {
  vendor: [
    ["Overview", "/dashboard/vendor", LayoutDashboard],
    ["My Menu Items", "/dashboard/vendor/menu", Utensils],
    ["Add Menu Item", "/dashboard/vendor/add", PackagePlus],
    ["Customer Orders", "/dashboard/vendor/orders", ClipboardList],
    ["Subscription", "/dashboard/vendor/subscription", CreditCard],
  ],
  customer: [
    ["Overview", "/dashboard/customer", LayoutDashboard],
    ["My Orders", "/dashboard/customer/orders", ClipboardList],
  ],
  admin: [
    ["Overview", "/dashboard/admin", BarChart3],
    ["Manage Users", "/dashboard/admin/users", Users],
    ["Manage Menu", "/dashboard/admin/menu", Pizza],
    ["Transactions", "/dashboard/admin/transactions", CreditCard],
  ],
};

export default function DashboardShell({ role = "customer", title, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    if (!isPending && !session?.user) router.replace(`/sign-in?callbackURL=${encodeURIComponent(pathname)}`);
  }, [isPending, session, pathname, router]);

  useEffect(() => {
    if (!isPending && session?.user?.role && session.user.role !== role) router.replace(`/dashboard/${session.user.role}`);
  }, [isPending, session, role, router]);

  if (isPending) return <div className="page-loader"><span className="spinner" />Loading dashboard...</div>;
  if (!session?.user) return null;

  const items = links[role] || links.customer;
  const user = session.user;

  async function logout() {
    await signOut();
    router.replace("/");
  }

  return (
    <div className="dashboard-layout">
      <aside className={open ? "dashboard-sidebar sidebar-open" : "dashboard-sidebar"}>
        <div className="dash-brand-row"><Link href="/" className="brand"><span className="brand-mark">P</span><span>PizzaHub</span></Link><button onClick={() => setOpen(false)} className="sidebar-close"><X /></button></div>
        <div className="dash-role"><Store size={16} /><span>{role} dashboard</span></div>
        <nav>
          {items.map(([label, href, Icon]) => <Link key={href} href={href} className={pathname === href ? "active" : ""} onClick={() => setOpen(false)}><Icon size={18} /><span>{label}</span></Link>)}
          <Link href="/dashboard/profile" className={pathname === "/dashboard/profile" ? "active" : ""} onClick={() => setOpen(false)}><CircleUserRound size={18} /><span>Profile Settings</span></Link>
        </nav>
        <Link href="/" className="back-site">← Back to website</Link>
      </aside>
      <div className="dashboard-main">
        <header className="dashboard-header">
          <button className="dash-menu" onClick={() => setOpen(true)} aria-label="Open dashboard menu"><Menu /></button>
          <h1>{title}</h1>
          <div className="dash-profile">
            <button onClick={() => setProfileOpen(!profileOpen)}>
              {user.image ? <img src={user.image} alt="" /> : <span>{(user.name || "U")[0]}</span>}
              <div><strong>{user.name || "PizzaHub User"}</strong><small>{role}</small></div><ChevronDown size={15} />
            </button>
            {profileOpen && <div className="dash-profile-menu"><Link href="/dashboard/profile" onClick={() => setProfileOpen(false)}>Profile settings</Link><button onClick={logout}>Log out</button></div>}
          </div>
        </header>
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
