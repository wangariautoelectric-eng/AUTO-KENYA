import { useMemo, useState } from "react";
import { Search, MapPin, Menu, X, ArrowRight, ShieldCheck, Truck, BadgeCheck, SlidersHorizontal, ChevronDown, Bolt, Store, LayoutDashboard } from "lucide-react";
import { categories, products, type Product } from "./data";
import { isSupabaseConfigured } from "./lib/supabase";

type View = "market" | "shops" | "seller" | "admin";

function money(value: number) {
  return new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 }).format(value);
}

export default function App() {
  const [view, setView] = useState<View>("market");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All parts");
  const [selected, setSelected] = useState<Product | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [orderProduct, setOrderProduct] = useState<Product | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [orderSent, setOrderSent] = useState(false);

  const filtered = useMemo(() => products.filter(p => {
    const matchesCategory = category === "All parts" || p.category === category;
    const haystack = `${p.name} ${p.category} ${p.vehicle} ${p.shop} ${p.location}`.toLowerCase();
    return matchesCategory && haystack.includes(query.toLowerCase());
  }), [query, category]);

  const startOrder = (p: Product) => { setOrderProduct(p); setOrderSent(false); setSelected(null); };

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" onClick={e => { e.preventDefault(); setView("market"); }}>
        <span className="brand-mark"><Bolt size={22} fill="currentColor" /></span>
        <span>AUTO<span className="brand-blue">KENYA</span><small>THE SPARE PARTS MARKETPLACE</small></span>
      </a>
      <nav className="desktop-nav">
        <button className={view === "market" ? "nav-link active" : "nav-link"} onClick={() => setView("market")}>Marketplace</button>
        <button className={view === "shops" ? "nav-link active" : "nav-link"} onClick={() => setView("shops")}>Shops</button>
        <button className={view === "seller" ? "nav-link active" : "nav-link"} onClick={() => setView("seller")}>Seller portal</button>
      </nav>
      <div className="top-actions">
        <button className="location-button"><MapPin size={15}/> Kenya <ChevronDown size={14}/></button>
        <button className="sign-in" onClick={() => setView("seller")}>Sign in</button>
        <button className="mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu ? <X/> : <Menu/>}</button>
      </div>
    </header>
    {mobileMenu && <div className="mobile-menu"><button onClick={() => {setView("market");setMobileMenu(false)}}>Marketplace</button><button onClick={() => {setView("shops");setMobileMenu(false)}}>Shops</button><button onClick={() => {setView("seller");setMobileMenu(false)}}>Seller portal</button></div>}

    {view === "market" && <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse"/> KENYA'S CURATED AUTO PARTS DIRECTORY</div>
          <h1>The right part.<br/><em>Without the runaround.</em></h1>
          <p>Discover spare parts from approved shops across Kenya. Compare options, contact sellers and get your vehicle moving.</p>
          <div className="hero-search">
            <Search size={20}/>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search a part, vehicle or shop..." />
            <button onClick={() => document.getElementById("catalogue")?.scrollIntoView({behavior:"smooth"})}>Search <ArrowRight size={16}/></button>
          </div>
          <div className="hero-trust"><span><ShieldCheck size={16}/> Approved sellers</span><span><BadgeCheck size={16}/> Seller-direct orders</span><span><Truck size={16}/> Nationwide reach</span></div>
        </div>
        <div className="hero-art">
          <div className="art-grid"/>
          <div className="art-circle"><div className="art-ring"/><div className="art-core"><Bolt size={74} strokeWidth={1.2}/></div></div>
          <div className="floating-tag tag-top"><span className="tag-dot"/> VERIFIED SELLER</div>
          <div className="floating-tag tag-bottom"><strong>01</strong><span>Find your part<br/>with confidence</span></div>
          <div className="hero-caption">BUILT FOR THE KENYAN<br/>AUTOMOTIVE COMMUNITY</div>
        </div>
      </section>
      <section className="stats-strip"><div><strong>Curated</strong><span>Approved shops only</span></div><div><strong>Nationwide</strong><span>Shop across counties</span></div><div><strong>Direct</strong><span>Pay sellers directly</span></div><div><strong>Transparent</strong><span>Compare available options</span></div></section>

      <main className="main-content" id="catalogue">
        <div className="section-heading"><div><div className="eyebrow dark">BROWSE BY CATEGORY</div><h2>What are you looking for?</h2></div><button className="text-link" onClick={() => {setCategory("All parts");setQuery("")}}>View all categories <ArrowRight size={16}/></button></div>
        <div className="category-grid">{categories.map(c => <button key={c.name} className={`category-card ${category === c.name ? "chosen" : ""}`} onClick={() => setCategory(category === c.name ? "All parts" : c.name)}><span className="category-icon">{c.icon}</span><strong>{c.name}</strong><small>{c.detail}</small><ArrowRight className="category-arrow" size={17}/></button>)}</div>
        <div className="product-heading"><div><div className="eyebrow dark">THE MARKETPLACE</div><h2>Parts worth a closer look</h2><p>Listings shown are sample content until sellers are onboarded.</p></div><button className="filter-button"><SlidersHorizontal size={16}/> Filters</button></div>
        <div className="filter-row"><button className={category === "All parts" ? "chip selected" : "chip"} onClick={() => setCategory("All parts")}>All parts</button>{categories.map(c => <button key={c.name} className={category === c.name ? "chip selected" : "chip"} onClick={() => setCategory(c.name)}>{c.name}</button>)}</div>
        <div className="product-grid">{filtered.map(p => <ProductCard key={p.id} product={p} onSelect={() => setSelected(p)}/>)}{filtered.length === 0 && <div className="empty-state">No matching listings. Try another search or category.</div>}</div>
      </main>
    </>}

    {view === "shops" && <main className="portal-page"><div className="eyebrow dark">OUR SELLER NETWORK</div><h1>Approved shops.<br/><em>Closer to your next fix.</em></h1><p className="portal-intro">Auto Kenya is designed to bring selected spare-parts businesses together in one searchable marketplace. Seller availability and shop profiles will appear here as onboarding begins.</p><div className="shop-placeholder"><Store size={34}/><h3>Seller directory is being prepared</h3><p>We're building a network of trusted automotive spare-parts shops across Kenya.</p><button className="primary-button" onClick={() => setView("seller")}>I'm a seller <ArrowRight size={16}/></button></div></main>}

    {(view === "seller" || view === "admin") && <main className="portal-page"><div className="eyebrow dark">AUTO KENYA PORTAL</div><h1>{view === "admin" ? "Admin workspace" : "Grow your shop's reach."}</h1><p className="portal-intro">The secure seller and administrator workspaces will be activated after we connect Supabase authentication and permissions.</p><div className="portal-grid"><div className="portal-card"><Store/><h3>Seller workspace</h3><p>Manage your shop profile, product listings, photos, prices and incoming orders.</p><span className="status-pill">Setup pending</span></div><div className="portal-card"><LayoutDashboard/><h3>Admin workspace</h3><p>Approve shops, manage categories, control seller capacity and oversee the marketplace.</p><span className="status-pill">Setup pending</span></div></div><div className="setup-note"><ShieldCheck size={19}/><div><strong>Secure access comes next</strong><p>We will configure role-based access and database security before enabling real seller or admin accounts.</p></div></div></main>}

    <footer><div className="footer-brand"><span className="brand-mark"><Bolt size={19} fill="currentColor"/></span><strong>AUTO<span className="brand-blue">KENYA</span></strong></div><span>Find the part. Connect with the seller. Get moving.</span><span>© 2026 Auto Kenya</span></footer>

    {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><div className="product-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)}><X/></button><img src={selected.image} alt={selected.name}/><div className="modal-body"><span className="mini-label">{selected.category} · {selected.condition}</span><h2>{selected.name}</h2><div className="modal-price">{money(selected.price)}</div><p><strong>Vehicle:</strong> {selected.vehicle}</p><p><strong>Seller:</strong> {selected.shop}</p><p><strong>Location:</strong> {selected.location}</p><div className="warning-note">Confirm vehicle compatibility and final price with the seller before payment.</div><button className="primary-button full" onClick={() => startOrder(selected)}>Request this part <ArrowRight size={16}/></button></div></div></div>}

    {orderProduct && <div className="modal-backdrop" onClick={() => setOrderProduct(null)}><div className="order-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setOrderProduct(null)}><X/></button>{orderSent ? <div className="success-content"><div className="success-icon">✓</div><h2>Request prepared</h2><p>This demo has not sent an order. Once the marketplace backend is connected, the seller will receive your request and an order receipt will be generated.</p><button className="primary-button full" onClick={() => setOrderProduct(null)}>Close</button></div> : <><div className="eyebrow dark">SELLER-DIRECT ORDER REQUEST</div><h2>Request {orderProduct.name}</h2><p className="order-sub">Listed by {orderProduct.shop} · {money(orderProduct.price)} (indicative)</p><label>Your name<input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Full name"/></label><label>Phone number<input value={phone} onChange={e => setPhone(e.target.value)} placeholder="07xx xxx xxx"/></label><label>Vehicle details<input value={vehicle} onChange={e => setVehicle(e.target.value)} placeholder="Make, model, year and engine"/></label><div className="warning-note">You will pay the seller directly. Auto Kenya does not collect payment for this order.</div><button className="primary-button full" disabled={!customerName.trim() || !phone.trim() || !vehicle.trim()} onClick={() => setOrderSent(true)}>Continue <ArrowRight size={16}/></button></>}</div></div>}
    <div className="dev-indicator"><span className={isSupabaseConfigured ? "green-dot" : "amber-dot"}/>{isSupabaseConfigured ? "Supabase environment detected" : "Demo mode · backend not connected"}</div>
  </div>;
}

function ProductCard({ product, onSelect }: { product: Product; onSelect: () => void }) {
  return <article className="product-card"><button className="product-image" onClick={onSelect}><img src={product.image} alt={product.name}/>{product.featured && <span className="featured-label">FEATURED</span>}<span className="condition-label">{product.condition}</span></button><div className="product-info"><span className="product-category">{product.category}</span><button className="product-name" onClick={onSelect}>{product.name}</button><p className="vehicle-fit">{product.vehicle}</p><div className="product-price">{money(product.price)}</div><div className="seller-line"><span><Store size={13}/>{product.shop}</span><span><MapPin size={13}/>{product.location}</span></div><button className="view-product" onClick={onSelect}>View details <ArrowRight size={15}/></button></div></article>;
}