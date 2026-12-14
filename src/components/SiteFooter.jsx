import Link from "next/link";
import { Camera, MessageCircle, Mail, MapPin, Phone } from "lucide-react";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link href="/" className="brand footer-brand"><span className="brand-mark">P</span><span>PizzaHub</span></Link>
          <p>Neighborhood pizza, delivered from local ovens to your door.</p>
          <div className="social-row">
            <a href="#" aria-label="Instagram"><Camera size={18} /></a>
            <a href="#" aria-label="Community"><MessageCircle size={18} /></a>
            <a href="mailto:hello@pizzahub.com" aria-label="Email"><Mail size={18} /></a>
          </div>
        </div>
        <div>
          <h3>Explore</h3>
          <Link href="/">Home</Link>
          <Link href="/menu">Browse Menu</Link>
          <Link href="/sign-up">Become a Vendor</Link>
        </div>
        <div>
          <h3>Contact</h3>
          <p><MapPin size={16} /> 42 Artisan Avenue</p>
          <p><Phone size={16} /> +1 (555) 742-4242</p>
          <p><Mail size={16} /> hello@pizzahub.com</p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} PizzaHub</span>
        <span>Freshly baked. Thoughtfully delivered.</span>
      </div>
    </footer>
  );
}
