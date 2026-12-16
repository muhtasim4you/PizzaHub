"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

export default function SubscriptionPage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [upgrading, setUpgrading] = useState(false);
  const [managing, setManaging] = useState(false);

  useEffect(() => {
    let active = true;

    apiFetch("/api/profile", { authenticated: true })
      .then((data) => {
        if (active) setProfile(data?.user || null);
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

  async function upgrade() {
    setUpgrading(true);
    try {
      const response = await fetch("/api/checkout_sessions", { method: "POST" });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.message || "Could not start Stripe checkout.");
      }
      if (!data?.url) {
        throw new Error("Stripe did not return a checkout URL.");
      }
      window.location.assign(data.url);
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setUpgrading(false);
    }
  }

  async function manageSubscription() {
    setManaging(true);
    try {
      const data = await apiFetch("/api/subscription/portal", {
        method: "POST",
        authenticated: true,
      });
      if (!data?.url) {
        throw new Error("Stripe did not return a billing portal URL.");
      }
      window.location.assign(data.url);
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setManaging(false);
    }
  }

  const isPremium = profile?.isPremium === true;

  return (
    <DashboardShell role="vendor" title="Subscription">
      {loading ? (
        <div className="empty-state"><p>Loading subscription...</p></div>
      ) : error ? (
        <div className="empty-state" role="alert"><p>{error}</p></div>
      ) : (
        <>
          {profile?.subscriptionStatus && profile.subscriptionStatus !== "free" && (
            <p className="status-pill">Subscription status: {profile.subscriptionStatus}</p>
          )}
          <div className="plan-grid">
            <article className="plan-card">
              <p>Free</p>
              <h2>$0 <small>/ forever</small></h2>
              <ul>
                <li>Up to 3 active or pending menu items</li>
                <li>Basic vendor dashboard</li>
                <li>Customer order management</li>
              </ul>
              <button className="button plan-current" disabled>
                {isPremium ? "Free plan" : "Current plan"}
              </button>
            </article>
            <article className="plan-card premium-plan">
              <span className="recommended">Most popular</span>
              <p>Premium</p>
              <h2>$25 <small>/ month</small></h2>
              <ul>
                <li>Unlimited active menu items</li>
                <li>Premium vendor badge</li>
                <li>Featured homepage placement</li>
                <li>Full order management</li>
              </ul>
              <button
                className="button dark-button"
                disabled={isPremium || upgrading}
                onClick={upgrade}
              >
                {isPremium ? "Premium active" : upgrading ? "Opening checkout..." : "Upgrade to Premium"}
              </button>
              {isPremium && (
                <button
                  className="button plan-current"
                  disabled={managing}
                  onClick={manageSubscription}
                >
                  {managing ? "Opening billing..." : "Manage billing"}
                </button>
              )}
            </article>
          </div>
        </>
      )}
    </DashboardShell>
  );
}
