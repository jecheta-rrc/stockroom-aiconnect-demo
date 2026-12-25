// Fictional inventory, intentionally free of personal and business data.
export const catalog = Object.freeze([
  { id: 'KIT-01', name: 'USB-C travel hub', category: 'accessories', priceCents: 3900, stock: 14 },
  { id: 'KIT-02', name: 'Portable monitor', category: 'displays', priceCents: 17900, stock: 3 },
  { id: 'KIT-03', name: 'Wireless keyboard', category: 'accessories', priceCents: 5500, stock: 0 },
  { id: 'KIT-04', name: 'Laptop stand', category: 'accessories', priceCents: 2900, stock: 21 },
  { id: 'KIT-05', name: '27-inch display', category: 'displays', priceCents: 24900, stock: 8 },
  { id: 'KIT-06', name: 'USB microphone', category: 'audio', priceCents: 7900, stock: 2 },
].map(Object.freeze));

const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const categories = ['accessories', 'displays', 'audio'];
export const definitions = [
  { name: 'search_inventory', description: 'Search the fictional product catalog. Prices are in CAD cents.',
    inputSchema: { type: 'object', additionalProperties: false, properties: {
      query: { type: 'string', maxLength: 100 },
      category: { type: 'string', enum: categories },
      maxPriceCents: { type: 'integer', minimum: 0, maximum: 1000000 },
      inStockOnly: { type: 'boolean' },
    } } },
  { name: 'inventory_summary', description: 'List all low-stock items, including out-of-stock items. Threshold is inclusive.',
    inputSchema: { type: 'object', additionalProperties: false, properties: {
      threshold: { type: 'integer', minimum: 0, maximum: 1000 },
    } } },
];

function validateKeys(args, allowed) {
  if (!object(args) || Object.keys(args).some((key) => !allowed.includes(key))) {
    throw new Error('Invalid tool arguments.');
  }
}

function integer(value, limit) {
  return Number.isSafeInteger(value) && value >= 0 && value <= limit;
}

export function searchInventory(args = {}) {
  validateKeys(args, ['query', 'category', 'maxPriceCents', 'inStockOnly']);
  const { query = '', category, maxPriceCents, inStockOnly = false } = args;
  if (typeof query !== 'string' || query.length > 100 ||
      (category !== undefined && !categories.includes(category)) ||
      (maxPriceCents !== undefined && !integer(maxPriceCents, 1000000)) ||
      typeof inStockOnly !== 'boolean') {
    throw new Error('Invalid search filters.');
  }
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return catalog.filter((item) =>
    words.every((word) => (item.name + ' ' + item.id).toLowerCase().includes(word)) &&
    (category === undefined || item.category === category) &&
    (maxPriceCents === undefined || item.priceCents <= maxPriceCents) &&
    (!inStockOnly || item.stock > 0));
}

export async function callTool(name, args = {}) {
  if (name === 'search_inventory') return JSON.stringify({ currency: 'CAD', items: searchInventory(args) });
  if (name === 'inventory_summary') {
    validateKeys(args, ['threshold']);
    const { threshold = 3 } = args;
    if (!integer(threshold, 1000)) throw new Error('Invalid stock threshold.');
    return JSON.stringify({ threshold, items: catalog.filter((item) => item.stock <= threshold) });
  }
  throw new Error('Unknown tool.');
}
export const tools = { listTools: async () => structuredClone(definitions), callTool };
