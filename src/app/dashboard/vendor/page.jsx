"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import { Box, CheckCircle2, Clock3, Crown, Utensils } from "lucide-react";

export default function VendorOverview() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([
      apiFetch("/api/vendor/stats", { authenticated: true }),
      apiFetch("/api/orders", { authenticated: true }),
    ])
      .then(([vendorStats, orderData]) => {
        if (!active) return;
        setStats(vendorStats);
        setOrders(orderData?.orders || []);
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
        ["Menu items", stats.menuItems.total, Utensils],
        ["Active items", stats.menuItems.active, CheckCircle2],
        ["Pending orders", stats.orders.pending, Clock3],
        ["Accepted orders", stats.orders.accepted, Box],
        ["Subscription", stats.isPremium ? "Premium" : "Free", Crown],
      ]
    : [];

  return (
    <DashboardShell role="vendor" title="Vendor Overview">
      {error ? (
        <div className="empty-state" role="alert"><p>{error}</p></div>
      ) : !stats ? (
        <div className="empty-state"><p>Loading restaurant data...</p></div>
      ) : (
        <>
          <div className="stats-grid">
            {cards.map(([label, value, Icon]) => (
              <article className="stat-card" key={label}>
                <span><Icon /></span>
                <div><small>{label}</small><strong>{value}</strong></div>
              </article>
            ))}
          </div>
          <div className="dash-grid">
            <section className="dash-panel">
              <div className="panel-heading">
                <h2>Recent customer orders</h2>
                <Link href="/dashboard/vendor/orders">View all</Link>
              </div>
              {orders.length === 0 ? (
                <div className="empty-state"><p>No orders for your restaurant yet.</p></div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Customer</th><th>Item</th><th>Delivery date</th><th>Status</th></tr></thead>
                    <tbody>
                      {orders.slice(0, 5).map((order) => (
                        <tr key={order.id}>
                          <td>{order.customerName || "Customer"}</td>
                          <td>{order.item?.name || "Menu item"}</td>
                          <td>{order.deliveryDate}</td>
                          <td><span className={`status ${order.status}`}>{order.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
            <section className="dash-panel">
              <h2>Restaurant plan</h2>
              <p>
                {stats.isPremium
                  ? "Your restaurant has unlimited menu items, a Premium badge and featured placement."
                  : "The free plan includes up to three active or pending items."}
              </p>
              <Link className="small-primary" href="/dashboard/vendor/subscription">
                {stats.isPremium ? "Manage subscription" : "Upgrade to Premium"}
              </Link>
            </section>
          </div>
        </>
      )}
    </DashboardShell>
  );
}
