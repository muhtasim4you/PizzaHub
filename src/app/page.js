"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Clock3, Leaf, ShieldCheck, Sparkles } from "lucide-react";
import MenuCard from "@/components/MenuCard";
import { categories } from "@/data/menu";
import { apiFetch } from "@/lib/api";

export default function HomePage() {
  const [featuredItems, setFeaturedItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch("/api/menu")
      .then((data) => {
        if (active) setFeaturedItems((data?.items || []).slice(0, 6));
      })
      .catch((error) => {
        if (active) setMenuError(error.message);
      })
      .finally(() => {
        if (active) setMenuLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-overlay" />
        <div className="container hero-content">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65 }}>
            <p className="eyebrow light">Neighborhood ovens, nationwide cravings</p>
            <h1>Hot &amp; fresh pizza<br />delivered to your door.</h1>
            <p className="hero-copy">Discover standout local kitchens and order the slice you have been dreaming about.</p>
            <Link href="/menu" className="button hero-button">Explore Pizza Menu <ArrowRight size={18} /></Link>
          </motion.div>
        </div>
      </section>

      <section className="section featured-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Chef’s picks</p>
              <h2>Featured from local kitchens</h2>
            </div>
            <Link href="/menu" className="text-link">View full menu <ArrowRight size={16} /></Link>
          </div>
          {menuLoading ? (
            <div className="menu-grid"><div className="skeleton-card" /><div className="skeleton-card" /><div className="skeleton-card" /></div>
          ) : menuError ? (
            <div className="empty-state"><h2>Menu is temporarily unavailable</h2><p>{menuError}</p><Link className="text-link" href="/menu">Try browsing the menu <ArrowRight size={16} /></Link></div>
          ) : featuredItems.length ? (
            <div className="menu-grid">
              {featuredItems.map((item, index) => (
              <motion.div key={item.id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.06 }}>
                <MenuCard item={item} />
              </motion.div>
              ))}
            </div>
          ) : (
            <div className="empty-state"><h2>Fresh picks are on the way</h2><p>There are no approved menu items yet. Check back soon or explore local categories.</p></div>
          )}
        </div>
      </section>

      <section className="section category-section">
        <div className="container">
          <div className="section-heading centered">
            <div><p className="eyebrow">Find your craving</p><h2>Explore by category</h2></div>
          </div>
          <div className="category-grid">
            {categories.map((category, index) => (
              <Link href={`/menu?category=${encodeURIComponent(category)}`} className="category-card" key={category}>
                <span className="category-number">0{index + 1}</span>
                <span>{category}</span>
                <ArrowRight size={17} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section benefits-section">
        <div className="container">
          <div className="section-heading centered">
            <div><p className="eyebrow">The PizzaHub difference</p><h2>Why choose us?</h2></div>
          </div>
          <div className="benefit-grid">
            <article><span className="benefit-icon"><Leaf /></span><h3>Local &amp; fresh</h3><p>Every pie comes from an independent kitchen near you.</p></article>
            <article><span className="benefit-icon"><Clock3 /></span><h3>Quick delivery</h3><p>Clear timing and live order updates from oven to doorstep.</p></article>
            <article><span className="benefit-icon"><ShieldCheck /></span><h3>Quality checked</h3><p>Approved menus, verified vendors and transparent details.</p></article>
          </div>
        </div>
      </section>

      <section className="section story-section">
        <div className="container story-grid">
          <div className="story-image"><img src="https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=1200&q=85" alt="Fresh pizza being prepared" /></div>
          <motion.div className="story-copy" initial={{ opacity: 0, x: 24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <p className="eyebrow">Made for pizza people</p>
            <h2>Three steps to a better night in</h2>
            <div className="story-step"><span>01</span><div><h3>Find a favorite</h3><p>Browse local menus and filter for exactly what you crave.</p></div></div>
            <div className="story-step"><span>02</span><div><h3>Choose your delivery</h3><p>Set a date and address, then add a note for the kitchen.</p></div></div>
            <div className="story-step"><span>03</span><div><h3>Track every moment</h3><p>Follow your order from pending to the delivery doorstep.</p></div></div>
            <Link href="/menu" className="button dark-button">Start an order <Sparkles size={17} /></Link>
          </motion.div>
        </div>
      </section>
    </>
  );
}