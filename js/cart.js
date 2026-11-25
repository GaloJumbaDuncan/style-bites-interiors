(()=>{
  const STORAGE_KEY='style-bites-cart-v1';
  const products=()=>window.STYLE_BITES_PRODUCTS||[];
  const number=value=>new Intl.NumberFormat('en-KE',{maximumFractionDigits:2}).format(value);
  const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function read(){try{const stored=JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}');return stored&&typeof stored==='object'&&!Array.isArray(stored)?stored:{}}catch{return {}}}
  function write(cart){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(cart))}catch{}}
  function clean(cart){const available=new Set(products().map(item=>item.name));const result={};for(const [name,quantity] of Object.entries(cart)){const amount=Math.floor(Number(quantity));if(available.has(name)&&Number.isFinite(amount)&&amount>0)result[name]=Math.min(amount,999)}return result}
  function getItems(){const cart=clean(read());return Object.entries(cart).map(([name,quantity])=>{const item=products().find(product=>product.name===name);return item?{...item,quantity}:null}).filter(Boolean)}
  function count(){return getItems().reduce((sum,item)=>sum+item.quantity,0)}
  function refreshBadge(){document.querySelectorAll('.cart-count').forEach(badge=>badge.textContent=String(count()));document.querySelectorAll('.cart-link').forEach(link=>link.setAttribute('aria-label',`Shopping cart, ${count()} ${count()===1?'item':'items'}`))}
  function update(name,quantity){const cart=clean(read());const amount=Math.floor(Number(quantity));if(amount>0)cart[name]=Math.min(amount,999);else delete cart[name];write(cart);refreshBadge();renderCart()}
  const api={
    items:getItems,
    count,
    add(name){const product=products().find(item=>item.name===name);if(!product)return false;const cart=clean(read());cart[name]=(cart[name]||0)+1;write(cart);refreshBadge();renderCart();return true},
    setQuantity:update,
    remove(name){const cart=clean(read());delete cart[name];write(cart);refreshBadge();renderCart()},
    clear(){write({});refreshBadge();renderCart()}
  };
  window.StyleBitesCart=api;
  function renderCart(){
    const list=document.querySelector('#cart-items');if(!list)return;
    const items=getItems(),empty=document.querySelector('#cart-empty'),layout=document.querySelector('#cart-layout');
    if(empty)empty.hidden=items.length!==0;if(layout)layout.hidden=items.length===0;
    list.innerHTML=items.map(item=>`<article class="cart-row"><img class="cart-product-image" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}"><div class="cart-product-info"><span class="product-category">${escapeHtml(item.category==='furniture'?'Furniture & fit-outs':item.category==='linen'?'Linen & bedding':'Hotel amenities')}</span><h3>${escapeHtml(item.name)}</h3><span class="cart-unit-price">KSh ${number(item.price)} each</span></div><div class="quantity-control" aria-label="Quantity for ${escapeHtml(item.name)}"><button type="button" data-cart-action="decrease" data-cart-name="${escapeHtml(item.name)}" aria-label="Decrease quantity" ${item.quantity<=1?'disabled':''}>−</button><span>${item.quantity}</span><button type="button" data-cart-action="increase" data-cart-name="${escapeHtml(item.name)}" aria-label="Increase quantity">+</button></div><div class="cart-line-total"><strong>KSh ${number(item.price*item.quantity)}</strong><button class="text-button remove-item" type="button" data-cart-action="remove" data-cart-name="${escapeHtml(item.name)}">Remove</button></div></article>`).join('');
    const subtotal=items.reduce((sum,item)=>sum+item.price*item.quantity,0);const total=document.querySelector('#cart-subtotal');if(total)total.textContent=`KSh ${number(subtotal)}`;
    refreshBadge();
  }
  function checkout(){
    const items=getItems();if(!items.length)return;
    const lines=items.map(item=>`• ${item.name} × ${item.quantity} — KSh ${number(item.price)} each = KSh ${number(item.price*item.quantity)}`);
    const subtotal=items.reduce((sum,item)=>sum+item.price*item.quantity,0);
    const field=id=>document.querySelector(id)?.value.trim()||'';
    const details=[['Name',field('#cart-name')],['Hotel / business',field('#cart-business')],['Phone',field('#cart-phone')],['Delivery location',field('#cart-location')]].filter(([,value])=>value);
    const message=['Hello Style Bites Interiors, I would like to order:',...lines,`Estimated items subtotal: KSh ${number(subtotal)}`,...details.map(([label,value])=>`${label}: ${value}`),field('#cart-notes')?`Notes: ${field('#cart-notes')}`:'','Please confirm availability, final pricing and delivery.'].filter(Boolean).join('\n');
    window.open(`https://wa.me/254700471471?text=${encodeURIComponent(message)}`,'_blank','noopener,noreferrer');
  }
  document.addEventListener('click',event=>{
    const add=event.target.closest('[data-cart-add]');
    if(add){const name=add.dataset.cartAdd;if(api.add(name)){const original=add.textContent;add.textContent='Added ✓';add.classList.add('is-added');add.setAttribute('aria-live','polite');window.setTimeout(()=>{add.textContent=original;add.classList.remove('is-added')},1300)}return}
    const action=event.target.closest('[data-cart-action]');if(action){const name=action.dataset.cartName;const current=getItems().find(item=>item.name===name);if(!current)return;if(action.dataset.cartAction==='increase')update(name,current.quantity+1);if(action.dataset.cartAction==='decrease'&&current.quantity>1)update(name,current.quantity-1);if(action.dataset.cartAction==='remove')api.remove(name);return}
    if(event.target.closest('#clear-cart'))api.clear();
    if(event.target.closest('#checkout-whatsapp'))checkout();
  });
  document.addEventListener('DOMContentLoaded',()=>{refreshBadge();renderCart()});
  window.addEventListener('storage',event=>{if(event.key===STORAGE_KEY){refreshBadge();renderCart()}});
})();
