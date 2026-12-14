import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
export default function PaymentSuccess() { return <div className="payment-result"><CheckCircle2 /><p className="eyebrow">Payment confirmed</p><h1>Your Premium kitchen is ready</h1><p>Stripe verification has been completed by the server.</p><Link href="/dashboard/vendor" className="button dark-button">Go to vendor dashboard</Link></div>; }
