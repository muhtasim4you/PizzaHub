"use client";
import { useState } from "react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";

export default function VendorOrdersPage(){
 const [orders,setOrders]=useState([{id:"1",customer:"Olivia Martin",item:"Napoli Classic",date:"Dec 18, 2026",address:"42 Garden Street",message:"No onions, please.",status:"pending"},{id:"2",customer:"James Wilson",item:"Garden Club",date:"Dec 19, 2026",address:"8 Riverside Road",message:"Extra basil.",status:"accepted"}]);
 function update(id,status){setOrders(orders.map(o=>o.id===id?{...o,status}:o));toast.success(`Order ${status}.`);}
 return <DashboardShell role="vendor" title="Customer Orders"><section className="dash-panel"><div className="panel-heading"><h2>Incoming orders</h2></div><div className="order-list">{orders.map(order=><article className="order-row" key={order.id}><div><small>Customer</small><strong>{order.customer}</strong></div><div><small>Item</small><strong>{order.item}</strong></div><div><small>Delivery</small><strong>{order.date}</strong><span>{order.address}</span></div><div><small>Message</small><strong>{order.message}</strong></div><div><span className={`status ${order.status}`}>{order.status}</span>{order.status==="pending"&&<div className="row-actions"><button onClick={()=>update(order.id,"accepted")}>Accept</button><button className="danger" onClick={()=>update(order.id,"rejected")}>Reject</button></div>}</div></article>)}</div></section></DashboardShell>;
}
