"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import { categories } from "@/data/menu";

export default function VendorMenuPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    apiFetch("/api/vendor/menu", { authenticated: true })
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
  }, []);

  async function remove(item) {
    try {
      await apiFetch(`/api/menu/${item.id}`, { method: "DELETE" });
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      toast.success("Menu item deleted.");
    } catch (requestError) {
      toast.error(requestError.message);
    }
  }

  async function toggleAvailability(item) {
    const status = item.status === "inactive" ? "approved" : "inactive";
    try {
      const result = await apiFetch(`/api/menu/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setItems((current) =>
        current.map((entry) => (entry.id === item.id ? result.item : entry)),
      );
      toast.success(status === "inactive" ? "Item deactivated." : "Item activated.");
    } catch (requestError) {
      toast.error(requestError.message);
    }
  }

  async function saveItem(event) {
    event.preventDefault();
    setSaving(true);
    const form = new FormData(event.currentTarget);
    const changes = {
      name: form.get("name"),
      category: form.get("category"),
      price: Number(form.get("price")),
      location: form.get("location"),
      description: form.get("description"),
      imageUrl: form.get("imageUrl"),
    };

    try {
      const result = await apiFetch(`/api/menu/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(changes),
      });
      setItems((current) =>
        current.map((item) => (item.id === editing.id ? result.item : item)),
      );
      setEditing(null);
      toast.success("Menu item updated.");
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell role="vendor" title="My Menu Items">
      <section className="dash-panel">
        <div className="panel-heading">
          <h2>Restaurant menu</h2>
          <Link href="/dashboard/vendor/add" className="small-primary">+ Add item</Link>
        </div>
        {loading ? (
          <div className="empty-state"><p>Loading your menu...</p></div>
        ) : error ? (
          <div className="empty-state" role="alert"><p>{error}</p></div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <h2>No menu items yet</h2>
            <p>Add your first item to submit it for review.</p>
            <Link href="/dashboard/vendor/add" className="text-link">Add a menu item</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Item</th><th>Price</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="table-item">
                        {item.images?.[0] && <img src={item.images[0]} alt="" />}
                        <strong>{item.name}</strong>
                      </div>
                    </td>
                    <td>${Number(item.price).toFixed(2)}</td>
                    <td>
                      <span className={`status ${item.status === "approved" ? "accepted" : ["inactive", "rejected"].includes(item.status) ? "cancelled" : item.status}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button onClick={() => setEditing(item)}>Edit</button>
                        {["approved", "inactive"].includes(item.status) && (
                          <button onClick={() => toggleAvailability(item)}>
                            {item.status === "inactive" ? "Activate" : "Deactivate"}
                          </button>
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

      {editing && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form className="order-modal" onSubmit={saveItem}>
            <button type="button" className="modal-close" onClick={() => setEditing(null)} aria-label="Close">×</button>
            <p className="eyebrow">Manage your menu</p>
            <h2>Edit {editing.name}</h2>
            <label><span>Item name</span><input name="name" defaultValue={editing.name} required /></label>
            <label>
              <span>Category</span>
              <select name="category" defaultValue={editing.category} required>
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            <label><span>Price</span><input name="price" type="number" min="0.01" step="0.01" defaultValue={editing.price} required /></label>
            <label><span>Location</span><input name="location" defaultValue={editing.location} required /></label>
            <label><span>Image URL</span><input name="imageUrl" type="url" defaultValue={editing.images?.[0] || ""} required /></label>
            <label><span>Description</span><textarea name="description" defaultValue={editing.description} required /></label>
            <button className="button dark-button modal-submit" disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </button>
          </form>
        </div>
      )}
    </DashboardShell>
  );
}
