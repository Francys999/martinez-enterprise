export const WHATSAPP_NUMBER = '51996112905';
export const CART_KEY = 'martinez-outlet-cart-v1';
export const money = (amount) => `S/ ${amount.toFixed(2)}`;
export const normalize = (text) => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function sanitizeCart(value, products) {
  if (!Array.isArray(value)) return [];
  const known = new Set(products.map((p) => p.id));
  const quantities = new Map();
  for (const row of value) {
    if (!row || !known.has(row.id) || !Number.isInteger(row.quantity) || row.quantity < 1) continue;
    quantities.set(row.id, Math.min(99, (quantities.get(row.id) || 0) + row.quantity));
  }
  return [...quantities].map(([id, quantity]) => ({ id, quantity }));
}

export function cartLines(cart, products) {
  return sanitizeCart(cart, products).map((row) => {
    const product = products.find((p) => p.id === row.id);
    return { ...product, quantity: row.quantity, subtotal: Math.round(product.price * row.quantity * 100) / 100 };
  });
}

export function orderMessage(lines) {
  const total = lines.reduce((sum, item) => sum + item.subtotal, 0);
  return [
    '¡Hola, Martinez Outlet! 👋',
    'Me gustaría consultar este pedido:',
    '',
    ...lines.flatMap((item, index) => [
      `${index + 1}. ${item.name} - ${item.brand}`,
      `Presentación: ${item.volume} | Cantidad: ${item.quantity}`,
      `Precio unitario: ${money(item.price)} | Subtotal: ${money(item.subtotal)}`,
      '',
    ]),
    `Total referencial: ${money(total)}`,
    '¿Me confirman disponibilidad y el costo de envío?',
    '¡Gracias!',
  ].join('\n');
}

export function whatsappUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function filterProducts(products, filters) {
  const { category = 'all', brand = 'all', collection = 'all', query = '', price = 'all', sort = 'featured' } = filters;
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  const result = products.filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    if (brand !== 'all' && p.brand !== brand) return false;
    if (collection !== 'all' && p.collection !== collection) return false;
    if (price === 'under25' && p.price > 25) return false;
    if (price === '25to40' && (p.price <= 25 || p.price > 40)) return false;
    if (price === 'over40' && p.price <= 40) return false;
    const text = normalize(`${p.name} ${p.brand} ${p.collection} ${p.volume} ${p.description}`);
    return words.every((word) => text.includes(word));
  });
  if (sort === 'price-asc') result.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') result.sort((a, b) => b.price - a.price);
  if (sort === 'name') result.sort((a, b) => a.name.localeCompare(b.name, 'es'));
  if (sort === 'featured') result.sort((a, b) => Number(b.featured) - Number(a.featured));
  return result;
}
