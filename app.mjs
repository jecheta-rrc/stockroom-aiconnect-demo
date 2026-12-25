import { catalog, searchInventory, tools, callTool } from './catalog.mjs';
const $ = (id) => document.getElementById(id);
const currency = new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'});
$('total').textContent = catalog.length;
$('low').textContent = catalog.filter(x=>x.stock<=3).length;
$('out').textContent = catalog.filter(x=>x.stock===0).length;
function render() {
  const items=searchInventory({query:$('search').value.slice(0,100),inStockOnly:$('available').checked});
  $('count').textContent=items.length+' matching products';
  $('items').replaceChildren(...items.map(item=>{
    const card=document.createElement('article');
    card.className='item';
    const title=document.createElement('h3'); title.textContent=item.name;
    const meta=document.createElement('p'); meta.textContent=item.id+' · '+item.category;
    const price=document.createElement('strong'); price.textContent=currency.format(item.priceCents/100);
    const stock=document.createElement('span'); stock.className=item.stock<=3?'warning':'good';
    stock.textContent=item.stock+' in stock';
    card.append(title,meta,price,stock); return card;
  }));
}
$('search').addEventListener('input',render);
$('available').addEventListener('change',render);
render();
$('tool').addEventListener('change',()=>{
  $('arguments').value=$('tool').value==='search_inventory'?'{"inStockOnly":true}':'{"threshold":3}';
});
$('run-tool').addEventListener('click',async()=>{
  try { $('result').textContent=JSON.stringify(JSON.parse(await callTool($('tool').value,JSON.parse($('arguments').value))),null,2); }
  catch(error) { $('result').textContent=error.message; }
});
const chat=document.querySelector('aiconnect-chat');
chat.tools=tools;
const sdk=document.createElement('script');
sdk.src='https://cdn.jsdelivr.net/npm/@tensorpass/aiconnect-elements@0.1.27/dist/aiconnect-elements.js';
// The demo does not invent a public site key. Set one only after registering a domain.
sdk.onload=()=>{$('sdk-status').textContent='SDK loaded. Connect a supported AI account to ask a question.';};
sdk.onerror=()=>{$('sdk-status').textContent='AI Connect could not load. Catalog and tool inspector remain available.';};
document.head.append(sdk);
