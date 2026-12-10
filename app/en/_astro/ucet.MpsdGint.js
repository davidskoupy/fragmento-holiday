import{B as e,V as t,h as n}from"./mock.BqfjS5c7.js";import{C as r,E as i,T as a,_ as o,a as s,b as c,c as l,d as u,f as d,l as f,p,w as m}from"./ui.Bs9UjH98.js";var h=e=>{let t=n(new Date);return e.status===`stornovano`?{cls:`chyba`,ico:`i-storno`,txt:r(`Zrušeno`,`Cancelled`)}:e.status===`probehlo`||e.quote.checkOut<t?{cls:`ok`,ico:`i-ok`,txt:r(`Dokončeno`,`Completed`)}:{cls:`ceka`,ico:`i-ceka`,txt:r(`Doplňte údaje hostů`,`Guest details needed`)}},g=e=>e.status!==`stornovano`&&e.status!==`probehlo`&&e.quote.checkOut>=n(new Date);function _(n,r=-4){let a=e(n.quote.slug),o=a.place.cs.split(`,`)[0].toUpperCase(),s=a.name.cs.split(`,`)[0].replace(/^(Apartmán|Butiková vila|Vila|Uluwatu)\s*/i,``).toUpperCase()||o,c=new Date(n.quote.checkIn),l=`rz-`+n.id.replace(/\W/g,``),d=`${String(c.getMonth()+1).padStart(2,`0`)}/${c.getFullYear()}`;return`<svg class="razitko" viewBox="0 0 128 128" role="img" aria-label="Razítko pobytu: ${u(s)}, ${d}" style="transform:rotate(${r}deg)">
  <defs><path id="${l}" d="M64 64 m-47 0 a47 47 0 1 1 94 0 a47 47 0 1 1 -94 0"/></defs>
  <circle cx="64" cy="64" r="60" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="64" cy="64" r="37" fill="none" stroke="currentColor" stroke-width="1"/>
  <text font-size="10.5" font-weight="600" letter-spacing="2.2"><textPath href="#${l}">${u(s.slice(0,14))} · ${u(o.slice(0,12))} · ${u(t[a.country].cs.toUpperCase())} ·</textPath></text>
  <use href="${i(`ikony.svg`)}#i-klic" x="48" y="36" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.4"/>
  <text x="64" y="80" text-anchor="middle" font-size="11" font-weight="600" letter-spacing=".5">${d}</text></svg>`}function v(n){let c=e(n.quote.slug),g=h(n),_=n.quote,v=`${i(`ucet/pobyt/`)}?id=${encodeURIComponent(n.id)}`,y=JSON.parse(localStorage.getItem(`fh-hoste-`+n.id)||`[]`).length+1;return`<article class="pobyt-hlavni">
    <div class="ph-foto"><img src="${c.photos[0]}" alt="" width="1600" height="1067"></div>
    <div class="ph-telo">
      <div><span class="stav ${g.cls}">${p(g.ico)}${g.txt}</span>
        <h2 style="margin-top:var(--m-3)"><a href="${v}">${a(c.name)}</a></h2>
        <p class="ph-misto">${a(c.place)} · ${a(t[c.country])}</p></div>
      <ul class="fakta">
        <li>${p(`i-kalendar`)}<span><span class="nw">${f(_.checkIn)}</span>–<span class="nw">${f(_.checkOut)}</span></span></li>
        <li>${p(`i-cas`)}${o(_.nights)}</li>
        <li>${p(`i-hoste`)}${d(_.guests)}</li>
      </ul>
      <div class="ph-prog" role="status">
        <p class="ph-prog-r"><b>${r(`Údaje hostů: ${Math.min(y,_.guests)} z ${_.guests}`,`Guest details: ${Math.min(y,_.guests)} of ${_.guests}`)}</b><span>${r(`do `,`by `)}${l(m(_.checkIn))}</span></p>
        <div class="ph-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${_.guests}" aria-valuenow="${Math.min(y,_.guests)}" style="--v:${Math.round(Math.min(y,_.guests)/_.guests*100)}%"><i style="width:${Math.round(Math.min(y,_.guests)/_.guests*100)}%"></i></div>
      </div>
      <div class="tlacitka"><a class="btn" href="${v}#hoste">${r(`Doplnit údaje hostů`,`Add guest details`)}</a><a class="btn ghost" href="${v}">${r(`Detail pobytu`,`Stay details`)}</a></div>
      <div><p class="fine" style="color:var(--text-2)">${r(`Rezervace`,`Booking`)} ${u(n.id)} · ${r(`celkem`,`total`)} ${s(_.toPay,_.currency)}${_.pointsUsed?r(`, z toho ${_.pointsUsed} bodů`,`, of which ${_.pointsUsed} points`):``}</p>
        <p class="radek-body">${p(`i-body`)}${r(`Za tento pobyt získáte <b>${_.pointsEarned} bodů</b>`,`You’ll earn <b>${_.pointsEarned} points</b> for this stay`)}</p></div>
    </div></article>`}function y(t,n){let o=e(t.quote.slug),s=h(t),l=t.quote,u=t.status===`stornovano`?r(`Body za tento pobyt jsme odečetli`,`We’ve taken back the points for this stay`):t.status===`probehlo`?`<b>${c(l.pointsEarned)}</b> ${r(`připsáno`,`added`)}`:`<b>${c(l.pointsEarned)}</b> ${r(`čeká na připsání`,`pending`)}`;return`<article class="pobyt-r">
    <img src="${o.photos[0]}" alt="" width="1600" height="1067" loading="lazy">
    <div class="pr-text">
      <h3><a href="${i(`ucet/pobyt/`)}?id=${encodeURIComponent(t.id)}">${a(o.name)}</a></h3>
      <p class="meta">${f(l.checkIn)}–${f(l.checkOut)}</p>
      <span class="stav ${s.cls}">${p(s.ico)}${s.txt}</span>
      <p class="radek-body">${p(`i-body`)}<span>${u}</span></p>
    </div>${t.status===`probehlo`?_(t,n%2?4:-5):``}</article>`}export{h as i,v as n,y as r,g as t};