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
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setBusinessName(session?.user?.businessName || "");
  }, [session?.user?.businessName]);

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    const form = new FormData(event.currentTarget);
    try {
      let image = form.get("image");
      const imageFile = form.get("imageFile");
      if (imageFile instanceof File && imageFile.size > 0) {
        const uploadData = new FormData();
        uploadData.append("image", imageFile);
        const uploadResponse = await fetch("/api/uploads/images", { method: "POST", body: uploadData });
        const uploadResult = await uploadResponse.json();
        if (!uploadResponse.ok || !uploadResult.imageUrl) {
          throw new Error(uploadResult.message || "Image upload failed.");
        }
        image = uploadResult.imageUrl;
      }

      const changes = Object.fromEntries(form);
      delete changes.imageFile;
      changes.image = image;
      await apiFetch("/api/profile", { method: "PATCH", body: JSON.stringify(changes) });
      await refetch();
      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(error.message || "Could not update profile.");
    } finally {
      setSaving(false);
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
          <label><span>Choose a photo from your device <small>Uploaded to ImgBB when you save</small></span><input name="imageFile" type="file" accept="image/*" /></label>
          {role === "vendor" && <label><span>Business name</span><input name="businessName" value={businessName} onChange={(event) => setBusinessName(event.target.value)} placeholder="Your restaurant name" /></label>}
          <button className="button dark-button" type="submit" disabled={saving}>{saving ? "Uploading and saving..." : "Save changes"}</button>
        </form>
      </div>
    </DashboardShell>
  );
}
