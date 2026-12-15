"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

export default function CustomerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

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

  async function cancelOrder(id) {
    setCancellingId(id);
    try {
      await apiFetch(`/api/orders/${id}/cancel`, {
        method: "PATCH",
        authenticated: true,
      });
      setOrders((current) =>
        current.map((order) =>
          order.id === id ? { ...order, status: "cancelled" } : order,
        ),
      );
      toast.success("Order cancelled.");
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <DashboardShell role="customer" title="My Orders">
      <section className="dash-panel">
        <div className="panel-heading">
          <h2>Order history</h2>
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
          <div className="customer-orders">
            {orders.map((order) => (
              <article key={order.id}>
                {order.item?.image && <img src={order.item.image} alt="" />}
                <div className="order-main">
                  <h3>{order.item?.name || "Menu item"}</h3>
                  <p>{order.item?.vendor || "PizzaHub"} · <span>{order.deliveryAddress}</span></p>
                  <small>Requested for {order.deliveryDate}</small>
                </div>
                <span className={`status ${order.status}`}>{order.status}</span>
                {order.status === "pending" && (
                  <button
                    className="danger-outline"
                    disabled={cancellingId === order.id}
                    onClick={() => cancelOrder(order.id)}
                  >
                    {cancellingId === order.id ? "Cancelling..." : "Cancel"}
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </DashboardShell>
  );
}
