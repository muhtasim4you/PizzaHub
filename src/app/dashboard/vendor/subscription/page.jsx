"use client";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

export default function SubscriptionPage(){
 async function upgrade(){try{const data=await apiFetch("/api/subscription/checkout",{method:"POST"});if(data?.url)window.location.assign(data.url);else toast.info("Connect the Stripe backend to enable checkout.");}catch(error){toast.error(error.message);}}
 return <DashboardShell role="vendor" title="Subscription"><div className="plan-grid"><article className="plan-card"><p>Free</p><h2>$0 <small>/ forever</small></h2><ul><li>Up to 3 active menu items</li><li>Basic vendor dashboard</li><li>Customer order management</li></ul><button className="button plan-current" disabled>Current plan</button></article><article className="plan-card premium-plan"><span className="recommended">Most popular</span><p>Premium</p><h2>$19 <small>/ month</small></h2><ul><li>Unlimited active menu items</li><li>Premium vendor badge</li><li>Featured homepage placement</li><li>Full order management</li></ul><button className="button dark-button" onClick={upgrade}>Upgrade to Premium</button></article></div></DashboardShell>;
}
