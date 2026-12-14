"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import MenuCard from "@/components/MenuCard";
import { categories } from "@/data/menu";
import { apiFetch } from "@/lib/api";

export default function MenuPage() {
  const params = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(params.get("search") || "");
  const [category, setCategory] = useState(params.get("category") || "");
  const [location, setLocation] = useState(params.get("location") || "");
  const [sort, setSort] = useState(
    params.get("sort") === "price-asc"
      ? "price-low"
      : params.get("sort") === "price-desc"
        ? "price-high"
        : "featured",
  );
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      const query = new URLSearchParams();
      if (search.trim()) query.set("search", search.trim());
      if (category) query.set("category", category);
      if (location) query.set("location", location);
      if (sort === "price-low") query.set("sort", "price-asc");
      if (sort === "price-high") query.set("sort", "price-desc");

      setLoading(true);
      setError("");
      apiFetch(`/api/menu${query.size ? `?${query}` : ""}`, { signal: controller.signal })
        .then((data) => setItems(Array.isArray(data?.items) ? data.items : []))
        .catch((requestError) => {
          if (requestError.name !== "AbortError") setError(requestError.message);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, location, sort]);

  const locations = [...new Set(items.map((item) => item.location).filter(Boolean))];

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
          <div className="result-count"><span>{items.length} items</span></div>
          {loading ? (
            <div className="menu-grid"><div className="skeleton-card" /><div className="skeleton-card" /><div className="skeleton-card" /></div>
          ) : error ? (
            <div className="empty-state"><h2>Could not load the menu</h2><p>{error}</p></div>
          ) : items.length ? (
            <div className="menu-grid">{items.map((item) => <MenuCard item={item} key={item.id} />)}</div>
          ) : (
            <div className="empty-state"><Search size={32} /><h2>No pizzas found</h2><p>Try another name, category or location.</p></div>
          )}
        </div>
      </div>
    </section>
  );
}
