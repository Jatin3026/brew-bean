const menu=[
 ['Cappuccino',140,'Coffee','☕','hot milk','A double espresso under a cloud of steamed milk and a fine cocoa finish.','https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=900&q=85',['hot','milk','classic']],
 ['Iced Latte',170,'Coffee','🧋','cold milk sweet','Espresso, chilled milk and ice in a smooth, mellow café classic.','https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85',['cold','milk','sweet']],
 ['Americano',110,'Coffee','☕','hot vegan black','Bold espresso lengthened with hot water for a clean, aromatic cup.','https://images.unsplash.com/photo-1497515114629-f71d768fd07c?auto=format&fit=crop&w=900&q=85',['hot','vegan','black','strong']],
 ['Cold Brew',150,'Coffee','🥤','cold vegan black sweet','Slow-steeped coffee with a naturally sweet, low-acidity finish.','https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=85',['cold','vegan','black','refreshing']],
 ['Honey Cinnamon Latte',160,'Coffee','☕','hot milk sweet','Silky espresso latte balanced with honey and a warm cinnamon aroma.','https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=900&q=85',['hot','milk','sweet','winter']],
 ['Masala Chai',80,'Tea','🍵','hot milk sweet','Comforting black tea brewed with milk and a fragrant Indian spice blend.','https://images.unsplash.com/photo-1594631661960-34762359a6ad?auto=format&fit=crop&w=900&q=85',['hot','milk','sweet','spiced']],
 ['Lemon Iced Tea',120,'Tea','🍋','cold vegan sweet','Fresh black tea, bright lemon and ice for a crisp, refreshing lift.','https://images.unsplash.com/photo-1499638309848-e39c0db0c106?auto=format&fit=crop&w=900&q=85',['cold','vegan','sweet','refreshing']],
 ['Veg Sandwich',130,'Snacks','🥪','savory','Grilled bread packed with seasoned vegetables, herbs and a savoury spread.','https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=85',['savory','lunch','vegetarian']],
 ['Chocolate Brownie',120,'Desserts','🍫','sweet','A rich, fudgy chocolate brownie with crisp edges and a soft centre.','https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=85',['sweet','chocolate','dessert']],
 ['Blueberry Muffin',110,'Desserts','🧁','sweet','A buttery vanilla muffin generously filled with juicy blueberries.','https://images.unsplash.com/photo-1607958996333-41aef7caefaa?auto=format&fit=crop&w=900&q=85',['sweet','berry','breakfast']]
];

const $=id=>document.getElementById(id);
const storage={get:(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}},set:(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}}};
let cart=storage.get('brewCart',{}); let favourites=new Set(storage.get('brewFavourites',[])); let category='All';
const $body=document.body;

function renderMenu(){
 const search=($('search')?.value||'').trim().toLowerCase();
 $('items').replaceChildren();
 let count=0;
 menu.forEach((item,i)=>{
   const [name,price,cat,emoji,tags,description,image,keywords]=item;
   if(category!=='All'&&cat!==category)return;
   if(search&&!`${name} ${cat} ${description} ${tags} ${keywords.join(' ')}`.toLowerCase().includes(search))return;
   count++;
   const card=document.createElement('article');card.className='product-card';
   card.innerHTML=`<div class="product-image" style="background-image:url('${image}')"><button class="heart ${favourites.has(i)?'active':''}" type="button" aria-label="${favourites.has(i)?'Remove':'Add'} ${name} ${favourites.has(i)?'from':'to'} favourites" aria-pressed="${favourites.has(i)}">♥</button></div><div class="product-info"><div class="product-meta"><h3>${name}</h3><strong>₹${price}</strong></div><p>${description}</p><div class="product-actions"><small>${cat}</small><button type="button" aria-label="Add ${name} to bag">Add to bag</button></div></div>`;
   card.querySelector('.heart').onclick=()=>toggleFavourite(i);
   card.querySelector('.product-actions button').onclick=()=>change(i,1);
   $('items').append(card);
 });
 $('emptySearch').hidden=count!==0;
 document.querySelectorAll('#filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===category?'true':'false'));
}
function toggleFavourite(i){favourites.has(i)?favourites.delete(i):favourites.add(i);storage.set('brewFavourites',[...favourites]);renderMenu()}

['All','Coffee','Tea','Snacks','Desserts'].forEach(c=>{const b=document.createElement('button');b.type='button';b.textContent=c;b.onclick=()=>{category=c;renderMenu()};$('filters').append(b)});
$('search').oninput=renderMenu;

function entries(){return Object.entries(cart).filter(([i,n])=>menu[i]&&Number.isInteger(n)&&n>0)}
function subtotal(){return entries().reduce((sum,[i,n])=>sum+menu[i][1]*n,0)}
function tax(){return Math.round(subtotal()*0.05)}
function change(i,n){cart[i]=Math.max(0,(cart[i]||0)+n);if(!cart[i])delete cart[i];storage.set('brewCart',cart);renderCart()}
function renderCart(){
 $('basket').replaceChildren();let count=0;
 entries().forEach(([i,n])=>{
  count+=n;const item=menu[i];const row=document.createElement('div');row.className='cart-row';
  row.innerHTML=`<img src="${item[6]}" alt="${item[0]}" loading="lazy"><div><h3>${item[0]}</h3><small>₹${item[1]} each</small></div><div class="quantity"><button type="button" aria-label="Decrease ${item[0]}">−</button><span>${n}</span><button type="button" aria-label="Increase ${item[0]}">+</button></div>`;
  const buttons=row.querySelectorAll('.quantity button');buttons[0].onclick=()=>change(i,-1);buttons[1].onclick=()=>change(i,1);$('basket').append(row);
 });
 $('count').textContent=count;$('subtotal').textContent='₹'+subtotal();$('tax').textContent='₹'+tax();$('total').textContent='₹'+(subtotal()+tax());
 $('clearCart').hidden=!count;$('order').disabled=!count;$('downloadBill').disabled=!count;
}
$('clearCart').onclick=()=>{cart={};storage.set('brewCart',cart);renderCart()};

function receiptText(customer=''){
 return `BREW & BEAN\nUniversity Cafe\n\n${customer?customer+'\n\n':''}${entries().map(([i,n])=>`${menu[i][0]} x ${n} — ₹${menu[i][1]*n}`).join('\n')}\n\nSubtotal: ₹${subtotal()}\nTaxes (5%): ₹${tax()}\nTotal: ₹${subtotal()+tax()}\n\nThis is a demo receipt, not a payment confirmation.`;
}
$('downloadBill').onclick=()=>{
 const blob=new Blob([receiptText()],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='brew-and-bean-receipt.txt';a.click();URL.revokeObjectURL(url);
};

function gmail(subject,body,statusId){
 const recipient=$('recipient')?.value.trim();
 const params=new URLSearchParams({view:'cm',fs:'1',su:subject,body});
 if(recipient)params.set('to',recipient);
 if(statusId)$(statusId).textContent='Gmail draft opened. Add the recipient if needed and send from your Gmail account.';
 window.open('https://mail.google.com/mail/?'+params,'_blank','noopener,noreferrer');
}
$('customerDetails').onsubmit=e=>{
 e.preventDefault();if(!entries().length)return;
 const data=Object.fromEntries(new FormData(e.target));const customer=`Customer: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}\nNotes: ${data.notes||'None'}`;
 gmail('Brew & Bean order request',`ORDER REQUEST\n\n${customer}\n\n${entries().map(([i,n])=>`${menu[i][0]} x ${n} — ₹${menu[i][1]*n}`).join('\n')}\n\nSubtotal: ₹${subtotal()}\nTaxes: ₹${tax()}\nTotal: ₹${subtotal()+tax()}\n\nDemo request only — not a confirmed order.`);
};

const date=$('booking').elements.date;const now=new Date();date.min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
$('booking').onsubmit=e=>{
 e.preventDefault();if(!e.target.checkValidity()){e.target.reportValidity();return}
 const data=Object.fromEntries(new FormData(e.target));gmail('Table reservation request',`RESERVATION REQUEST\n\nName: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}\nDate: ${data.date}\nTime: ${data.time}\nGuests: ${data.guests}\nSpecial request: ${data.notes||'None'}\n\nThis is an email request, not a confirmed reservation.`,'bookingStatus');
};
$('contactForm').onsubmit=e=>{
 e.preventDefault();if(!e.target.checkValidity()){e.target.reportValidity();return}
 const data=Object.fromEntries(new FormData(e.target));gmail(data.subject||'Café enquiry',`CUSTOMER ENQUIRY\n\nName: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone||'Not provided'}\n\n${data.message}`,'contactStatus');
};

function recommend(query){
 const q=query.toLowerCase();let matches=menu.map((m,i)=>({m,i}));const budget=q.match(/(?:under|below|budget|within)\s*(?:₹|rs\.?\s*)?(\d+)/);
 if(budget)matches=matches.filter(({m})=>m[1]<=Number(budget[1]));
 for(const word of ['cold','hot','sweet','vegan','black','savory','spiced','strong','refreshing','chocolate'])if(q.includes(word))matches=matches.filter(({m})=>m[4].includes(word)||m[7].includes(word));
 for(const categoryName of ['coffee','tea','snacks','desserts'])if(q.includes(categoryName))matches=matches.filter(({m})=>m[2].toLowerCase()===categoryName);
 if(/popular|best|recommend|special/i.test(q))matches=[{m:menu[4],i:4},{m:menu[0],i:0},{m:menu[3],i:3}];
 if(!matches.length)return 'No exact match. Try “cold vegan coffee”, “under 150”, “hot tea” or “sweet dessert”.';
 return 'Here are suitable menu options:\n'+matches.slice(0,3).map(({m})=>`• ${m[0]} — ₹${m[1]}`).join('\n')+'\nIngredients can vary; ask staff to confirm allergens.';
}
const suggested=['Cold vegan drink','Hot sweet coffee','Under ₹150','Popular recommendations'];
function addMessage(container,text,who){
 const p=document.createElement('p');p.className=`${who==='user'?'user':'bot'}-message`;p.textContent=text;container.append(p);container.scrollTop=container.scrollHeight;
}
function initSuggestions(container,fn){container.replaceChildren();suggested.forEach(text=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=()=>fn(text);container.append(b)})}
let conversation=storage.get('brewChatHistory',[]);
function renderConversation(){const h=$('chatHistory');h.replaceChildren();conversation.slice(-12).forEach(m=>addMessage(h,m.text,m.who));initSuggestions($('suggestions'),askInline)}
function askInline(text){
 conversation.push({who:'user',text});const answer=recommend(text);conversation.push({who:'bot',text:answer});conversation=conversation.slice(-24);storage.set('brewChatHistory',conversation);renderConversation();
}
$('ask').onsubmit=e=>{e.preventDefault();const input=$('question');if(!input.value.trim())return;askInline(input.value.trim());input.value=''};
initSuggestions($('suggestions'),askInline);
if(!conversation.length){addMessage($('chatHistory'),'Hello! I’m a rule-based menu assistant. Tell me about your preferred temperature, diet or budget.','bot')}
else renderConversation();

function fabAsk(text){
 const h=$('fabHistory');addMessage(h,text,'user');addMessage(h,recommend(text),'bot');
}
$('chatFab').onclick=()=>{$('chatPanel').hidden=!$('chatPanel').hidden};
$('closeChat').onclick=()=>{$('chatPanel').hidden=true};
$('fabAsk').onsubmit=e=>{e.preventDefault();const i=$('fabQuestion');if(!i.value.trim())return;fabAsk(i.value.trim());i.value='';};
initSuggestions($('fabSuggestions'),fabAsk);

const savedTheme=storage.get('brewTheme','light');if(savedTheme==='dark')$body.classList.add('dark');
$('themeToggle').onclick=()=>{$body.classList.toggle('dark');const theme=$body.classList.contains('dark')?'dark':'light';storage.set('brewTheme',theme);$('themeToggle').textContent=$body.classList.contains('dark')?'☀':'☾'};
$('themeToggle').textContent=$savedTheme==='dark'?'☀':'☾';
$('menuToggle').onclick=()=>{const open=$('nav').classList.toggle('open');$('menuToggle').setAttribute('aria-expanded',open?'true':'false')};
document.querySelectorAll('#nav a').forEach(a=>a.onclick=()=>{$('nav').classList.remove('open');$('menuToggle').setAttribute('aria-expanded','false')});

renderMenu();renderCart();
