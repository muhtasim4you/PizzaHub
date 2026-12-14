"use client";
import { useState } from "react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { menuItems } from "@/data/menu";

export default function AdminMenu(){
 const [items,setItems]=useState([...menuItems,{...menuItems[0],id:"7",name:"Harvest Square",status:"pending"}]);
 function update(id,status){setItems(items.map(i=>i.id===id?{...i,status}:i));toast.success(`Menu item ${status}.`);}
 function remove(id){setItems(items.filter(i=>i.id!==id));toast.success("Menu item deleted.");}
 return <DashboardShell role="admin" title="Manage Menu Items"><section className="dash-panel"><div className="panel-heading"><h2>Submitted items</h2></div><div className="table-wrap"><table><thead><tr><th>Item</th><th>Vendor</th><th>Status</th><th>Actions</th></tr></thead><tbody>{items.map(item=><tr key={item.id}><td><div className="table-item"><img src={item.images[0]} alt="" /><strong>{item.name}</strong></div></td><td>{item.vendor}</td><td><span className={`status ${item.status==="pending"?"pending":item.status==="rejected"?"cancelled":"accepted"}`}>{item.status}</span></td><td><div className="row-actions">{item.status==="pending"&&<><button onClick={()=>update(item.id,"approved")}>Approve</button><button className="danger" onClick={()=>update(item.id,"rejected")}>Reject</button></>}<button className="danger" onClick={()=>remove(item.id)}>Delete</button></div></td></tr>)}</tbody></table></div></section></DashboardShell>;
}
