"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import { Clock3, CreditCard, Users, Utensils } from "lucide-react";

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    apiFetch("/api/admin/stats", { authenticated: true })
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });

    return () => {
      active = false;
    };
  }, []);

  const cards = stats
    ? [
        ["Users", stats.users.total, Users],
        ["Vendors", stats.users.vendors, Users],
        ["Customers", stats.users.customers, Users],
        ["Menu items", stats.menuItems.total, Utensils],
        ["Awaiting review", stats.menuItems.pending, Clock3],
        ["Transactions", stats.transactions, CreditCard],
      ]
    : [];

  return (
    <DashboardShell role="admin" title="Admin Overview">
      {error ? (
        <div className="empty-state" role="alert"><p>{error}</p></div>
      ) : !stats ? (
        <div className="empty-state"><p>Loading platform data...</p></div>
      ) : (
        <>
          <div className="stats-grid admin-stats">
            {cards.map(([label, value, Icon]) => (
              <article className="stat-card" key={label}>
                <span><Icon /></span>
                <div><small>{label}</small><strong>{value}</strong></div>
              </article>
            ))}
          </div>
          <div className="dash-grid">
            <section className="dash-panel">
              <h2>Platform activity</h2>
              <div className="review-list">
                <p><strong>{stats.orders}</strong><span>Customer orders</span></p>
                <p><strong>{stats.menuItems.pending}</strong><span>Menu items waiting for review</span></p>
                <p>
                  <strong>
                    {new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" })
                      .format(stats.paidAmount / 100)}
                  </strong>
                  <span>Paid subscription revenue</span>
                </p>
              </div>
            </section>
            <section className="dash-panel">
              <h2>Administration</h2>
              <div className="row-actions">
                <Link className="small-primary" href="/dashboard/admin/users">Manage users</Link>
                <Link className="small-primary" href="/dashboard/admin/menu">Review menu</Link>
                <Link className="small-primary" href="/dashboard/admin/transactions">View transactions</Link>
              </div>
            </section>
          </div>
        </>
      )}
    </DashboardShell>
  );
}
