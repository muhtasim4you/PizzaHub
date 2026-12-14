"use client";
import DashboardShell from "@/components/DashboardShell";
import { Package, ShoppingBag, Users, Utensils, Clock3 } from "lucide-react";
export default function AdminOverview(){
 const stats=[["Users","248",Users],["Vendors","42",StoreIcon],["Customers","206",Users],["Menu items","186",Utensils],["Pending","14",Clock3],["Transactions","96",ShoppingBag]];
 return <DashboardShell role="admin" title="Admin Overview"><div className="stats-grid admin-stats">{stats.map(([l,v,I])=><article className="stat-card" key={l}><span><I/></span><div><small>{l}</small><strong>{v}</strong></div></article>)}</div><div className="dash-grid"><section className="dash-panel chart-card"><h2>Platform activity</h2><div className="bar-chart"><span style={{height:"45%"}}/><span style={{height:"58%"}}/><span style={{height:"72%"}}/><span style={{height:"54%"}}/><span style={{height:"85%"}}/><span style={{height:"76%"}}/><span style={{height:"94%"}}/></div></section><section className="dash-panel"><h2>Needs review</h2><div className="review-list"><p><strong>14</strong><span>Menu items waiting</span></p><p><strong>3</strong><span>Vendor applications</span></p><p><strong>96</strong><span>Completed payments</span></p></div></section></div></DashboardShell>;
}
function StoreIcon(){return <Package/>}
