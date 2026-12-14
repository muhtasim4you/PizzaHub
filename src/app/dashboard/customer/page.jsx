"use client";
import DashboardShell from "@/components/DashboardShell";
import { CheckCircle2, Clock3, PackageX, ShoppingBag } from "lucide-react";

export default function CustomerOverview(){
 const stats=[["Total orders","9",ShoppingBag],["Pending","3",Clock3],["Accepted","5",CheckCircle2],["Rejected","1",PackageX]];
 return <DashboardShell role="customer" title="Customer Overview"><div className="stats-grid">{stats.map(([l,v,I])=><article className="stat-card" key={l}><span><I/></span><div><small>{l}</small><strong>{v}</strong></div></article>)}</div><section className="dash-panel"><div className="panel-heading"><h2>Recent orders</h2><a href="/dashboard/customer/orders">View all</a></div><div className="table-wrap"><table><thead><tr><th>Item</th><th>Vendor</th><th>Delivery</th><th>Status</th></tr></thead><tbody><tr><td><div className="table-item"><img src="https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=100" alt="" /><strong>Smoked Truffle Margherita</strong></div></td><td>Ember &amp; Dough</td><td>Dec 18, 2026</td><td><span className="status pending">Pending</span></td></tr></tbody></table></div></section></DashboardShell>;
}
