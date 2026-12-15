"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

export default function AdminMenu() {
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const query = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : "";
    apiFetch(`/api/admin/menu${query}`, { authenticated: true })
      .then((data) => {
        if (active) setItems(data?.items || []);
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
  }, [statusFilter]);

  async function updateStatus(item, status) {
    try {
      const result = await apiFetch(`/api/menu/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setItems((current) =>
        statusFilter && status !== statusFilter
          ? current.filter((entry) => entry.id !== item.id)
          : current.map((entry) => (entry.id === item.id ? result.item : entry)),
      );
      toast.success(`Menu item ${status}.`);
    } catch (requestError) {
      toast.error(requestError.message);
    }
  }

  async function remove(item) {
    try {
      await apiFetch(`/api/menu/${item.id}`, { method: "DELETE" });
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      toast.success("Menu item deleted.");
    } catch (requestError) {
      toast.error(requestError.message);
    }
  }

  return (
    <DashboardShell role="admin" title="Manage Menu Items">
      <section className="dash-panel">
        <div className="panel-heading">
          <h2>Menu review</h2>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="pending">Awaiting review</option>
            <option value="">All statuses</option>
            <option value="approved">Published</option>
            <option value="rejected">Rejected</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        {loading ? (
          <div className="empty-state"><p>Loading menu items...</p></div>
        ) : error ? (
          <div className="empty-state" role="alert"><p>{error}</p></div>
        ) : items.length === 0 ? (
          <div className="empty-state"><h2>No menu items to review</h2></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Item</th><th>Vendor</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="table-item">
                        {item.images?.[0] && <img src={item.images[0]} alt="" />}
                        <strong>{item.name}</strong>
                      </div>
                    </td>
                    <td>{item.vendor}</td>
                    <td>
                      <span className={`status ${item.status === "approved" ? "accepted" : ["inactive", "rejected"].includes(item.status) ? "cancelled" : item.status}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        {item.status === "pending" && (
                          <>
                            <button onClick={() => updateStatus(item, "approved")}>Approve</button>
                            <button className="danger" onClick={() => updateStatus(item, "rejected")}>Reject</button>
                          </>
                        )}
                        <button className="danger" onClick={() => remove(item)}>Delete</button>
                      </div>
                    </td>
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
