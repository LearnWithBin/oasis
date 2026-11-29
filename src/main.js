import './well.css';
import {loadCatArt,drawCatPreview} from './cat-art.js';
import {mountFullscreen} from './fullscreen.js';
import './style.css';
import { enterOasis, updateProfile, buyItem, moveItem, sellItem, setAnimalHome, setAnimalCompanion, setPenAnimals, collectEggs, isPreview } from './backend.js';
import { mountGame } from './game.js';
import {mountIllustratedGame,loadIllustratedArt,drawAvatarPreview,drawItemPreview} from './illustrated-game.js';
import {palettes,cleanColors} from '../public/style-preview/customization.js';
const illustrated=new URLSearchParams(location.search).get('look')==='illustrated';
if(illustrated)document.documentElement.classList.add('illustrated');
import { avatarMarkup } from './avatar.js';
import { basketPicture } from './egg-basket.js';
import { mountTrading } from './trading.js';
import { ITEMS, itemLabel, capacity } from './catalog.js';
import { isPen, penSpecies, eggCollection, ownedPens, animalPen, penResidents, PEN_CAPACITY } from './pens.js';
import { isAnimal, animalHomeSlot, ownedAnimals } from './animals.js';
const eggIcon='<svg width="18" height="22" viewBox="0 0 24 30" aria-hidden="true"><path d="M12 2C6 2 2 16 2 21a10 8 0 0 0 20 0C22 16 18 2 12 2Z" fill="#fff6dc" stroke="#b99357" stroke-width="2"/><path d="M7 18q-2 5 1 6" fill="none" stroke="#e5cc9e" stroke-width="2"/></svg>';
const asset = name => `${import.meta.env.BASE_URL}assets/${name}`;

const app = document.querySelector('#app');
let oasis, game, intent = { type: 'buy', item: 'palms' }, selected = null;
let avatarPosition = { x: 0.45, y: 0.77 };
let inventoryBusy = false;
const trading = mountTrading({ getOasis: () => oasis, setOasis: data => { oasis = data; sync(); }, say });
const skinOptions = ['#7a4b33', '#a86843', '#d49a6c', '#efc299'];
const hairOptions = ['#191719', '#493128', '#7a4932', '#e8cf86', '#e7eaf0'];
const clothesOptions = ['#ee9b52', '#4b9aaf', '#ad6e96', '#d6ad4d'];

function say(message) {
  const toast = document.querySelector('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(say.timer);
  say.timer = setTimeout(() => { toast.hidden = true; }, 3500);
}

function shell() {
  app.innerHTML = `<main class="shell">
    <header class="topbar"><div class="brand"><span class="brand-icon">✦</span><div><small>LEARNWITHBIN</small><strong>My Oasis</strong></div></div>
      <div class="top-actions"><div class="star-balance"><span>★</span> <b id="stars">0</b> <small>STARS</small></div><button id="full-screen" class="fullscreen-button" aria-pressed="false">Full screen</button><button id="edit" class="round" title="Edit your name and avatar">⚙</button></div></header>
    <section class="stage"><div id="scene"></div><div class="world-avatar" id="world-avatar"></div><div class="scene-title"><span>MY LITTLE WORLD</span><h1 id="title"></h1></div><div class="welcome-tip" id="tip">Tap sand to walk · drag to explore</div></section>
    <nav class="world-controls" aria-label="Explore your Oasis">
      <div class="world-buttons"><button id="zoom-out" type="button" aria-label="Zoom out">−</button><button id="zoom-in" type="button" aria-label="Zoom in">+</button><button id="whole-oasis" type="button">Whole Oasis</button><button id="follow-me" type="button">Follow me</button><button id="expanded-build" type="button" aria-pressed="false">Build menu</button><button id="animal-menu" type="button">Animals</button><button id="chicken-homes" type="button">Chickens</button><button id="cat-homes" type="button">Cats</button><button id="giant-well" type="button">Giant Well</button></div>
      <div id="well-controls" class="well-controls" aria-label="Giant Well controls" hidden></div>
      <span class="world-status" id="world-status"></span><button type="button" class="egg-basket" id="egg-basket">${eggIcon} My basket · 0 eggs</button><span class="land-progress" id="land-progress">Your land grows as you build</span>
    </nav>
    <nav class="shop" aria-label="Build menu"><div class="shop-heading"><b>Build your Oasis</b><span>Choose an item, then tap a glowing spot</span></div>
      <button class="shop-item active" data-type="palms"><img src="${asset('date-palms.webp')}" alt="Date palms"/><span>Date palms</span><b>★ 2</b></button>
      <button class="shop-item" data-type="tent"><img src="${asset('tent.webp')}" alt="Canvas tent"/><span>Canvas tent</span><b>★ 4</b></button>
      <button class="shop-item" data-type="goat"><img src="${asset('baby-goat.svg')}" alt="Baby goat"/><span>Baby goat</span><b>★ 8</b></button>
      <button class="shop-item" data-type="pen"><img src="${asset('animal-pen.svg')}" alt="Goat pen"/><span>Goat pen</span><small>room for 6</small><b>★ 12</b></button>
      <button class="shop-item" data-type="chicken"><img src="${asset('chicken.svg')}" alt="Chicken"/><span>Chicken</span><b>★ 6</b></button>
      <button class="shop-item" data-type="coop"><img src="${asset('chicken-coop.svg')}" alt="Chicken coop"/><span>Chicken coop</span><small>room for 6</small><b>★ 12</b></button>
      <button class="shop-item" data-type="cat"><img src="${asset('cat-atlas-v1.webp')}" data-cat="cat" alt="Cat"/><span>Cat</span><b>★ 8</b></button>
      <button class="shop-item" data-type="cat_home"><img src="${asset('cat-atlas-v1.webp')}" data-cat="cat_home" alt="Cat home"/><span>Cat home</span><small>room for 6</small><b>★ 12</b></button>
      <button class="shop-item move" data-type="move"><span class="move-icon">↔</span><span>Rearrange</span><small>free</small></button>
      <button class="shop-item trades" id="class-trades" data-type="trade"><span class="move-icon">⇄</span><span>Class trades</span><small>items or stars</small><b id="trade-count" hidden></b></button>
    </nav><div id="toast" class="toast" role="status" hidden></div>
    <div id="modal-root"></div>${isPreview ? '<span class="preview-label">PRIVATE PREVIEW</span>' : ''}
  </main>`;
  document.querySelector('#edit').onclick = () => showProfile();
  const switchLook=document.createElement('a');switchLook.className='look-switch';switchLook.textContent=illustrated?'Original view':'New illustrated view';const params=new URLSearchParams(location.search);if(illustrated)params.delete('look');else params.set('look','illustrated');switchLook.href=location.pathname+'?'+params;document.querySelector('.world-buttons').append(switchLook);
  if(illustrated){const rocks=document.createElement('button');rocks.textContent='Waterfall rocks';rocks.onclick=()=>game.visitWaterfall();document.querySelector('.world-buttons').append(rocks);document.querySelector('#edit').setAttribute('aria-label','Avatar colors and Oasis name');}
  document.querySelectorAll('.shop-item').forEach(button => button.onclick = () => {
    if (button.dataset.type === 'trade') return trading.open();
    selected = null;
    const type = button.dataset.type;
    intent = type === 'move' ? { type: 'move' } : { type: 'buy', item: type };
    document.querySelectorAll('.shop-item').forEach(b => b.classList.toggle('active', b === button));
    document.querySelector('#tip').textContent = type === 'move' ? 'Tap an item, then tap an empty spot' : isPen(type)?'Tap a roomy glowing spot to build a pen':'Tap sand to walk · drag to explore';
    game?.refresh();
  });
  illustratedThumbnails();new MutationObserver(illustratedThumbnails).observe(document.querySelector('#modal-root'),{childList:true,subtree:true});
  game = (illustrated?mountIllustratedGame:mountGame)('scene', () => oasis, handleSpot, handleItem, handleWalk, projectAvatar, () => intent);
  document.querySelector('#zoom-in').onclick = () => game.zoom(1);
  document.querySelector('#zoom-out').onclick = () => game.zoom(-1);
  document.querySelector('#whole-oasis').onclick = () => game.overview();
  document.querySelector('#follow-me').onclick = () => game.follow();
  document.querySelector('#expanded-build').onclick=()=>{const shell=document.querySelector('.shell'),open=shell.classList.toggle('build-menu-open');document.querySelector('#expanded-build').setAttribute('aria-pressed',String(open));};
  document.querySelector('#animal-menu').onclick = showAnimals;
  document.querySelector('#chicken-homes').onclick=showChickenHomes;
  document.querySelector('#cat-homes').onclick=showCatHomes;
  document.querySelector('#giant-well').onclick = () => {
    if (illustrated) {
      game.visitWell();
    } else {
      const destination = new URL(location.href);
      destination.searchParams.set('look', 'illustrated');
      destination.searchParams.set('well', '1');
      location.assign(destination);
    }
  };
  document.querySelector('#egg-basket').onclick=showEggBasket;
  mountFullscreen(document.querySelector('.shell'),document.querySelector('#full-screen'),{onEnter:()=>game.follow()});
  document.addEventListener('keydown', handleWalkKey);
  sync();
  if (!oasis.oasis_name) showProfile();
  else if (illustrated && params.has('well')) {
    const destination = new URL(location.href);
    destination.searchParams.delete('well');
    history.replaceState(null, '', destination);
    game.visitWell();
  }
  trading.refreshBadge();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') trading.refreshBadge();
  });
}

function sync() {
  document.querySelector('#stars').textContent = oasis.stars;
  const waiting=oasis.items.filter(i=>i.item_type==='chicken'&&!animalPen(oasis,i)).length;document.querySelector('#chicken-homes').textContent=waiting?`Chickens · ${waiting} need a coop`:'Chickens';
  document.querySelector('#egg-basket').innerHTML=`${eggIcon} My basket · ${oasis.eggs||0} ${(oasis.eggs||0)===1?'egg':'eggs'}`;
  document.querySelector('#title').textContent = oasis.oasis_name || 'Your Oasis';
  document.querySelector('#world-avatar').innerHTML = avatarMarkup(oasis.avatar, { eggs: oasis.eggs || 0 });
  document.querySelector('#world-status').textContent = `${oasis.items.length} / ${capacity(oasis)} items`;
  document.querySelector('#land-progress').textContent = (oasis.land_level || 1) < 4 ? 'Your land grows as you build' : 'Room for 32 items';
  game?.refresh();
}

function projectAvatar(view) {
  const avatar = document.querySelector('#world-avatar');
  const canvas = document.querySelector('#scene canvas');
  if (!canvas) return;
  avatar.style.left = `${canvas.offsetLeft + view.x * canvas.clientWidth}px`;
  avatar.style.top = `${canvas.offsetTop + view.y * canvas.clientHeight}px`;
  avatar.style.height = `${view.height * canvas.clientHeight}px`;
  avatar.classList.toggle('walking', view.walking);
  avatar.classList.toggle('face-left', view.facingLeft);
  avatarPosition = {x:view.worldX,y:view.worldY};
  avatar.dataset.worldX = view.worldX;
  avatar.dataset.worldY = view.worldY;
  avatar.dataset.zoom = view.zoom;
}

function handleWalk(x, y) {
  if (document.querySelector('.scrim') || !oasis?.oasis_name) return;
  if (!game.walkTo(x,y)) say('Tap the sand inside your land to walk.');
}

function handleWalkKey(event) {
  if (document.querySelector('.scrim') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
  const direction = { ArrowUp: [0, -.045], ArrowDown: [0, .045], ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], w: [0, -.045], s: [0, .045], a: [-.04, 0], d: [.04, 0] }[event.key];
  if (!direction) return;
  event.preventDefault();
  handleWalk(avatarPosition.x + direction[0], avatarPosition.y + direction[1]);
}

function showProfile() {
  if(illustrated)return showIllustratedProfile();
  const root = document.querySelector('#modal-root');
  let avatar = { ...oasis.avatar };
  root.innerHTML = `<div class="scrim"><form class="profile" id="profile-form"><div class="kicker">WELCOME TO YOUR OASIS</div>
    <h2>Make this place yours</h2><p>Choose a name and customize the character who lives here.</p>
    <label for="oasis-name">Oasis name</label><input id="oasis-name" maxlength="32" minlength="2" required autocomplete="off" placeholder="My Oasis" />
    <div class="avatar-preview" id="avatar-preview"></div><div class="color-group"><span>Skin tone</span><div id="skin-options"></div></div>
    <div class="color-group"><span>Hair color</span><div id="hair-options"></div></div><div class="color-group"><span>Clothing</span><div id="clothes-options"></div></div>
    <button class="primary" type="submit">Enter my Oasis →</button><div class="form-error" id="form-error" role="alert"></div>
  </form></div>`;
  const form = document.querySelector('#profile-form');
  form.querySelector('#oasis-name').value = oasis.oasis_name || '';
  const draw = () => {
    document.querySelector('#avatar-preview').innerHTML = avatarMarkup(avatar);
    [['skin', skinOptions], ['hair', hairOptions], ['clothes', clothesOptions]].forEach(([part, choices]) => {
      const row = document.querySelector(`#${part}-options`);
      row.innerHTML = '';
      choices.forEach(color => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = `swatch ${avatar[part] === color ? 'chosen' : ''}`;
        b.style.background = color; b.setAttribute('aria-label', part === 'hair' && color === '#e8cf86' ? 'Blonde hair' : part === 'hair' && color === '#e7eaf0' ? 'White hair' : `${part} ${color}`);
        b.onclick = () => { avatar[part] = color; draw(); };
        row.append(b);
      });
    });
  };
  draw();
  form.onsubmit = async event => {
    event.preventDefault();
    const name = form.querySelector('#oasis-name').value.trim();
    if (name.length < 2) return;
    const button = form.querySelector('.primary'); button.disabled = true;
    try { oasis = await updateProfile(name, avatar); root.innerHTML = ''; sync(); }
    catch (error) { form.querySelector('#form-error').textContent = error.message; button.disabled = false; }
  };
}

async function handleSpot(index) {
  if (document.querySelector('.scrim') || inventoryBusy) return;
  if (!oasis.oasis_name) return showProfile();
  inventoryBusy = true;
  const oldLevelForView = oasis.land_level || 1;
  try {
    if (intent.type === 'animal-home') {
      oasis = await setAnimalHome(index); intent = {type:'buy',item:'goat'};
      document.querySelectorAll('.shop-item').forEach(button=>button.classList.toggle('active',button.dataset.type==='goat'));
      document.querySelector('#tip').textContent = 'Tap sand to walk · drag to explore';
      say('Your animals are walking to their new home.');
    } else if (intent.type === 'move') {
      if (!selected) return say('Tap an item first, then choose where to move it.');
      oasis = await moveItem(selected.id, index); selected = null; say('Your item has moved.');
    } else {
      const oldLevel = oasis.land_level || 1;
      oasis = await buyItem(intent.item, index);
      if ((oasis.land_level || 1) > oldLevel) {
        say('Your Oasis grew! New ground is open around your land.');
      } else say(isAnimal(intent.item) ? 'Your new animal has joined the home group.' : `Added ${itemLabel(intent.item).toLowerCase()} to your Oasis!`);
    }
    sync();
    if(intent.type==='buy'&&isPen(intent.item)){const pen=oasis.items.find(i=>isPen(i.item_type)&&i.slot_index===index);if(pen)showPen(pen);}
    if ((oasis.land_level || 1) > oldLevelForView) game.overview();
  } catch (error) { say(error.message); } finally { inventoryBusy = false; }
}

function handleItem(item) {
  if (document.querySelector('.scrim')) return;
  if (intent.type === 'move') return selectItemToMove(item);
  if(isPen(item.item_type))return showPen(item);
  const root = document.querySelector('#modal-root');
  const label = itemLabel(item.item_type);
  const refund = ITEMS[item.item_type].refund;
  root.innerHTML = `<div class="scrim"><section class="item-dialog" role="dialog" aria-modal="true" aria-labelledby="item-dialog-title">
    <div class="kicker">YOUR OASIS</div><h2 id="item-dialog-title">${label}</h2>
    <p>What would you like to do with this item?</p>
    <div class="dialog-actions"><button type="button" id="choose-move">Move it</button><button type="button" id="choose-sell">Sell for ★ ${refund}</button></div>
    ${isAnimal(item.item_type) ? `<div class="animal-actions"><button id="choose-companion" type="button">${oasis.companion_item_id===item.id?'Send home':'Follow me'}</button><button id="add-animal" type="button">Add another ${label.toLowerCase()} · ★ ${ITEMS[item.item_type].cost}</button></div>` : ''}
    <button type="button" class="item-trade" id="choose-trade">Offer to a classmate</button>
    <button type="button" class="dialog-cancel" id="close-item">Keep it here</button><div class="form-error" id="item-error" role="alert"></div>
  </section></div>`;
  if (isAnimal(item.item_type)) {
    root.querySelector('#choose-move').textContent = animalPen(oasis,item)?'Manage its pen':'Move animal home';
    root.querySelector('#choose-companion').onclick = () => animalAction(() => setAnimalCompanion(oasis.companion_item_id===item.id?null:item.id));
    root.querySelector('#add-animal').onclick = () => animalAction(() => buyItem(item.item_type,animalHomeSlot(oasis)??oasis.items.find(i=>isAnimal(i.item_type)).slot_index), 'Your new animal has joined the home group.');
  }
  root.querySelector('#close-item').onclick = () => { root.innerHTML = ''; };
  root.querySelector('#choose-move').onclick = () => { root.innerHTML = ''; selectItemToMove(item); };
  root.querySelector('#choose-trade').onclick = () => trading.open(item.id);
  root.querySelector('#choose-sell').onclick = () => {
    const dialog = root.querySelector('.item-dialog');
    dialog.querySelector('p').textContent = `Sell this ${label.toLowerCase()} and receive ${refund} ${refund === 1 ? 'star' : 'stars'}?`;
    dialog.querySelector('.dialog-actions').innerHTML = `<button type="button" id="confirm-sell">Yes, sell it</button>`;
    dialog.querySelector('#close-item').textContent = 'Cancel';
    dialog.querySelector('#confirm-sell').onclick = async event => {
      const button = event.currentTarget;
      button.disabled = true;
      try {
        const result = await sellItem(item.id);
        oasis = result.oasis; selected = null; root.innerHTML = ''; sync();
        say(`Sold for ${result.refund} ${result.refund === 1 ? 'star' : 'stars'}.`);
      } catch (error) {
        dialog.querySelector('#item-error').textContent = error.message;
        button.disabled = false;
      }
    };
  };
}

function selectItemToMove(item) {
  if(isAnimal(item.item_type)) {const pen=animalPen(oasis,item);return pen?showPen(pen):chooseAnimalHome();}
  intent = { type: 'move', item:item.item_type, id:item.id };
  document.querySelectorAll('.shop-item').forEach(b => b.classList.toggle('active', b.dataset.type === 'move'));
  selected = item;
  document.querySelector('#tip').textContent = 'Tap an empty spot to move this item';
  game.refresh();
  say('Now tap an empty glowing space to move this item.');
}

function chooseAnimalHome() {
  document.querySelector('#modal-root').innerHTML='';
  intent={type:'animal-home'};selected=null;
  document.querySelector('#tip').textContent='Tap a clear glowing spot for the shared animal home';
  game.refresh();
  say('Choose one spot for animals that live outside a pen.');
}

async function animalAction(action,message) {
  if(inventoryBusy)return;
  inventoryBusy=true;
  const oldLevel=oasis.land_level||1;
  try {
    oasis=await action();document.querySelector('#modal-root').innerHTML='';sync();
    if((oasis.land_level||1)>oldLevel)game.overview();
    say(message || (oasis.companion_item_id?'Your companion will follow you. The others stay home.':'Your companion is walking home.'));
  } catch(error) {
    const field=document.querySelector('#item-error');
    if(field)field.textContent=error.message;else say(error.message);
  } finally {inventoryBusy=false;}
}

function showEggBasket() {
  const root=document.querySelector('#modal-root'),count=oasis.eggs||0;
  root.innerHTML=`<div class="scrim"><section class="item-dialog basket-dialog" role="dialog" aria-modal="true" aria-labelledby="basket-title">
    <div class="kicker">COLLECTED FROM YOUR CHICKENS</div><h2 id="basket-title">My egg basket</h2>
    ${basketPicture(count)}<p class="basket-total">${count} ${count===1?'egg':'eggs'}</p>
    <p>${count?'These eggs are saved in your basket. Your character carries it around the Oasis.':'Your basket is empty. House your chickens in a coop, then collect their eggs.'}</p>
    ${count>6?'<p>The picture shows a few of your eggs; the total above includes them all.</p>':''}
    <button type="button" class="primary" id="basket-coops">Visit chicken coops</button>
    <button type="button" class="dialog-cancel" id="close-basket">Back to my Oasis</button>
  </section></div>`;
  root.querySelector('#basket-coops').onclick=showChickenHomes;
  root.querySelector('#close-basket').onclick=()=>{root.replaceChildren();document.querySelector('#egg-basket').focus();};
  root.querySelector('#close-basket').focus();
}

function showAnimals() {
  const animals=ownedAnimals(oasis),root=document.querySelector('#modal-root');
  root.innerHTML=`<div class="scrim"><section class="item-dialog animal-dialog" role="dialog" aria-modal="true" aria-labelledby="animals-title">
    <div class="kicker">YOUR OASIS</div><h2 id="animals-title">Your animals</h2>
    <p>${animals.length?'Choose one companion to follow you. Animals return to their pen or shared home.':'Buy an animal from the build menu to start your home group.'}</p>
    <div class="animal-list">${animals.map((item,index)=>`<div class="animal-card"><img src="${asset(ITEMS[item.item_type].image)}" ${item.item_type==='cat'?'data-cat="cat"':''} alt=""/><span>${itemLabel(item.item_type)} ${index+1}<small>${oasis.companion_item_id===item.id?'Your companion':animalPen(oasis,item)?itemLabel(animalPen(oasis,item).item_type):'Shared home'}</small></span><button type="button" data-pet="${item.id}">${oasis.companion_item_id===item.id?'Send home':'Follow me'}</button></div>`).join('')}</div>
    ${ownedPens(oasis).map((pen,index)=>`<button type="button" class="item-trade" data-pen="${pen.id}">${itemLabel(pen.item_type)} ${index+1} · ${penResidents(oasis,pen).length}/6 animals</button>`).join('')}
    ${animals.some(i=>!animalPen(oasis,i))?'<button type="button" id="move-animal-home" class="item-trade">Move animal home</button>':''}
    <button type="button" id="close-animals" class="dialog-cancel">Close animals</button><div id="item-error" class="form-error" role="alert"></div>
  </section></div>`;
  root.querySelector('#close-animals').onclick=()=>{root.innerHTML='';};
  root.querySelector('#move-animal-home')?.addEventListener('click',chooseAnimalHome);
  root.querySelectorAll('[data-pen]').forEach(button=>button.onclick=()=>showPen(ownedPens(oasis).find(p=>p.id===button.dataset.pen)));
  root.querySelectorAll('[data-pet]').forEach(button=>button.onclick=()=>animalAction(()=>setAnimalCompanion(oasis.companion_item_id===button.dataset.pet?null:button.dataset.pet)));
}

function showPen(pen) {
 const root=document.querySelector('#modal-root'),animals=ownedAnimals(oasis).filter(i=>i.item_type===penSpecies(pen)),eggs=eggCollection(oasis);
 const number=ownedPens(oasis).findIndex(p=>p.id===pen.id)+1;
 root.innerHTML=`<div class="scrim"><section class="item-dialog animal-dialog" role="dialog" aria-modal="true" aria-labelledby="pen-title">
  <div class="kicker">ON YOUR OASIS</div><h2 id="pen-title">${itemLabel(pen.item_type)} ${number}</h2>
  <p>Choose up to six ${{chicken:'chickens',goat:'goats',cat:'cats'}[penSpecies(pen)]} to live here. Your pet can come out with you and return through the gate.</p>
  ${pen.item_type==='coop'?`<div class="egg-collection"><b>${eggIcon} Your basket: ${oasis.eggs||0} ${(oasis.eggs||0)===1?'egg':'eggs'}</b><p>${!eggs.count?'House your chickens here to start collecting eggs.':eggs.ready?'One egg per housed chicken is ready to collect.':`Next eggs in ${Math.ceil(eggs.wait/3600000)} hours. Collect once every 24 hours.`}</p><button type="button" id="collect-eggs" class="primary" ${eggs.ready?'':'disabled'}>Collect ${eggs.count} ${eggs.count===1?'egg':'eggs'}</button></div>`:''}
  <div class="pen-count" id="pen-count"></div>
  <div class="animal-list">${animals.map((item,index)=>`<label class="animal-card pen-animal"><img src="${asset(ITEMS[item.item_type].image)}" ${item.item_type==='cat'?'data-cat="cat"':''} alt=""/><span>${itemLabel(item.item_type)} ${index+1}<small>${animalPen(oasis,item)?`Lives in ${itemLabel(animalPen(oasis,item).item_type).toLowerCase()}`:'Lives at the shared home'}</small></span><input type="checkbox" value="${item.id}" ${item.pen_item_id===pen.id?'checked':''} aria-label="House ${itemLabel(item.item_type).toLowerCase()} ${index+1}"/></label>`).join('')}</div>
  ${animals.some(i=>!animalPen(oasis,i))?'<button type="button" id="house-waiting" class="item-trade">Select animals waiting for a home</button>':''}
  ${animals.length?'<button type="button" class="primary" id="save-pen">Save animals</button>':'<p>Buy animals from the build menu, then return here to choose their home.</p>'}
  <div class="dialog-actions"><button type="button" id="move-pen">Move pen</button><button type="button" id="sell-pen">Sell for ★ 6</button></div>
  <button type="button" class="dialog-cancel" id="close-pen">Keep it here</button><div class="form-error" id="item-error" role="alert"></div>
 </section></div>`;
 root.querySelector('#collect-eggs')?.addEventListener('click',()=>animalAction(async()=>{const result=await collectEggs();say(`Collected ${result.count} ${result.count===1?'egg':'eggs'}!`);return result.oasis;},'Eggs added to your basket!'));
 const selectedAnimals=()=>Array.from(root.querySelectorAll('input:checked'),input=>input.value);
 const update=()=>{const n=selectedAnimals().length;root.querySelector('#pen-count').textContent=`${n} / ${PEN_CAPACITY} animals`;const save=root.querySelector('#save-pen');if(save)save.disabled=n>PEN_CAPACITY;};
 root.querySelectorAll('input').forEach(input=>input.onchange=update);update();
 root.querySelector('#house-waiting')?.addEventListener('click',()=>{let n=selectedAnimals().length;for(const input of root.querySelectorAll('input:not(:checked)')){const animal=animals.find(i=>i.id===input.value);if(!animalPen(oasis,animal)&&n<PEN_CAPACITY){input.checked=true;n++;}}update();});
 root.querySelector('#save-pen')?.addEventListener('click',()=>animalAction(()=>setPenAnimals(pen.id,selectedAnimals()),'Your animals are walking to their pen.'));
 root.querySelector('#move-pen').onclick=()=>{root.innerHTML='';selectItemToMove(pen);};
 root.querySelector('#close-pen').onclick=()=>{root.innerHTML='';};
 root.querySelector('#sell-pen').onclick=()=>{
  root.querySelector('p').textContent='Sell this pen for 6 stars? Its animals will return to the shared home.';
  const button=root.querySelector('#sell-pen');button.textContent='Yes, sell pen';
  button.onclick=()=>animalAction(async()=>{const result=await sellItem(pen.id);return result.oasis;},'Pen sold for 6 stars. Your animals still belong to you.');
 };
}

app.innerHTML = '<div class="loading">Opening your Oasis…</div>';
enterOasis().then(async data => { oasis = data;await loadCatArt();if(illustrated)await loadIllustratedArt();shell(); }).catch(error => {
  app.innerHTML = `<div class="entry-error"><h1>My Oasis</h1><p></p><small>LearnWithBin</small></div>`;
  app.querySelector('p').textContent = error.message;
});

function showIllustratedProfile(){
 const root=document.querySelector('#modal-root'),avatar=structuredClone(oasis.avatar);
 avatar.style=avatar.style==='boy'?'boy':'girl';
 avatar.colors={girl:cleanColors(avatar.colors?.girl||{skin:avatar.skin,hair:avatar.hair,outfit:avatar.clothes}),boy:cleanColors(avatar.colors?.boy)};
 root.innerHTML=`<div class="scrim"><form class="profile illustrated-profile"><h2>Your Oasis, your avatar</h2><label for="illustrated-name">Oasis name</label><input id="illustrated-name" maxlength="32" minlength="2" required autocomplete="off"/><label for="illustrated-avatar-style">Avatar</label><select id="illustrated-avatar-style"><option value="girl">Girl</option><option value="boy">Boy in thobe</option></select><canvas id="illustrated-avatar-preview" width="128" height="256" aria-label="Your avatar preview"></canvas><p>Colors save separately for each avatar.</p><div id="illustrated-colors"></div><button id="original-colors" type="button">Restore original colors</button><button class="primary" type="submit">Save my Oasis</button>${oasis.oasis_name?'<button id="profile-cancel" type="button" class="dialog-cancel">Cancel</button>':''}<div id="form-error" class="form-error" role="alert"></div></form></div>`;
 const form=root.querySelector('form');form.querySelector('#illustrated-name').value=oasis.oasis_name||'';
 const select=form.querySelector('#illustrated-avatar-style');select.value=avatar.style;
 function draw(){drawAvatarPreview(form.querySelector('canvas'),avatar);}
 function fields(){const target=form.querySelector('#illustrated-colors');target.replaceChildren();for(const[key,choices]of Object.entries(palettes)){if(key==='scarf'&&avatar.style!=='boy')continue;const label=document.createElement('label'),input=document.createElement('select');label.textContent={skin:'Skin tone',hair:'Hair color',outfit:'Outfit color',scarf:'Headscarf color'}[key];input.setAttribute('aria-label',label.textContent);for(const[name,color]of choices)input.add(new Option(name,color));input.value=avatar.colors[avatar.style][key];input.onchange=()=>{avatar.colors[avatar.style][key]=input.value;draw();};label.append(input);target.append(label);}draw();}
 select.onchange=()=>{avatar.style=select.value;fields();};form.querySelector('#original-colors').onclick=()=>{avatar.colors[avatar.style]=cleanColors();fields();};form.querySelector('#profile-cancel')?.addEventListener('click',()=>root.replaceChildren());fields();
 form.onsubmit=async e=>{e.preventDefault();const name=form.querySelector('#illustrated-name').value.trim();if(name.length<2)return;form.querySelector('.primary').disabled=true;try{oasis=await updateProfile(name,avatar);root.replaceChildren();sync();say('Your avatar and Oasis name are saved.');}catch(error){form.querySelector('#form-error').textContent=error.message;form.querySelector('.primary').disabled=false;}};
}

function illustratedThumbnails(){for(const img of document.querySelectorAll('.shop-item img,.animal-card img')){const type=img.dataset.cat||Object.keys(ITEMS).find(type=>img.getAttribute('src')?.endsWith(ITEMS[type].image));if(!type||!illustrated&&!['cat','cat_home'].includes(type))continue;const c=document.createElement('canvas');c.width=100;c.height=60;c.setAttribute('aria-label',itemLabel(type));if(['cat','cat_home'].includes(type))drawCatPreview(c,type);else drawItemPreview(c,type);img.replaceWith(c);}}

function showChickenHomes(){
 const coops=ownedPens(oasis).filter(p=>p.item_type==='coop'),hens=ownedAnimals(oasis).filter(a=>a.item_type==='chicken'),waiting=hens.filter(a=>!animalPen(oasis,a)),root=document.querySelector('#modal-root');
 root.innerHTML=`<div class="scrim"><section class="item-dialog animal-dialog" role="dialog" aria-modal="true" aria-labelledby="chicken-homes-title"><h2 id="chicken-homes-title">Your chickens</h2><p>${!hens.length?'Buy a chicken to start your flock.':waiting.length?`${waiting.length} ${waiting.length===1?'chicken needs':'chickens need'} a coop. Chickens live in the white chicken yard; the brown pen is for goats.`:'Your chickens have a coop. A companion can come out with you and walk home again.'}</p>${coops.map((coop,index)=>`<button type="button" class="item-trade" data-coop="${coop.id}">Chicken coop ${index+1} · ${penResidents(oasis,coop).length}/6 chickens</button>`).join('')}${!coops.length?`<p>You do not own a chicken coop yet. A coop costs ★ ${ITEMS.coop.cost}. You have ★ ${oasis.stars}${oasis.stars<ITEMS.coop.cost?`; save ${ITEMS.coop.cost-oasis.stars} more stars to build one`:''}.</p><button type="button" class="primary" id="choose-coop">Choose a coop spot · ★ ${ITEMS.coop.cost}</button>`:''}<button type="button" class="dialog-cancel" id="close-chicken-homes">Close</button></section></div>`;
 root.querySelector('#close-chicken-homes').onclick=()=>root.replaceChildren();root.querySelectorAll('[data-coop]').forEach(b=>b.onclick=()=>showPen(coops.find(p=>p.id===b.dataset.coop)));
 root.querySelector('#choose-coop')?.addEventListener('click',()=>{root.replaceChildren();if(document.querySelector('.shell').classList.contains('game-expanded')){document.querySelector('.shell').classList.add('build-menu-open');document.querySelector('#expanded-build').setAttribute('aria-pressed','true');}document.querySelector('[data-type="coop"]').click();game.overview();say('Choose a roomy glowing spot for your chicken coop.');});
}

function showCatHomes(){
 const cats=ownedAnimals(oasis).filter(i=>i.item_type==='cat'),homes=ownedPens(oasis).filter(p=>p.item_type==='cat_home'),root=document.querySelector('#modal-root');
 root.innerHTML=`<div class="scrim"><section class="item-dialog animal-dialog" role="dialog" aria-modal="true" aria-labelledby="cat-homes-title"><h2 id="cat-homes-title">Your cats</h2><p>Choose a cat to walk with you, or send it home to rest. Cat homes have a rose-colored border and room for six cats.</p>
 <div class="animal-list">${cats.map((cat,index)=>`<div class="animal-card"><img data-cat="cat" src="${asset(ITEMS.cat.image)}" alt=""/><span>Cat ${index+1}<small>${animalPen(oasis,cat)?'Has a cat home':'Needs a cat home'}</small></span><button type="button" data-cat-pet="${cat.id}">${oasis.companion_item_id===cat.id?'Send home':'Follow me'}</button></div>`).join('')}</div>
 ${homes.map((home,index)=>`<button type="button" class="item-trade" data-cat-home="${home.id}">Cat home ${index+1} · ${penResidents(oasis,home).length}/6 cats</button>`).join('')}
 <button type="button" class="item-trade" id="choose-cat">Choose a cat · ★ ${ITEMS.cat.cost}</button>
 ${!homes.length?`<button type="button" class="primary" id="choose-cat-home">Choose a cat home spot · ★ ${ITEMS.cat_home.cost}</button>`:''}
 <button type="button" class="dialog-cancel" id="close-cat-homes">Close</button><div id="item-error" class="form-error" role="alert"></div></section></div>`;
 root.querySelector('#close-cat-homes').onclick=()=>root.replaceChildren();
 root.querySelectorAll('[data-cat-home]').forEach(b=>b.onclick=()=>showPen(homes.find(p=>p.id===b.dataset.catHome)));
 root.querySelectorAll('[data-cat-pet]').forEach(b=>b.onclick=()=>animalAction(()=>setAnimalCompanion(oasis.companion_item_id===b.dataset.catPet?null:b.dataset.catPet)));
 const choose=type=>{root.replaceChildren();if(document.querySelector('.shell').classList.contains('game-expanded')){document.querySelector('.shell').classList.add('build-menu-open');document.querySelector('#expanded-build').setAttribute('aria-pressed','true');}document.querySelector(`[data-type="${type}"]`).click();game.overview();say(type==='cat'?'Tap a glowing spot to welcome your cat.':'Choose a roomy glowing spot for your cat home.');};
 root.querySelector('#choose-cat').onclick=()=>choose('cat');
 root.querySelector('#choose-cat-home')?.addEventListener('click',()=>choose('cat_home'));
}
