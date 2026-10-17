import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Droplets, Eye, FlaskConical, Heart, Leaf, Menu, MessageCircle, Minus, Plus, Search, ShoppingBag, SlidersHorizontal, Sparkles, Sun, Trash2, Waves, X } from 'lucide-react';
import products from './data/products.json';
import { CART_KEY, cartLines, filterProducts, money, orderMessage, sanitizeCart, whatsappUrl } from './store.js';

const CATEGORIES = [
  { id: 'all', label: 'Todo el catálogo', short: 'Todos', Icon: Sparkles },
  { id: 'limpieza', label: 'Limpieza facial', short: 'Limpieza', Icon: Droplets },
  { id: 'hidratacion', label: 'Hidratación', short: 'Hidratación', Icon: Waves },
  { id: 'serums', label: 'Sérums y tratamientos', short: 'Sérums', Icon: FlaskConical },
  { id: 'ojos', label: 'Contorno de ojos', short: 'Ojos', Icon: Eye },
  { id: 'solar', label: 'Protección solar', short: 'Protección solar', Icon: Sun },
  { id: 'sets', label: 'Sets de cuidado', short: 'Sets', Icon: ShoppingBag },
  { id: 'corporal', label: 'Cuidado corporal', short: 'Corporal', Icon: Leaf },
  { id: 'capilar', label: 'Cuidado capilar', short: 'Capilar', Icon: Waves },
];
const INITIAL_FILTERS = { category: 'all', brand: 'all', collection: 'all', query: '', price: 'all', sort: 'featured' };
const CONTACT = whatsappUrl('¡Hola, Martinez Outlet! Me gustaría conocer más sobre sus productos de skincare y belleza.');

function Brand({ footer = false, onClick }) {
  return <a href="#inicio" className={`brand ${footer ? 'brand-footer' : ''}`} aria-label="Martinez Outlet, inicio" onClick={onClick}>
    <span className="brand-symbol"><img src="/assets/logo-martinez.png" alt="" width="1254" height="1254" /></span>
    <span className="brand-name">MARTINEZ<span>O U T L E T</span></span>
  </a>;
}

function Quantity({ quantity, setQuantity, name }) {
  return <div className="quantity-control">
    <button type="button" onClick={() => setQuantity(quantity - 1)} aria-label={`Disminuir cantidad de ${name}`}><Minus size={14} /></button>
    <span aria-label={`Cantidad: ${quantity}`}>{quantity}</span>
    <button type="button" disabled={quantity >= 99} onClick={() => setQuantity(quantity + 1)} aria-label={`Aumentar cantidad de ${name}`}><Plus size={14} /></button>
  </div>;
}

function ModalShell({ label, close, children, variant = '', focusKey }) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = requestAnimationFrame(() => ref.current?.querySelector('button, a, input, select')?.focus());
    const handleKey = (event) => {
      if (event.key === 'Escape') close();
      if (event.key !== 'Tab') return;
      const nodes = [...ref.current.querySelectorAll('a[href],button:not([disabled]),input,select,[tabindex="0"]')].filter((el) => el.getClientRects().length);
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', handleKey);
    return () => { cancelAnimationFrame(frame); document.body.style.overflow = original; document.removeEventListener('keydown', handleKey); previous?.focus(); };
  }, [focusKey]);
  return <div className={`modal-overlay ${variant}`} onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
    <section ref={ref} className="modal-panel" role="dialog" aria-modal="true" aria-label={label}>{children}</section>
  </div>;
}

export default function App() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [visibleCount, setVisibleCount] = useState(12);
  const [cart, setCart] = useState(() => {
    try { return sanitizeCart(JSON.parse(localStorage.getItem(CART_KEY) || '[]'), products); } catch { return []; }
  });
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const [detailQuantity, setDetailQuantity] = useState(1);
  const [mobileMenu, setMobileMenu] = useState(false);
  const toastTimer = useRef(null);
  const queryRef = useRef(null);
  const results = useMemo(() => filterProducts(products, filters), [filters]);
  const lines = useMemo(() => cartLines(cart, products), [cart]);
  const total = lines.reduce((sum, item) => sum + item.subtotal, 0);
  const count = lines.reduce((sum, item) => sum + item.quantity, 0);
  const activeCount = ['category', 'brand', 'collection', 'price'].filter((key) => filters[key] !== 'all').length;
  const selectedProduct = modal?.type === 'product' ? products.find((p) => p.id === modal.id) : null;
  const collections = [...new Set(products.map((p) => p.collection))].filter(Boolean).sort((a, b) => a.localeCompare(b, 'es'));

  useEffect(() => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* The cart remains usable without browser storage. */ } }, [cart]);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  function updateFilter(key, value) {
    setFilters((old) => ({ ...old, [key]: value })); setVisibleCount(12);
  }
  function resetFilters() { setFilters(INITIAL_FILTERS); setVisibleCount(12); }
  function chooseCategory(category, scroll = false) {
    updateFilter('category', category); setMobileMenu(false);
    if (scroll) requestAnimationFrame(() => document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' }));
  }
  function addToCart(product, amount = 1) {
    setCart((old) => sanitizeCart([...old, { id: product.id, quantity: amount }], products));
    setToast(`${product.name} se agregó a tu carrito`);
    clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(''), 2600);
  }
  function changeQuantity(id, quantity) {
    setCart((old) => quantity <= 0 ? old.filter((row) => row.id !== id) : old.map((row) => row.id === id ? { ...row, quantity: Math.min(99, quantity) } : row));
  }
  function openProduct(product) { setDetailQuantity(1); setModal({ type: 'product', id: product.id }); }

  const filterControls = <>
    <div className="filter-group"><div className="filter-heading">Categorías <span>{products.length}</span></div>
      <div className="category-options">{CATEGORIES.map(({ id, label }) => <button key={id} className={filters.category === id ? 'selected' : ''} onClick={() => chooseCategory(id)}>
        <span>{label}</span><small>{id === 'all' ? products.length : products.filter((p) => p.category === id).length}</small>
      </button>)}</div>
    </div>
    <div className="filter-group"><label className="filter-heading" htmlFor="brand-filter">Marca</label>
      <div className="select-wrap"><select id="brand-filter" value={filters.brand} onChange={(e) => updateFilter('brand', e.target.value)}><option value="all">Todas las marcas</option><option>Dr. Rashel</option></select><ChevronDown size={14} /></div>
    </div>
    <div className="filter-group"><label className="filter-heading" htmlFor="collection-filter">Línea de cuidado</label>
      <div className="select-wrap"><select id="collection-filter" value={filters.collection} onChange={(e) => updateFilter('collection', e.target.value)}><option value="all">Todas las líneas</option>{collections.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></div>
    </div>
    <fieldset className="filter-group price-options"><legend className="filter-heading">Precio</legend>
      {[['all', 'Todos los precios'], ['under25', 'Hasta S/ 25'], ['25to40', 'Más de S/ 25 hasta S/ 40'], ['over40', 'Más de S/ 40']].map(([value, label]) => <label key={value}><input type="radio" name="price" value={value} checked={filters.price === value} onChange={() => updateFilter('price', value)} /><span>{label}</span></label>)}
    </fieldset>
    {activeCount > 0 && <button className="clear-filters" onClick={resetFilters}><X size={14} /> Limpiar filtros</button>}
  </>;

  return <>
    <a className="skip-link" href="#catalogo">Ir al catálogo</a>
    <div className="announcement"><span>Un momento para ti. Una rutina que te encanta.</span><Heart size={12} /><span>Haz tu pedido por WhatsApp</span></div>
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Navegación principal"><a href="#catalogo" onClick={() => chooseCategory('all')}>Catálogo</a><a href="#categorias">Categorías</a><a href={CONTACT} target="_blank" rel="noopener noreferrer">Hablemos <ArrowUpRight size={13} /></a></nav>
        <div className="header-actions">
          <button className="icon-button header-search" aria-label="Buscar productos" onClick={() => { document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' }); queryRef.current?.focus({ preventScroll: true }); }}><Search size={21} /></button>
          <button className="cart-trigger" onClick={() => setModal({ type: 'cart' })} aria-label={`Abrir carrito, ${count} productos`}><ShoppingBag size={19} /><span className="cart-word">Mi carrito</span><span className="cart-count">{count}</span></button>
          <button className="icon-button mobile-menu-trigger" onClick={() => setMobileMenu((old) => !old)} aria-label="Abrir menú" aria-expanded={mobileMenu}>{mobileMenu ? <X /> : <Menu />}</button>
        </div>
      </div>
      {mobileMenu && <nav className="mobile-nav" aria-label="Navegación móvil"><a href="#catalogo" onClick={() => setMobileMenu(false)}>Ver catálogo</a><a href="#categorias" onClick={() => setMobileMenu(false)}>Explorar categorías</a><a href={CONTACT} target="_blank" rel="noopener noreferrer">Escríbenos por WhatsApp <ArrowUpRight size={16} /></a></nav>}
    </header>

    <main id="inicio">
      <section className="hero page-width" aria-labelledby="hero-title">
        <div className="hero-copy"><p className="eyebrow"><span /> TU DOSIS DIARIA DE CUIDADO</p>
          <h1 id="hero-title">Tu piel, tu<br /><em>mejor versión.</em></h1>
          <p className="hero-description">Skincare y belleza para ese momento que es solo tuyo. Descubre tus favoritos y arma una rutina a tu manera.</p>
          <div className="hero-actions"><a className="button button-primary" href="#catalogo">Explorar productos <ArrowUpRight size={18} /></a><a className="text-link" href={CONTACT} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} /> Te asesoramos</a></div>
          <div className="hero-caption"><span className="caption-icon"><ShoppingBag size={16} /></span><span>Elige tus favoritos.<br /><strong>Nos vemos en WhatsApp.</strong></span></div>
        </div>
        <div className="hero-visual"><div className="hero-image-container"><img className="hero-image" src="/assets/hero-moisturizers.png" alt="Cremas faciales Dr. Rashel de vitamina C, niacinamida, colágeno y ácido hialurónico" width="1312" height="1199" fetchPriority="high" /><div className="hero-image-label"><span>UN BÁSICO PARA TU RUTINA</span><strong>Hidratación que va contigo.</strong><button aria-label="Ver cremas hidratantes" onClick={() => chooseCategory('hidratacion', true)}><ArrowUpRight size={22} /></button></div></div><span className="hero-stamp">BEAUTY<br /><span>starts with you</span></span></div>
      </section>

      <div className="how-strip page-width"><span><Search size={18} /><strong>Descubre</strong> tus favoritos</span><i /><span><ShoppingBag size={18} /><strong>Arma</strong> tu carrito</span><i /><span><MessageCircle size={18} /><strong>Pídelo</strong> por WhatsApp</span></div>

      <section className="category-section page-width" id="categorias" aria-label="Explorar por categoría"><p className="eyebrow">ENCUENTRA TU RUTINA</p><div className="category-tabs" role="group" aria-label="Categorías de productos">{CATEGORIES.map(({ id, short, Icon }) => <button className={`category-tab ${filters.category === id ? 'active' : ''}`} key={id} onClick={() => chooseCategory(id, true)} aria-pressed={filters.category === id}><Icon size={21} strokeWidth={1.4} /><span>{short}</span></button>)}</div></section>

      <section className="catalog-section page-width" id="catalogo" aria-labelledby="catalog-title">
        <div className="catalog-heading"><div><p className="eyebrow">ELIGE LO QUE TE HACE BIEN</p><h2 id="catalog-title">Tus próximos <em>favoritos.</em></h2></div><p>Pequeños pasos.<br />Un momento para ti.</p></div>
        <div className="catalog-tools"><label className="catalog-search"><Search size={18} /><input ref={queryRef} type="search" value={filters.query} onChange={(e) => updateFilter('query', e.target.value)} placeholder="Busca un producto, ingrediente o línea…" aria-label="Buscar en el catálogo" />{filters.query && <button onClick={() => updateFilter('query', '')} aria-label="Limpiar búsqueda"><X size={16} /></button>}</label>
          <button className="filter-mobile-trigger" onClick={() => setModal({ type: 'filters' })}><SlidersHorizontal size={18} /> Filtros {activeCount > 0 && <span>{activeCount}</span>}</button>
          <div className="catalog-sort"><label htmlFor="sort">Ordenar por:</label><div className="select-wrap"><select id="sort" value={filters.sort} onChange={(e) => updateFilter('sort', e.target.value)}><option value="featured">Destacados</option><option value="price-asc">Menor precio</option><option value="price-desc">Mayor precio</option><option value="name">Nombre A–Z</option></select><ChevronDown size={14} /></div></div>
        </div>
        <div className="catalog-layout"><aside className="filters-sidebar" aria-label="Filtrar catálogo">{modal?.type !== 'filters' && filterControls}<div className="sidebar-note"><MessageCircle size={20} /><h3>¿Por dónde empezar?</h3><p>Te ayudamos a elegir tus favoritos.</p><a href={CONTACT} target="_blank" rel="noopener noreferrer">Conversemos <ArrowUpRight size={14} /></a></div></aside>
          <div className="catalog-results"><div className="results-summary" aria-live="polite"><span><strong>{results.length}</strong> productos {filters.category === 'all' ? 'para descubrir' : `en ${CATEGORIES.find((c) => c.id === filters.category)?.label.toLowerCase()}`}</span>{activeCount > 0 && <button onClick={resetFilters}>Ver todo <X size={12} /></button>}<small>Precios referenciales en soles</small></div>
            {results.length ? <><div className="product-grid">{results.slice(0, visibleCount).map((product) => <article className="product-card" key={product.id}>
              <button className="product-image-button" onClick={() => openProduct(product)} aria-label={`Ver ${product.name}`}><img src={product.image} alt={product.name} width="600" height="600" loading="lazy" decoding="async" />{product.featured && <span className="product-badge">Para tu rutina</span>}<span className="quick-view"><Plus size={17} /></span></button>
              <div className="product-info"><p className="product-brand">{product.brand}<span>{product.collection}</span></p><h3><button onClick={() => openProduct(product)}>{product.name}</button></h3><p className="product-volume">{product.volume}</p><div className="product-bottom"><span className="product-price">{money(product.price)}</span><button className="add-button" onClick={() => addToCart(product)} aria-label={`Agregar ${product.name} al carrito`}><Plus size={18} /><span>Agregar</span></button></div></div>
            </article>)}</div><div className="load-more"><p>Mostrando {Math.min(visibleCount, results.length)} de {results.length} productos</p>{visibleCount < results.length && <button className="button button-outline" onClick={() => setVisibleCount((old) => old + 12)}>Ver más productos <ArrowDown size={16} /></button>}</div></> : <div className="empty-results"><Search size={34} strokeWidth={1} /><h3>No encontramos ese favorito.</h3><p>Prueba otro nombre o cambia los filtros.</p><button className="button button-outline" onClick={resetFilters}>Ver todo el catálogo <ArrowRight size={16} /></button></div>}
          </div>
        </div>
      </section>

      <section className="contact-banner page-width"><div><span className="eyebrow">DE NUESTRO CATÁLOGO A TU RUTINA</span><h2>Elegir también puede<br />ser <em>tu momento.</em></h2><p>Arma tu carrito y conversemos por WhatsApp.<br />Te confirmamos disponibilidad y coordinamos tu pedido.</p></div><a className="button button-primary" href={CONTACT} target="_blank" rel="noopener noreferrer"><MessageCircle size={19} /> Hablemos de tus favoritos <ArrowUpRight size={17} /></a><span className="contact-decoration" aria-hidden="true">m.</span></section>
    </main>

    <footer className={`site-footer ${count ? 'with-cart-bar' : ''}`}><div className="footer-top page-width"><div><Brand footer /><p>Skincare, belleza y un momento para ti.</p></div><div><h3>Explora</h3><button onClick={() => chooseCategory('all', true)}>Todos los productos</button><button onClick={() => chooseCategory('sets', true)}>Sets de cuidado</button><button onClick={() => chooseCategory('solar', true)}>Protección solar</button></div><div><h3>Estamos cerca</h3><a href={CONTACT} target="_blank" rel="noopener noreferrer">WhatsApp <ArrowUpRight size={14} /></a><a href={CONTACT} target="_blank" rel="noopener noreferrer">+51 996 112 905</a><span className="footer-small">Coordinamos tu pedido contigo.</span></div></div><div className="footer-bottom page-width"><span>© 2026 Martinez Outlet</span><p>Precios referenciales. Disponibilidad y envío se confirman por WhatsApp.</p><span>Hecho para tu rutina <Heart size={12} /></span></div></footer>

    {count > 0 && !modal && <button className="mobile-cart-bar" onClick={() => setModal({ type: 'cart' })}><span><ShoppingBag size={19} />{count} {count === 1 ? 'producto' : 'productos'}<strong>{money(total)}</strong></span><span>Ver carrito <ArrowRight size={17} /></span></button>}
    {toast && <div className="cart-toast" role="status"><span><Check size={17} /></span><p>{toast}</p><button onClick={() => { setToast(''); setModal({ type: 'cart' }); }}>Ver carrito <ArrowRight size={14} /></button></div>}

    {modal?.type === 'cart' && <ModalShell label="Tu carrito de compras" close={() => setModal(null)} focusKey="cart" variant="drawer-overlay"><div className="drawer-header"><div><p className="eyebrow">TUS FAVORITOS, JUNTOS</p><h2>Mi carrito <span>({count})</span></h2></div><button className="close-modal" onClick={() => setModal(null)} aria-label="Cerrar carrito"><X size={22} /></button></div>
      {lines.length ? <><div className="cart-lines">{lines.map((item) => <article className="cart-line" key={item.id}><img src={item.image} alt={item.name} width="90" height="100" /><div className="cart-line-info"><span className="product-brand">{item.brand}</span><h3>{item.name}</h3><p>{item.volume}</p><span className="cart-unit-price">{money(item.price)} c/u</span><div className="cart-line-controls"><Quantity name={item.name} quantity={item.quantity} setQuantity={(q) => changeQuantity(item.id, q)} /><strong>{money(item.subtotal)}</strong></div></div><button className="remove-item" onClick={() => changeQuantity(item.id, 0)} aria-label={`Eliminar ${item.name} del carrito`}><Trash2 size={16} /></button></article>)}</div><div className="cart-footer"><div className="cart-total"><span>Total referencial</span><strong>{money(total)}</strong></div><p>El envío no está incluido. Confirmamos precios y disponibilidad al conversar.</p><a className="button button-primary whatsapp-checkout" href={whatsappUrl(orderMessage(lines))} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} /> Pedir por WhatsApp <ArrowUpRight size={17} /></a><button className="continue-shopping" onClick={() => setModal(null)}>Seguir explorando</button></div></> : <div className="cart-empty"><span><ShoppingBag size={44} strokeWidth={1} /></span><h3>Hay espacio para tus favoritos.</h3><p>Explora el catálogo y agrega los productos que te gustaría pedir.</p><button className="button button-primary" onClick={() => { setModal(null); document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' }); }}>Descubrir productos <ArrowRight size={17} /></button></div>}
    </ModalShell>}

    {modal?.type === 'filters' && <ModalShell label="Filtros de productos" close={() => setModal(null)} focusKey="filters" variant="drawer-overlay filter-overlay"><div className="drawer-header"><h2>Encuentra tu favorito</h2><button className="close-modal" onClick={() => setModal(null)} aria-label="Cerrar filtros"><X size={22} /></button></div><div className="mobile-filter-body">{filterControls}</div><div className="mobile-filter-footer"><button className="button button-primary" onClick={() => setModal(null)}>Ver {results.length} productos <ArrowRight size={17} /></button></div></ModalShell>}

    {selectedProduct && <ModalShell label={selectedProduct.name} close={() => setModal(null)} focusKey={selectedProduct.id} variant="product-overlay"><button className="close-modal" onClick={() => setModal(null)} aria-label="Cerrar detalle del producto"><X size={22} /></button><div className="product-detail-image"><img src={selectedProduct.image} alt={selectedProduct.name} width="600" height="600" /></div><div className="product-detail-copy"><p className="eyebrow">{selectedProduct.brand} · {selectedProduct.collection}</p><h2>{selectedProduct.name}</h2><p className="detail-volume">{selectedProduct.volume}</p><p className="detail-description">{selectedProduct.description}</p><p className="detail-price">{money(selectedProduct.price)}</p><p className="detail-price-note">Precio referencial por unidad.</p><div className="detail-add"><Quantity name={selectedProduct.name} quantity={detailQuantity} setQuantity={(q) => setDetailQuantity(Math.max(1, q))} /><button className="button button-primary" onClick={() => { addToCart(selectedProduct, detailQuantity); setModal(null); }}><ShoppingBag size={17} /> Agregar al carrito</button></div><p className="detail-note"><MessageCircle size={15} /> Confirmamos disponibilidad por WhatsApp.</p></div></ModalShell>}
  </>;
}
