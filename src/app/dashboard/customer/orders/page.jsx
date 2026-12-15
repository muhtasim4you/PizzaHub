"use client";

import Link from "next/link";
import DashboardShell from "@/components/DashboardShell";

export default function CustomerOrders() {
  return (
    <DashboardShell role="customer" title="My Orders">
      <section className="dash-panel">
        <div className="panel-heading">
          <h2>Order history</h2>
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
