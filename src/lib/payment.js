import { apiFetch } from "@/lib/api";

export const checkoutVerify = async (sessionId) => {
    return apiFetch("/payments/checkout-verify", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
        authenticated: true,
    });
};
