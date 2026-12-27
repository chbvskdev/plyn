const $ = s => document.querySelector(s);
const paths = {
  qr:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h2v3h-2zM20 14v2M14 21h3M21 19v2h-1',
  bag:'M4 7h16l1 14H3zM9 10V6a3 3 0 0 1 6 0v4',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  bars:'M3 6h18M3 12h18M3 18h18',down:'M12 3v17m-7-7 7 7 7-7',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  close:'M5 5l14 14M5 19 19 5',plus:'M4 12h16M12 4v16',minus:'M4 12h16'
};
const icon = key => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[key]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const categories=['Усе','Кава','Холодні напої','Випічка','Десерти'];
// Назва, фото, категорія, ціна, порції, вибір молока, опис
const items=[
 ['Капучино',23,1,85,['180 мл','250 мл'],true,'Подвійний еспресо й щільна молочна пінка'],
 ['Мигдалевий круасан',12,3,105,['110 г'],false,'Листкове тісто, мигдалевий крем і цукрова пудра'],
 ['Айс-лате',5,2,95,['300 мл','400 мл'],true,'Еспресо, холодне молоко й багато льоду'],
 ['Малиновий торт',15,4,135,['140 г'],false,'Ванільний бісквіт, вершковий крем і свіжа малина'],
 ['Еспресо',4,1,60,['30 мл','60 мл'],false,'Зерно з Бразилії зі смаком горіха та какао'],
 ['Матча-лате',7,1,105,['250 мл','350 мл'],true,'Японська матча зі збитим молоком'],
 ['Айс-кава з вершками',8,2,100,['300 мл'],false,'Кава на льоду з вершками та карамеллю'],
 ['Шоколадне печиво',28,3,65,['80 г'],false,'М’яке печиво з краплями темного шоколаду'],
 ['Фільтр дня',6,1,75,['200 мл','300 мл'],false,'Заварюємо невеликими порціями. Про зерно запитайте баристу'],
 ['Брауні',29,4,95,['90 г'],false,'Темний шоколад і дрібка морської солі'],
 ['Манговий смузі',24,2,120,['350 мл'],false,'Манго, банан і апельсиновий сік'],
 ['Лате',2,1,90,['250 мл','350 мл'],true,'М’яка кава з тонким шаром молочної піни']
].map(([name,pic,cat,price,sizes,milk,desc])=>({name,pic,cat,price,sizes,milk,desc}));
const milkTypes=['Коров’яче','Вівсяне','Безлактозне'];
const money=n=>n+' ₴';
const photo=x=>'<img src="assets/'+x.pic+'.jpg" alt="">';
let category=0;
const search=$('input[type=search]');
function render(){
 const q=search.value.trim().toLowerCase();
 $('#reset').hidden=!category&&!q;
 $('#tabs').innerHTML=categories.map((name,i)=>`<button data-cat="${i}" aria-pressed="${i===category}">${name}</button>`).join('');
 $('#grid').innerHTML=items.map((x,i)=>category&&x.cat!==category||!x.name.toLowerCase().includes(q)?'':
 `<button class="item" data-item="${i}">${photo(x)}<span class="name">${x.name}</span><small>${x.sizes.join(' / ')}</small><span class="row">${money(x.price)}<i>${icon('plus')}</i></span></button>`).join('')||'<p class="empty">У цій категорії нічого не знайшли. Спробуйте іншу назву або скиньте фільтри.</p>';
}
$('#tabs').onclick=e=>{if(e.target.dataset.cat){category=+e.target.dataset.cat;render();$('#tabs [aria-pressed=true]').focus({preventScroll:true})}};
search.oninput=render;
$('#reset').onclick=()=>{category=0;search.value='';render()};
const dialog=$('dialog'), content=$('#content');
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
function openPanel(html){
 content.innerHTML=html;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
let cart={};
try{cart=JSON.parse(localStorage.plyn||'{}')}catch{}
function update(){
 try{localStorage.plyn=JSON.stringify(cart)}catch{}
 $('#count').textContent=Object.values(cart).reduce((a,b)=>a+b,0);
 $('#bag').ariaLabel='Кошик, позицій '+$('#count').textContent;
}
const price=(id,s,m)=>items[id].price+20*s+[0,25,10][m];
function choose(id){
 const x=items[id];
 const options=(label,key,values,extras)=>`<fieldset><legend>${label}</legend>${values.map((v,i)=>`<label><input type="radio" name="${key}" value="${i}" ${i?'':'checked'}>${v}<span>${extras[i]?'+'+money(extras[i]):''}</span></label>`).join('')}</fieldset>`;
 openPanel(`${photo(x)}<section><h2 id="title">${x.name}</h2><p>${x.desc}</p>${x.sizes.length>1?options('Об’єм','size',x.sizes,[0,20]):x.sizes[0]}${x.milk?options('Молоко','milk',milkTypes,[0,25,10]):''}<button class="cta wide" id="add"></button></section>`);
 function refresh(){
  const s=+($('[name=size]:checked')?.value||0),m=+($('[name=milk]:checked')?.value||0);
  $('#add').textContent='Додати в кошик · '+money(price(id,s,m));
  $('#add').onclick=()=>{const k=[id,s,m].join('-');cart[k]=(cart[k]||0)+1;update();showCart()};
 }
 content.onchange=refresh;refresh();
}
$('#grid').onclick=e=>{const b=e.target.closest('[data-item]');if(b)choose(+b.dataset.item)};
function showCart(){
 let total=0;
 const lines=Object.entries(cart).map(([k,n])=>{
  const [id,s,m]=k.split('-').map(Number),x=items[id],cost=price(id,s,m)*n;
  total+=cost;
  return `<article>${photo(x)}<div>${x.name}<small>${x.sizes[s]}${x.milk?' · '+milkTypes[m]:''}</small><div class="counter"><button data-key="${k}" data-dir="-1" aria-label="Зменшити кількість, ${x.name}">${icon('minus')}</button>${n}<button data-key="${k}" data-dir="1" aria-label="Збільшити кількість, ${x.name}">${icon('plus')}</button></div></div><b>${money(cost)}</b></article>`;
 }).join('');
 openPanel(`<section><h2 id="title">Кошик</h2>${lines||'<p>Кошик поки порожній. Оберіть щось із меню.</p>'}${total?`<h3 class="row">Разом <span>${money(total)}</span></h3><p>Покажіть цей список баристі. Демо не надсилає замовлень і не приймає оплату.</p>`:''}<a href="#menu" id="back" class="cta wide">До меню</a></section>`);
 $('#back').onclick=()=>dialog.close();
 content.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{const {key,dir}=b.dataset;cart[key]+=+dir;if(!cart[key])delete cart[key];update();showCart()});
}
$('#bag').onclick=showCart;
$('#qr').onclick=$('#footqr').onclick=()=>{
 openPanel(`<section>
  <h2 id="title">QR-меню</h2>
  <div id="code">
   <p>Наведіть камеру телефона на код або відкрийте меню на цьому пристрої.</p>
   <img alt="QR-код для відкриття меню Плину" src="plyn-menu.png">
   <a class="cta wide" id="openMenu" href="#menu">Відкрити меню</a>
   <a class="download" download="plyn-menu.png" href="plyn-menu.png">Зберегти QR-код</a>
  </div>
 </section>`);
 $('#openMenu').onclick=()=>dialog.close();
};
function navigation(open){$('nav').classList.toggle('open',open);$('#toggle').setAttribute('aria-expanded',open)}
$('#toggle').onclick=()=>navigation(!$('nav').classList.contains('open'));
$('nav').onclick=()=>navigation(false);
render();update();
