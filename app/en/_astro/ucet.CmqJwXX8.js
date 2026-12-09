import{H as e,U as t,h as n,n as r}from"./mock.DIvR5U-n.js";import{C as i,S as a,a as o,c as s,d as c,f as l,g as u,l as d,p as f,w as p,y as m}from"./ui.DducGTnr.js";var h=e=>{let t=n(new Date);return e.status===`stornovano`?{cls:`chyba`,ico:`i-storno`,txt:a(`Zrušeno`,`Cancelled`)}:e.status===`probehlo`||e.quote.checkOut<t?{cls:`ok`,ico:`i-ok`,txt:a(`Dokončeno`,`Completed`)}:{cls:`ceka`,ico:`i-ceka`,txt:a(`Doplňte údaje hostů`,`Guest details needed`)}},g=e=>e.status!==`stornovano`&&e.status!==`probehlo`&&e.quote.checkOut>=n(new Date);function _(n,r=-4){let i=e(n.quote.slug),a=i.place.cs.split(`,`)[0].toUpperCase(),o=i.name.cs.split(`,`)[0].replace(/^(Apartmán|Butiková vila|Vila|Uluwatu)\s*/i,``).toUpperCase()||a,s=new Date(n.quote.checkIn),l=`rz-`+n.id.replace(/\W/g,``),u=`${String(s.getMonth()+1).padStart(2,`0`)}/${s.getFullYear()}`;return`<svg class="razitko" viewBox="0 0 128 128" role="img" aria-label="Razítko pobytu: ${c(o)}, ${u}" style="transform:rotate(${r}deg)">
  <defs><path id="${l}" d="M64 64 m-47 0 a47 47 0 1 1 94 0 a47 47 0 1 1 -94 0"/></defs>
  <circle cx="64" cy="64" r="60" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="64" cy="64" r="37" fill="none" stroke="currentColor" stroke-width="1"/>
  <text font-size="10.5" font-weight="600" letter-spacing="2.2"><textPath href="#${l}">${c(o.slice(0,14))} · ${c(a.slice(0,12))} · ${c(t[i.country].cs.toUpperCase())} ·</textPath></text>
  <use href="${p(`ikony.svg`)}#i-klic" x="48" y="36" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.4"/>
  <text x="64" y="80" text-anchor="middle" font-size="11" font-weight="600" letter-spacing=".5">${u}</text></svg>`}function v(n){let m=e(n.quote.slug),g=h(n),_=n.quote,v=`${p(`ucet/pobyt/`)}?id=${encodeURIComponent(n.id)}`,y=JSON.parse(localStorage.getItem(`fh-hoste-`+n.id)||`[]`).length+1;return`<article class="pobyt-hlavni">
    <div class="ph-foto"><img src="${m.photos[0]}" alt="" width="1600" height="1067"></div>
    <div class="ph-telo">
      <div><span class="stav ${g.cls}">${f(g.ico)}${g.txt}</span>
        <h2 style="margin-top:var(--m-3)"><a href="${v}">${i(m.name)}</a></h2>
        <p class="ph-misto">${i(m.place)} · ${i(t[m.country])}</p></div>
      <ul class="fakta">
        <li>${f(`i-kalendar`)}<span>${d(_.checkIn)}–${d(_.checkOut)}</span></li>
        <li>${f(`i-cas`)}${u(_.nights)}</li>
        <li>${f(`i-hoste`)}${l(_.guests)}</li>
      </ul>
      <div class="ph-prog" role="status">
        <p class="ph-prog-r"><b>${a(`Údaje hostů: ${Math.min(y,_.guests)} z ${_.guests}`,`Guest details: ${Math.min(y,_.guests)} of ${_.guests}`)}</b><span>${a(`do `,`by `)}${s(r(_.checkIn,-7))}</span></p>
        <div class="ph-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${_.guests}" aria-valuenow="${Math.min(y,_.guests)}" style="--v:${Math.round(Math.min(y,_.guests)/_.guests*100)}%"><i style="width:${Math.round(Math.min(y,_.guests)/_.guests*100)}%"></i></div>
      </div>
      <div class="tlacitka"><a class="btn" href="${v}#hoste">${a(`Doplnit údaje hostů`,`Add guest details`)}</a><a class="btn ghost" href="${v}">${a(`Detail pobytu`,`Stay details`)}</a></div>
      <div><p class="fine" style="color:var(--text-2)">${a(`Rezervace`,`Booking`)} ${c(n.id)} · ${a(`celkem`,`total`)} ${o(_.toPay,_.currency)}${_.pointsUsed?a(`, z toho ${_.pointsUsed} bodů`,`, of which ${_.pointsUsed} points`):``}</p>
        <p class="radek-body">${f(`i-body`)}${a(`Za tento pobyt získáte <b>${_.pointsEarned} bodů</b>`,`You’ll earn <b>${_.pointsEarned} points</b> for this stay`)}</p></div>
    </div></article>`}function y(t,n){let r=e(t.quote.slug),o=h(t),s=t.quote,c=t.status===`stornovano`?a(`Body za tento pobyt jsme odečetli`,`We’ve taken back the points for this stay`):t.status===`probehlo`?`<b>${m(s.pointsEarned)}</b> ${a(`připsáno`,`added`)}`:`<b>${m(s.pointsEarned)}</b> ${a(`čeká na připsání`,`pending`)}`;return`<article class="pobyt-r">
    <img src="${r.photos[0]}" alt="" width="1600" height="1067" loading="lazy">
    <div class="pr-text">
      <h3><a href="${p(`ucet/pobyt/`)}?id=${encodeURIComponent(t.id)}">${i(r.name)}</a></h3>
      <p class="meta">${d(s.checkIn)}–${d(s.checkOut)}</p>
      <span class="stav ${o.cls}">${f(o.ico)}${o.txt}</span>
      <p class="radek-body">${f(`i-body`)}<span>${c}</span></p>
    </div>${t.status===`probehlo`?_(t,n%2?4:-5):``}</article>`}export{h as i,v as n,y as r,g as t};