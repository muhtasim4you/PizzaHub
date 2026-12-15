"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

export default function ProfilePage() {
  const { data: session, refetch } = useSession();
  const role = session?.user?.role || "customer";
  const [businessName, setBusinessName] = useState("");

  useEffect(() => {
    setBusinessName(session?.user?.businessName || "");
  }, [session?.user?.businessName]);

  async function save(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await apiFetch("/api/profile", { method: "PATCH", body: JSON.stringify(Object.fromEntries(form)) });
      await refetch();
      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <DashboardShell role={role} title="Profile Settings">
      <div className="profile-grid">
        <section className="dash-panel profile-card">
          <div className="profile-avatar">{session?.user?.image ? <img src={session.user.image} alt="" /> : <span>{(session?.user?.name || "U")[0]}</span>}</div>
          <h2>{session?.user?.name || "PizzaHub User"}</h2><p>{session?.user?.email}</p><span className="status-pill">{role}</span>
        </section>
        <form className="dash-panel profile-form" onSubmit={save}>
          <h2>Personal information</h2>
          <label><span>Full name</span><input name="name" defaultValue={session?.user?.name || ""} required /></label>
          <label><span>Profile image URL <small>optional</small></span><input name="image" type="url" defaultValue={session?.user?.image || ""} /></label>
          {role === "vendor" && <label><span>Business name</span><input name="businessName" value={businessName} onChange={(event) => setBusinessName(event.target.value)} placeholder="Your restaurant name" /></label>}
          <button className="button dark-button" type="submit">Save changes</button>
        </form>
      </div>
    </DashboardShell>
  );
}
