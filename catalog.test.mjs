import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog, searchInventory, callTool, tools } from './catalog.mjs';
test('empty search returns all fictional items', () => assert.equal(searchInventory().length, catalog.length));
test('case-independent, multiword search', () => assert.equal(searchInventory({query:'USB HUB'})[0].id,'KIT-01'));
test('stock and exact maximum price filters are combined', () => {
  assert.deepEqual(searchInventory({category:'accessories',maxPriceCents:5500,inStockOnly:true}).map(x=>x.id), ['KIT-01','KIT-04']);
});
test('zero max price is valid and returns no items', () => assert.deepEqual(searchInventory({maxPriceCents:0}),[]));
test('reject negative, fractional, string and excessive price', () => {
  for (const maxPriceCents of [-1,1.1,'100',1000001]) assert.throws(()=>searchInventory({maxPriceCents}));
});
test('reject unknown keys, category, boolean and long query', () => {
  for (const x of [{unexpected:1},{category:'wrong'},{inStockOnly:'true'},{query:'x'.repeat(101)},null]) assert.throws(()=>searchInventory(x));
});
test('low stock includes threshold and out-of-stock', async () => {
  assert.deepEqual(JSON.parse(await callTool('inventory_summary',{threshold:3})).items.map(x=>x.id), ['KIT-02','KIT-03','KIT-06']);
});
test('unknown tool and invalid arguments fail visibly', async () => {
  await assert.rejects(callTool('delete_inventory',{}),/Unknown tool/);
  await assert.rejects(callTool('inventory_summary',{threshold:-1}),/Invalid/);
});
test('tool definitions are isolated between callers', async () => {
  const first=await tools.listTools(); first[0].name='changed';
  assert.equal((await tools.listTools())[0].name,'search_inventory');
});
test('tool returns JSON with explicit currency and factual stock', async () => {
  const result=JSON.parse(await callTool('search_inventory',{query:'KIT-03'}));
  assert.equal(result.currency,'CAD'); assert.equal(result.items[0].stock,0);
});
