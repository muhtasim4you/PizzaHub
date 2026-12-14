"use client";
import { useState } from "react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";

export default function ManageUsers(){
 const [query,setQuery]=useState("");const [role,setRole]=useState("");
 const [users,setUsers]=useState([{id:"1",name:"Olivia Martin",email:"olivia@example.com",role:"customer",blocked:false},{id:"2",name:"Ember & Dough",email:"ember@example.com",role:"vendor",blocked:false},{id:"3",name:"Green Oven",email:"green@example.com",role:"vendor",blocked:true}]);
 function toggle(user){setUsers(users.map(u=>u.id===user.id?{...u,blocked:!u.blocked}:u));toast.success(user.blocked?"User unblocked.":"User blocked.");}
 const filtered=users.filter(u=>(!query||`${u.name} ${u.email}`.toLowerCase().includes(query.toLowerCase()))&&(!role||u.role===role));
 return <DashboardShell role="admin" title="Manage Users"><section className="dash-panel"><div className="table-toolbar"><label><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search name or email" /></label><select value={role} onChange={e=>setRole(e.target.value)}><option value="">All roles</option><option>customer</option><option>vendor</option><option>admin</option></select></div><div className="table-wrap"><table><thead><tr><th>User</th><th>Role</th><th>Status</th><th>Action</th></tr></thead><tbody>{filtered.map(u=><tr key={u.id}><td><strong>{u.name}</strong><small className="table-email">{u.email}</small></td><td><span className="role-chip">{u.role}</span></td><td><span className={`status ${u.blocked?"cancelled":"accepted"}`}>{u.blocked?"Blocked":"Active"}</span></td><td><button className={u.blocked?"row-button":"row-button danger"} onClick={()=>toggle(u)}>{u.blocked?"Unblock":"Block"}</button></td></tr>)}</tbody></table></div></section></DashboardShell>;
}
