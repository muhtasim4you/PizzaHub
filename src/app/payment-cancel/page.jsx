import Link from "next/link";
import { CircleX } from "lucide-react";
export default function PaymentCancel() { return <div className="payment-result"><CircleX /><p className="eyebrow">Payment cancelled</p><h1>No changes were made</h1><p>You can safely return and upgrade whenever you are ready.</p><Link href="/dashboard/vendor/subscription" className="button dark-button">Return to subscription</Link></div>; }
