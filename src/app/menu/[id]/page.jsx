"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CalendarDays, MapPin, Star, X } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

export default function ItemDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [orderOpen, setOrderOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch(`/api/menu/${id}`)
      .then((data) => { if (data?.item) setItem(data.item); })
      .catch((error) => setLoadError(error.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function submitOrder(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const order = Object.fromEntries(new FormData(event.currentTarget));
      await apiFetch("/api/orders", {
        method: "POST",
        body: JSON.stringify({ ...order, itemId: item.id }),
      });
      toast.success("Order request sent to the kitchen.");
      setOrderOpen(false);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  function beginOrder() {
    if (!session?.user) {
      router.push(`/sign-in?callbackURL=/menu/${id}`);
      return;
    }
    if (session.user.role === "vendor" || session.user.role === "admin") {
      toast.error("Only customers can place pizza orders.");
      return;
    }
    setOrderOpen(true);
  }

  if (loading) return <div className="page-loader"><span className="spinner" />Loading menu item...</div>;
  if (!item) return <div className="error-page"><p className="eyebrow">Item unavailable</p><h1>This pizza could not be found</h1><p>{loadError || "This item is not available in the approved menu."}</p><button className="button dark-button" onClick={() => router.push("/menu")}>Back to menu</button></div>;

  return (
    <section className="detail-page">
      <div className="container detail-grid">
        <div className="detail-gallery"><img src={item.images[0]} alt={item.name} /></div>
        <div className="detail-copy">
          <p className="eyebrow">{item.category}</p>
          <h1>{item.name}</h1>
          <div className="detail-meta"><span className="detail-rating"><Star size={16} fill="currentColor" /> {item.rating || "New"} rating</span><span><MapPin size={16} /> {item.location}</span></div>
          <p className="detail-description">{item.description}</p>
          <div className="detail-vendor"><img src={item.vendorImage} alt="" /><div><small>Prepared by</small><strong>{item.vendor}</strong></div>{item.isPremium && <span className="premium-inline">Premium</span>}</div>
          <div className="detail-order"><div><small>Menu price</small><strong>${item.price.toFixed(2)}</strong></div><button className="button dark-button" onClick={beginOrder}>Order this pizza</button></div>
        </div>
      </div>

      {orderOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form className="order-modal" onSubmit={submitOrder}>
            <button type="button" className="modal-close" onClick={() => setOrderOpen(false)} aria-label="Close"><X /></button>
            <p className="eyebrow">Place an order</p><h2>{item.name}</h2>
            <label><span>Delivery date</span><div className="input-icon"><CalendarDays size={17} /><input name="deliveryDate" type="date" required /></div></label>
            <label><span>Delivery address</span><textarea name="deliveryAddress" placeholder="Street, area and landmark" required /></label>
            <label><span>Special instructions <small>optional</small></span><textarea name="message" placeholder="Anything the kitchen should know?" /></label>
            <button className="button dark-button modal-submit" disabled={submitting}>{submitting ? "Sending..." : "Confirm order request"}</button>
          </form>
        </div>
      )}
    </section>
  );
}
