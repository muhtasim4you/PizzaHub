import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/server";

function getApiBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  if (process.env.NODE_ENV === "development") return "http://localhost:8000";
  throw new Error("NEXT_PUBLIC_API_URL must be configured for this deployment.");
}

export async function POST(request) {
  const session = await getUserSession();
  if (!session?.user) {
    return NextResponse.json({ message: "Sign in to upgrade your subscription." }, { status: 401 });
  }
  if (session.user.role !== "vendor") {
    return NextResponse.json({ message: "Only vendors can purchase Premium." }, { status: 403 });
  }

  const headers = new Headers();
  const cookie = request.headers.get("cookie");
  const authorization = request.headers.get("authorization");
  if (cookie) headers.set("cookie", cookie);
  if (authorization) headers.set("authorization", authorization);

  const apiBaseUrl = getApiBaseUrl();
  try {
    const response = await fetch(`${apiBaseUrl}/api/subscription/checkout`, {
      method: "POST",
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok) {
      return NextResponse.json(
        { message: result?.message || "Stripe could not start checkout." },
        { status: response.status },
      );
    }
    if (typeof result?.url !== "string") {
      return NextResponse.json({ message: "Stripe returned an invalid checkout URL." }, { status: 502 });
    }

    return NextResponse.json({ id: result.id, url: result.url }, { status: response.status });
  } catch {
    return NextResponse.json(
      { message: "Could not reach the payment service. Please try again." },
      { status: 502 },
    );
  }
}
