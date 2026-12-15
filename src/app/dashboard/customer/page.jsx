"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import { CheckCircle2, Clock3, PackageX, ShoppingBag } from "lucide-react";

export default function CustomerOverview() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    apiFetch("/api/orders", { authenticated: true })
      .then((data) => {
        if (active) setOrders(data?.orders || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(
    () => ({
      total: orders.length,
      pending: orders.filter((order) => order.status === "pending").length,
      accepted: orders.filter((order) => order.status === "accepted").length,
      rejected: orders.filter((order) => order.status === "rejected").length,
    }),
    [orders],
  );
  const cards = [
    ["Total orders", counts.total, ShoppingBag],
    ["Pending", counts.pending, Clock3],
    ["Accepted", counts.accepted, CheckCircle2],
    ["Rejected", counts.rejected, PackageX],
  ];

  return (
    <DashboardShell role="customer" title="Customer Overview">
      <div className="stats-grid">
        {cards.map(([label, value, Icon]) => (
          <article className="stat-card" key={label}>
            <span><Icon /></span>
            <div><small>{label}</small><strong>{loading ? "—" : value}</strong></div>
          </article>
        ))}
      </div>
      <section className="dash-panel">
        <div className="panel-heading">
          <h2>Recent orders</h2>
          <Link href="/dashboard/customer/orders">View all</Link>
        </div>
        {loading ? (
          <div className="empty-state"><p>Loading your orders...</p></div>
        ) : error ? (
          <div className="empty-state" role="alert"><p>{error}</p></div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <h2>No orders yet</h2>
            <p>Orders placed from this account will appear here.</p>
            <Link className="text-link" href="/menu">Browse menu</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Item</th><th>Delivery date</th><th>Status</th></tr></thead>
              <tbody>
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id}>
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
    </DashboardShell>
  );
}
