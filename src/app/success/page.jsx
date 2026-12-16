"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, CircleX, Clock3 } from "lucide-react";
import { checkoutVerify } from "@/lib/payment";

function CheckoutResult() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [status, setStatus] = useState("checking");
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    if (!sessionId) {
      setError("Stripe did not provide a checkout session ID.");
      setStatus("error");
      return () => {
        active = false;
      };
    }

    async function verifyPayment() {
      setStatus("checking");
      setError("");
      try {
        for (let attempt = 0; attempt < 6; attempt += 1) {
          if (!active) return;
          const result = await checkoutVerify(sessionId);
          if (!active) return;
          if (result?.success) {
            setStatus("complete");
            return;
          }
          if (!result?.pending) {
            throw new Error(result?.message || "Stripe has not confirmed this subscription.");
          }
          if (attempt < 5) {
            await new Promise((resolve) => setTimeout(resolve, 2000));
          }
        }
        if (active) setStatus("pending");
      } catch (requestError) {
        if (active) {
          setError(requestError.message || "Could not verify the payment.");
          setStatus("error");
        }
      }
    }

    verifyPayment();

    return () => {
      active = false;
    };
  }, [sessionId, retry]);

  const complete = status === "complete";
  const checking = status === "checking";
  const pending = status === "pending";

  return (
    <div className="payment-result">
      {complete ? <CheckCircle2 /> : checking || pending ? <Clock3 /> : <CircleX />}
      <p className="eyebrow">{complete ? "Payment confirmed" : checking ? "Verifying payment" : pending ? "Payment processing" : "Payment not verified"}</p>
      <h1>{complete ? "Your Premium kitchen is ready" : checking ? "We’re confirming your subscription" : pending ? "Your payment is still processing" : "We couldn’t verify the subscription"}</h1>
      <p>{complete ? "Premium features are now active for your restaurant." : checking ? "Please wait while we confirm your Stripe subscription." : pending ? "Stripe has not confirmed the payment yet. Premium will activate once it does." : error}</p>
      {(pending || status === "error") && (
        <button className="button dark-button" type="button" onClick={() => setRetry((count) => count + 1)}>
          Check payment again
        </button>
      )}
      <Link href={complete ? "/dashboard/vendor" : "/dashboard/vendor/subscription"} className="button dark-button">
        {complete ? "Go to vendor dashboard" : "Return to subscription"}
      </Link>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="payment-result"><Clock3 /><p>Verifying payment...</p></div>}>
      <CheckoutResult />
    </Suspense>
  );
}