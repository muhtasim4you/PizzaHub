"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

export default function ManageUsers() {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    apiFetch("/api/admin/users", { authenticated: true })
      .then((data) => {
        if (active) setUsers(data?.users || []);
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

  const filtered = useMemo(
    () =>
      users.filter(
        (user) =>
          (!query ||
            `${user.name} ${user.businessName} ${user.email}`
              .toLowerCase()
              .includes(query.toLowerCase())) &&
          (!role || user.role === role),
      ),
    [users, query, role],
  );

  async function toggle(user) {
    setUpdatingId(user.id);
    try {
      const result = await apiFetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        authenticated: true,
        body: JSON.stringify({ blocked: !user.blocked }),
      });
      setUsers((current) =>
        current.map((entry) => (entry.id === user.id ? result.user : entry)),
      );
      toast.success(result.message);
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <DashboardShell role="admin" title="Manage Users">
      <section className="dash-panel">
        <div className="table-toolbar">
          <label><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or email" /></label>
          <select value={role} onChange={(event) => setRole(event.target.value)}>
            <option value="">All roles</option>
            <option value="customer">Customer</option>
            <option value="vendor">Vendor</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        {loading ? (
          <div className="empty-state"><p>Loading users...</p></div>
        ) : error ? (
          <div className="empty-state" role="alert"><p>{error}</p></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><h2>No users found</h2></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>User</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <strong>{user.businessName || user.name}</strong>
                      <small className="table-email">{user.email}</small>
                    </td>
                    <td><span className="role-chip">{user.role}</span></td>
                    <td>
                      <span className={`status ${user.blocked ? "cancelled" : "accepted"}`}>
                        {user.blocked ? "Blocked" : "Active"}
                      </span>
                    </td>
                    <td>
                      <button
                        className={user.blocked ? "row-button" : "row-button danger"}
                        disabled={updatingId === user.id || user.role === "admin"}
                        onClick={() => toggle(user)}
                      >
                        {updatingId === user.id ? "Saving..." : user.blocked ? "Unblock" : "Block"}
                      </button>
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
