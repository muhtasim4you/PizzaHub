"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import MenuCard from "@/components/MenuCard";
import { categories, menuItems } from "@/data/menu";
import { apiFetch } from "@/lib/api";

export default function MenuPage() {
  const params = useSearchParams();
  const [items, setItems] = useState(menuItems);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(params.get("category") || "");
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("featured");

  useEffect(() => {
    let active = true;
    apiFetch("/api/menu")
      .then((data) => { if (active && Array.isArray(data?.items)) setItems(data.items); })
      .finally(() => { if (active) setLoading(false); })
      .catch(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const result = items.filter((item) =>
      (!search || item.name.toLowerCase().includes(search.toLowerCase())) &&
      (!category || item.category === category) &&
      (!location || item.location === location)
    );
    if (sort === "price-low") return [...result].sort((a, b) => a.price - b.price);
    if (sort === "price-high") return [...result].sort((a, b) => b.price - a.price);
    return result;
  }, [items, search, category, location, sort]);

  const locations = [...new Set(items.map((item) => item.location))];

  return (
    <section className="browse-page">
      <div className="browse-header">
        <div className="container">
          <p className="eyebrow light">Find your next favorite</p>
          <h1>Browse the menu</h1>
          <p>Local favorites, neighborhood classics and something new.</p>
        </div>
      </div>
      <div className="container browse-content">
        <aside className="filter-panel">
          <div className="filter-title"><SlidersHorizontal size={18} /><span>Filter menu</span></div>
          <label className="filter-search"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search pizzas..." /></label>
          <label>Category<select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>Location<select value={location} onChange={(e) => setLocation(e.target.value)}><option value="">All locations</option>{locations.map((l) => <option key={l}>{l}</option>)}</select></label>
          <label>Sort by<select value={sort} onChange={(e) => setSort(e.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
          <button className="clear-filter" onClick={() => { setSearch(""); setCategory(""); setLocation(""); setSort("featured"); }}>Clear filters</button>
        </aside>
        <div className="browse-results">
          <div className="result-count"><span>{filtered.length} items</span></div>
          {loading ? (
            <div className="menu-grid"><div className="skeleton-card" /><div className="skeleton-card" /><div className="skeleton-card" /></div>
          ) : filtered.length ? (
            <div className="menu-grid">{filtered.map((item) => <MenuCard item={item} key={item.id} />)}</div>
          ) : (
            <div className="empty-state"><Search size={32} /><h2>No pizzas found</h2><p>Try another name, category or location.</p></div>
          )}
        </div>
      </div>
    </section>
  );
}
