"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock3 } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function PaymentSuccess() {
  const [status, setStatus] = useState("checking");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function verifyPremium() {
      try {
        for (let attempt = 0; attempt < 5; attempt += 1) {
          const result = await apiFetch("/api/profile", { authenticated: true });
          if (!active) return;
          if (result?.user?.isPremium) {
            setStatus("active");
            return;
          }
          if (attempt < 4) {
            await new Promise((resolve) => setTimeout(resolve, 1500));
          }
        }
        if (active) setStatus("pending");
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
          setStatus("error");
        }
      }
    }

    verifyPremium();
    return () => {
      active = false;
    };
  }, []);

  const active = status === "active";

  return (
    <div className="payment-result">
      {active ? <CheckCircle2 /> : <Clock3 />}
      <p className="eyebrow">{active ? "Payment confirmed" : "Payment received"}</p>
      <h1>{active ? "Your Premium kitchen is ready" : "We’re verifying your subscription"}</h1>
      <p>
        {error ||
          (active
            ? "Premium features are active for your restaurant."
            : "Premium access will appear here after Stripe confirms the subscription.")}
      </p>
      <Link href="/dashboard/vendor" className="button dark-button">Go to vendor dashboard</Link>
    </div>
  );
}
