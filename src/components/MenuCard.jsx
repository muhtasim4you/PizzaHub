"use client";

import Link from "next/link";
import { MapPin, Star } from "lucide-react";

export default function MenuCard({ item }) {
  return (
    <article className="menu-card">
      <Link href={`/menu/${item.id}`} className="menu-card-image">
        <img src={item.images[0]} alt={item.name} />
        {item.isPremium && <span className="premium-badge">Premium</span>}
        <span className="card-category">{item.category}</span>
      </Link>
      <div className="menu-card-body">
        <div className="menu-card-title">
          <h3><Link href={`/menu/${item.id}`}>{item.name}</Link></h3>
          <span className="price">${item.price.toFixed(2)}</span>
        </div>
        <p className="menu-location"><MapPin size={15} /> {item.location}</p>
        <div className="vendor-row">
          <div className="vendor">
            <img src={item.vendorImage} alt="" />
            <span>{item.vendor}</span>
          </div>
          <span className="rating"><Star size={14} fill="currentColor" /> {item.rating}</span>
        </div>
        <Link href={`/menu/${item.id}`} className="card-button">View Details <span>→</span></Link>
      </div>
    </article>
  );
}
