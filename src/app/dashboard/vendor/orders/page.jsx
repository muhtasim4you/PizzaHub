"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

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

  async function updateOrder(id, status) {
    setUpdatingId(id);
    try {
      await apiFetch(`/api/orders/${id}`, {
        method: "PATCH",
        authenticated: true,
        body: JSON.stringify({ status }),
      });
      setOrders((current) =>
        current.map((order) => (order.id === id ? { ...order, status } : order)),
      );
      toast.success(`Order ${status}.`);
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <DashboardShell role="vendor" title="Customer Orders">
      <section className="dash-panel">
        <div className="panel-heading"><h2>Incoming orders</h2></div>
        {loading ? (
          <div className="empty-state"><p>Loading orders...</p></div>
        ) : error ? (
          <div className="empty-state" role="alert"><p>{error}</p></div>
        ) : orders.length === 0 ? (
          <div className="empty-state"><h2>No orders yet</h2></div>
        ) : (
          <div className="order-list">
            {orders.map((order) => (
              <article className="order-row" key={order.id}>
                <div><small>Customer</small><strong>{order.customerName || "Customer"}</strong></div>
                <div><small>Item</small><strong>{order.item?.name || "Menu item"}</strong></div>
                <div>
                  <small>Delivery</small>
                  <strong>{order.deliveryDate}</strong>
                  <span>{order.deliveryAddress}</span>
                </div>
                <div><small>Message</small><strong>{order.message || "—"}</strong></div>
                <div>
                  <span className={`status ${order.status}`}>{order.status}</span>
                  {order.status === "pending" && (
                    <div className="row-actions">
                      <button
                        disabled={updatingId === order.id}
                        onClick={() => updateOrder(order.id, "accepted")}
                      >
                        Accept
                      </button>
                      <button
                        className="danger"
                        disabled={updatingId === order.id}
                        onClick={() => updateOrder(order.id, "rejected")}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </DashboardShell>
  );
}
