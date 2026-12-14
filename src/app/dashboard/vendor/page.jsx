"use client";
import DashboardShell from "@/components/DashboardShell";
import { Box, CheckCircle2, Clock3, Crown, Utensils } from "lucide-react";

export default function VendorOverview() {
  const stats = [
    ["Menu items", "8", Utensils], ["Active items", "5", CheckCircle2], ["Pending orders", "3", Clock3], ["Accepted orders", "12", Box], ["Subscription", "Free", Crown],
  ];
  return <DashboardShell role="vendor" title="Vendor Overview"><div className="stats-grid">{stats.map(([label,value,Icon]) => <article className="stat-card" key={label}><span><Icon /></span><div><small>{label}</small><strong>{value}</strong></div></article>)}</div><div className="dash-grid"><section className="dash-panel"><div className="panel-heading"><h2>Recent orders</h2><a href="/dashboard/vendor/orders">View all</a></div><div className="table-wrap"><table><thead><tr><th>Customer</th><th>Item</th><th>Date</th><th>Status</th></tr></thead><tbody><tr><td>Olivia Martin</td><td>Napoli Classic</td><td>Dec 18</td><td><span className="status pending">Pending</span></td></tr><tr><td>James Wilson</td><td>Garden Club</td><td>Dec 19</td><td><span className="status accepted">Accepted</span></td></tr></tbody></table></div></section><section className="dash-panel chart-card"><h2>Weekly orders</h2><div className="bar-chart"><span style={{height:"38%"}}/><span style={{height:"62%"}}/><span style={{height:"48%"}}/><span style={{height:"78%"}}/><span style={{height:"92%"}}/><span style={{height:"68%"}}/><span style={{height:"82%"}}/></div></section></div></DashboardShell>;
}
