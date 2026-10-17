import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CART_KEY, WHATSAPP_NUMBER, cartLines, filterProducts, money,
  normalize, orderMessage, sanitizeCart, whatsappUrl,
} from '../src/store.js';

const products = JSON.parse(readFileSync(new URL('../src/data/products.json', import.meta.url), 'utf8'));
const byId = (id) => {
  const product = products.find((item) => item.id === id);
  assert.ok(product, `Expected catalog product ${id}`);
  return product;
};

test('the published catalog contains 43 unique products with usable prices and images', () => {
  assert.equal(products.length, 43);
  assert.equal(new Set(products.map((item) => item.id)).size, products.length);
  const categories = new Set(['limpieza', 'hidratacion', 'serums', 'ojos', 'solar', 'sets', 'corporal', 'capilar']);
  for (const item of products) {
    assert.ok(Number.isFinite(item.price) && item.price > 0, item.id);
    assert.equal(item.brand, 'Dr. Rashel', item.id);
    assert.ok(item.name && item.volume && item.description, item.id);
    assert.ok(categories.has(item.category), `${item.id}: ${item.category}`);
    assert.match(item.image, /^\/assets\/[a-z0-9-]+\.(?:jpg|jpeg|webp|png)$/i);
    assert.doesNotMatch(normalize(`${item.name} ${item.description}`), /agotado|no disponible/);
  }
});

test('the four moisturizer ingredients remain distinct products at the common source price', () => {
  const creams = products.filter((item) => item.sourcePage === 3);
  assert.equal(creams.length, 4);
  assert.deepEqual(new Set(creams.map((item) => item.collection)), new Set(['Niacinamida', 'Vitamina C', 'Colágeno', 'Ácido hialurónico']));
  assert.ok(creams.every((item) => item.price === 28 && item.volume === '160 ml'));
});

test('money displays soles and exactly two decimals for catalog and cart amounts', () => {
  assert.equal(money(0), 'S/ 0.00');
  assert.equal(money(13), 'S/ 13.00');
  assert.equal(money(28.5), 'S/ 28.50');
  assert.equal(money(130), 'S/ 130.00');
});

test('corrupt persisted carts discard unknown products and invalid quantities', () => {
  const id = byId('p003-niacinamida').id;
  for (const value of [null, undefined, false, 42, '{}', { [id]: 2 }]) {
    assert.deepEqual(sanitizeCart(value, products), []);
  }
  assert.deepEqual(sanitizeCart([
    null, false, 'invalid', {},
    { id: 'missing-product', quantity: 1 },
    { id, quantity: 0 }, { id, quantity: -2 },
    { id, quantity: 1.5 }, { id, quantity: '2' },
    { id, quantity: NaN }, { id, quantity: Infinity },
    { id, quantity: 2 },
  ], products), [{ id, quantity: 2 }]);
});

test('repeated additions merge into one line and cap quantities at 99 without changing input', () => {
  const first = byId('p003-niacinamida').id;
  const second = byId('p018-micelar-100').id;
  const input = Object.freeze([
    Object.freeze({ id: first, quantity: 2 }),
    Object.freeze({ id: second, quantity: 1 }),
    Object.freeze({ id: first, quantity: 3 }),
  ]);
  assert.deepEqual(sanitizeCart(input, products), [{ id: first, quantity: 5 }, { id: second, quantity: 1 }]);
  assert.deepEqual(sanitizeCart([{ id: first, quantity: 98 }, { id: first, quantity: 5 }], products), [{ id: first, quantity: 99 }]);
  assert.deepEqual(sanitizeCart([{ id: first, quantity: Number.MAX_SAFE_INTEGER }], products), [{ id: first, quantity: 99 }]);
  assert.equal(input[0].quantity, 2);
});

test('a serialized cart restores IDs and quantities while using current canonical product data', () => {
  assert.equal(CART_KEY, 'martinez-outlet-cart-v1');
  const id = byId('p003-niacinamida').id;
  const stored = JSON.stringify([{ id, quantity: 2, price: 0.01, name: 'Corrupt name', subtotal: 0.02 }]);
  const restored = sanitizeCart(JSON.parse(stored), products);
  assert.deepEqual(restored, [{ id, quantity: 2 }]);
  const [line] = cartLines(restored, products);
  assert.equal(line.name, byId(id).name);
  assert.equal(line.price, 28);
  assert.equal(line.subtotal, 56);
  assert.deepEqual(sanitizeCart(JSON.parse(JSON.stringify(restored)), products), restored);
});

test('cart subtotals and total use each selected presentation and quantity', () => {
  const lines = cartLines([
    { id: 'p003-niacinamida', quantity: 2 },
    { id: 'p018-micelar-100', quantity: 3 },
    { id: 'p018-micelar-300', quantity: 1 },
  ], products);
  assert.deepEqual(lines.map((item) => [item.volume, item.price, item.quantity, item.subtotal]), [
    ['160 ml', 28, 2, 56], ['100 ml', 13, 3, 39], ['300 ml', 24, 1, 24],
  ]);
  assert.equal(lines.reduce((sum, item) => sum + item.quantity, 0), 6);
  assert.equal(lines.reduce((sum, item) => sum + item.subtotal, 0), 119);
  assert.equal(money(lines.reduce((sum, item) => sum + item.subtotal, 0)), 'S/ 119.00');
  assert.deepEqual(cartLines([], products), []);
});

test('cent rounding does not expose floating-point artifacts in cart lines or order totals', () => {
  const fractional = [{ id: 'sample', price: 0.1, name: 'Sample', brand: 'Dr. Rashel', volume: '1 ml' }];
  const lines = cartLines([{ id: 'sample', quantity: 3 }], fractional);
  assert.equal(lines[0].subtotal, 0.3);
  assert.match(orderMessage(lines), /Total referencial: S\/ 0\.30/);
});

test('search ignores accents and requires every query component across product fields', () => {
  assert.equal(normalize('ÁCIDO HIALURÓNICO'), 'acido hialuronico');
  const matches = filterProducts(products, { query: '  ÁCIDO  hialuronico   160 ML  ' });
  assert.deepEqual(matches.map((item) => item.id), ['p003-hialuronico']);
  assert.deepEqual(filterProducts(products, { query: 'niacinamida ingrediente-inexistente' }), []);
  assert.equal(filterProducts(products, { query: '    ' }).length, products.length);
  const crossFields = filterProducts(products, { query: 'rashel vitamina 160 ml' });
  assert.deepEqual(crossFields.map((item) => item.id), ['p003-vitamina-c']);
});

test('category, brand, collection, search and price filters intersect', () => {
  const result = filterProducts(products, {
    category: 'hidratacion', brand: 'Dr. Rashel', collection: 'Niacinamida',
    query: 'crema 160', price: '25to40',
  });
  assert.deepEqual(result.map((item) => item.id), ['p003-niacinamida']);
  assert.deepEqual(filterProducts(products, { category: 'solar', collection: 'Niacinamida' }), []);
  assert.deepEqual(filterProducts(products, { brand: 'Unknown brand' }), []);
});

test('price ranges have explicit inclusive and exclusive boundaries', () => {
  const fixture = [13, 25, 25.01, 40, 40.01, 130].map((price) => ({
    id: `price-${price}`, name: 'Product', brand: 'Dr. Rashel', price,
  }));
  assert.deepEqual(filterProducts(fixture, { price: 'under25' }).map((item) => item.price), [13, 25]);
  assert.deepEqual(filterProducts(fixture, { price: '25to40' }).map((item) => item.price), [25.01, 40]);
  assert.deepEqual(filterProducts(fixture, { price: 'over40' }).map((item) => item.price), [40.01, 130]);
});

test('ascending and descending prices preserve all products and do not mutate source order', () => {
  const before = products.map((item) => item.id);
  const ascending = filterProducts(products, { sort: 'price-asc' });
  const descending = filterProducts(products, { sort: 'price-desc' });
  assert.equal(ascending.length, products.length);
  assert.equal(descending.length, products.length);
  assert.deepEqual(ascending.map((item) => item.price), products.map((item) => item.price).sort((a, b) => a - b));
  assert.deepEqual(descending.map((item) => item.price), products.map((item) => item.price).sort((a, b) => b - a));
  assert.deepEqual(products.map((item) => item.id), before);
  const featured = filterProducts(products, {});
  const firstOrdinary = featured.findIndex((item) => !item.featured);
  assert.ok(featured.slice(firstOrdinary).every((item) => !item.featured));
});

test('the WhatsApp URL has the exact requested destination and a lossless encoded message', () => {
  const lines = cartLines([
    { id: 'p003-niacinamida', quantity: 2 },
    { id: 'p018-micelar-100', quantity: 3 },
  ], products);
  const message = orderMessage(lines);
  const url = new URL(whatsappUrl(message));
  assert.equal(WHATSAPP_NUMBER, '51996112905');
  assert.equal(url.origin, 'https://wa.me');
  assert.equal(url.pathname, '/51996112905');
  assert.equal(url.hash, '');
  assert.deepEqual([...url.searchParams.keys()], ['text']);
  assert.equal(url.searchParams.get('text'), message);
  const decoded = url.searchParams.get('text');
  assert.ok(decoded.includes('¡Hola, Martinez Outlet! 👋'));
  assert.ok(decoded.includes('1. Crema hidratante de niacinamida - Dr. Rashel'));
  assert.ok(decoded.includes('Presentación: 160 ml | Cantidad: 2'));
  assert.ok(decoded.includes('Precio unitario: S/ 28.00 | Subtotal: S/ 56.00'));
  assert.ok(decoded.includes(`2. ${byId('p018-micelar-100').name} - Dr. Rashel`));
  assert.ok(decoded.includes('Presentación: 100 ml | Cantidad: 3'));
  assert.ok(decoded.includes('Precio unitario: S/ 13.00 | Subtotal: S/ 39.00'));
  assert.ok(decoded.includes('Total referencial: S/ 95.00'));
  assert.ok(decoded.includes('¿Me confirman disponibilidad y el costo de envío?'));
});

test('WhatsApp encoding preserves accented ingredients, ampersands, plus signs and newlines', () => {
  const text = 'Ácido hialurónico + vitamina C & colágeno\nCantidad: 2\nTotal: S/ 28.00';
  const url = new URL(whatsappUrl(text));
  assert.equal(url.searchParams.get('text'), text);
  assert.equal(url.searchParams.size, 1);
});
