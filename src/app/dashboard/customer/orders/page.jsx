"use client";
import { useState } from "react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { menuItems } from "@/data/menu";

export default function CustomerOrders(){
 const [orders,setOrders]=useState([{id:"1",item:menuItems[0],date:"Dec 18, 2026",address:"42 Garden Street",status:"pending"},{id:"2",item:menuItems[1],date:"Dec 12, 2026",address:"42 Garden Street",status:"accepted"}]);
 function cancel(id){setOrders(orders.map(o=>o.id===id?{...o,status:"cancelled"}:o));toast.success("Order cancelled.");}
 return <DashboardShell role="customer" title="My Orders"><section className="dash-panel"><div className="panel-heading"><h2>Order history</h2></div><div className="customer-orders">{orders.map(order=><article key={order.id}><img src={order.item.images[0]} alt="" /><div className="order-main"><h3>{order.item.name}</h3><p>{order.item.vendor} · <span>{order.address}</span></p><small>Requested for {order.date}</small></div><span className={`status ${order.status}`}>{order.status}</span>{order.status==="pending"&&<button className="danger-outline" onClick={()=>cancel(order.id)}>Cancel</button>}</article>)}</div></section></DashboardShell>;
}
