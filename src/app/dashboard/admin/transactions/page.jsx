"use client";
import DashboardShell from "@/components/DashboardShell";
export default function Transactions(){
 const rows=[["Ember & Dough","Premium","$19.00","Paid","Dec 12, 2026"],["Casa Napoli","Premium","$19.00","Paid","Dec 9, 2026"],["Green Oven","Premium","$19.00","Paid","Nov 28, 2026"]];
 return <DashboardShell role="admin" title="Transactions"><section className="dash-panel"><div className="panel-heading"><h2>Payment history</h2></div><div className="table-wrap"><table><thead><tr><th>Vendor</th><th>Plan</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{j===3?<span className="status accepted">{c}</span>:c}</td>)}</tr>)}</tbody></table></div></section></DashboardShell>;
}
