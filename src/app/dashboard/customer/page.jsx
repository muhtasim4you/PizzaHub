"use client";

import Link from "next/link";
import DashboardShell from "@/components/DashboardShell";
import { CheckCircle2, Clock3, PackageX, ShoppingBag } from "lucide-react";

const stats = [
  ["Total orders", "0", ShoppingBag],
  ["Pending", "0", Clock3],
  ["Accepted", "0", CheckCircle2],
  ["Rejected", "0", PackageX],
];

export default function CustomerOverview() {
  return (
    <DashboardShell role="customer" title="Customer Overview">
      <div className="stats-grid">
        {stats.map(([label, value, Icon]) => (
          <article className="stat-card" key={label}>
            <span><Icon /></span>
            <div><small>{label}</small><strong>{value}</strong></div>
          </article>
        ))}
      </div>
      <section className="dash-panel">
        <div className="panel-heading">
          <h2>Recent orders</h2>
          <Link href="/dashboard/customer/orders">View all</Link>
        </div>
        <div className="empty-state">
          <h2>No orders yet</h2>
          <p>Orders placed from this account will appear here.</p>
          <Link className="text-link" href="/menu">Browse menu</Link>
        </div>
      </section>
    </DashboardShell>
  );
}
