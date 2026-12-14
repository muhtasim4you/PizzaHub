"use client";
import { useState } from "react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { menuItems } from "@/data/menu";

export default function VendorMenuPage() {
  const [items, setItems] = useState(menuItems.slice(0,4));
  function remove(id) { setItems(items.filter((item) => item.id !== id)); toast.success("Menu item deleted."); }
  function toggle(item) { setItems(items.map((entry) => entry.id === item.id ? {...entry,status:entry.status==="inactive"?"approved":"inactive"}:entry)); toast.success("Availability updated."); }
  return <DashboardShell role="vendor" title="My Menu Items"><section className="dash-panel"><div className="panel-heading"><h2>Published menu</h2><a href="/dashboard/vendor/add" className="small-primary">+ Add item</a></div><div className="table-wrap"><table><thead><tr><th>Item</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>{items.map((item)=><tr key={item.id}><td><div className="table-item"><img src={item.images[0]} alt="" /><strong>{item.name}</strong></div></td><td>${item.price.toFixed(2)}</td><td><span className={`status ${item.status==="inactive"?"cancelled":item.status}`}>{item.status}</span></td><td><div className="row-actions"><button onClick={()=>toggle(item)}>{item.status==="inactive"?"Activate":"Deactivate"}</button><button className="danger" onClick={()=>remove(item.id)}>Delete</button></div></td></tr>)}</tbody></table></div></section></DashboardShell>;
}
