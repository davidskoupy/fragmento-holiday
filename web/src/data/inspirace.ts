// Inspirace (anglicky Journal): články o místech, kde máme vlastní dům.
// Každý článek patří do rubriky a k jedné nebo více nemovitostem; z nich se
// skládá karta „Kde bydlet“, odkazy z detailu („Než vyrazíte“) i znalosti AI průvodce.
// Časy cesty jsou orientační (autem od domu) a před vydáním je potvrzuje správce.
// Až bude backend, přijdou články z CMS ve stejném tvaru (viz POZADAVKY-BACKEND.md).
export type T = { cs: string; en: string };

export type RubrikaKlic = "sezona" | "den-po-dni" | "jako-mistni" | "pro-koho" | "prakticke" | "z-domu";
export const RUBRIKY: Record<RubrikaKlic, { nazev: T; popis: T }> = {
  "sezona": { nazev: { cs: "Sezóna", en: "Seasons" }, popis: { cs: "Co dělat v daném měsíci a proč jet zrovna teď", en: "What to do this month and why now is the time to go" } },
  "den-po-dni": { nazev: { cs: "Den po dni", en: "Day by day" }, popis: { cs: "Hotové plány na víkend i týden", en: "Ready-made plans for a weekend or a week" } },
  "jako-mistni": { nazev: { cs: "Jako místní", en: "Like a local" }, popis: { cs: "Jídlo, trhy a tipy správců", en: "Food, markets and tips from our managers" } },
  "pro-koho": { nazev: { cs: "Pro koho", en: "Who it’s for" }, popis: { cs: "Páry, rodiny, parta, lyžaři, surfaři", en: "Couples, families, friends, skiers, surfers" } },
  "prakticke": { nazev: { cs: "Praktické", en: "Practical" }, popis: { cs: "Kdy jet, jak se dostat, co sbalit", en: "When to go, getting there, what to pack" } },
  "z-domu": { nazev: { cs: "Z domu", en: "From the house" }, popis: { cs: "Příběhy našich domů a lidí kolem nich", en: "Stories of our houses and the people around them" } },
};

export interface Oddil {
  h: T;
  p: T[];
  cesta?: T;            // jak daleko od domu, orientačně
  tip?: T;              // tip správce z první ruky
  foto?: string;
}
export interface Clanek {
  slug: string;
  rubrika: RubrikaKlic;
  nemovitosti: string[];        // první je hlavní karta „Kde bydlet“
  destinace: T;                 // např. Zadar, Chorvatsko
  nazev: T;
  perex: T;                     // úvod v kartě a meta description
  kratce: T;                    // odpověď v první větě (Google, AI vyhledávače)
  foto: string;
  vydano: string;               // YYYY-MM-DD
  aktualizovano: string;
  sezonaPro: T;                 // „aktualizováno pro zimu 2026/27“
  mesice: number[];             // kdy článek nabízet jako „teď se hodí“ (1–12)
  minut: number;
  autor: string;
  oddily: Oddil[];
  faq: { q: T; a: T }[];
  otazky: { cs: string[]; en: string[] };   // hotové otázky pro AI průvodce
}

const F = "https://www.fragmento.cz/media/properties/";

export const CLANKY: Clanek[] = [
  {
    slug: "zadar-v-zime",
    rubrika: "sezona",
    nemovitosti: ["apartina-3kk", "apartina-2kk"],
    destinace: { cs: "Zadar, Chorvatsko", en: "Zadar, Croatia" },
    nazev: { cs: "Zadar v zimě: 7 důvodů jet, když je klid", en: "Zadar in winter: 7 reasons to go when it’s quiet" },
    perex: { cs: "Mořské varhany bez davu, Paklenica pro sebe a národní parky za zlomek letní ceny. Co dělat u Zadaru od listopadu do března.", en: "The Sea Organ without the crowds, Paklenica to yourself and national parks for a fraction of the summer price. What to do around Zadar from November to March." },
    kratce: { cs: "V zimě má Zadar přes den kolem 10 až 13 °C, nábřeží patří místním a národní parky stojí zlomek letního vstupného. Na koupání to není, na procházky, jídlo a výlety je to nejlepší čas v roce.", en: "In winter Zadar sees around 10 to 13 °C in the day, the waterfront belongs to locals and national parks cost a fraction of the summer ticket. It’s not swimming weather, but for walks, food and day trips it’s the best time of year." },
    foto: F + "apartina-3kk/04.webp",
    vydano: "2026-12-09", aktualizovano: "2026-12-09",
    sezonaPro: { cs: "zimu 2026/27", en: "winter 2026/27" },
    mesice: [11, 12, 1, 2, 3],
    minut: 6, autor: "Lenka",
    oddily: [
      { h: { cs: "Mořské varhany bez davu", en: "The Sea Organ without the crowds" }, cesta: { cs: "Zadar, autem asi 40 min", en: "Zadar, about 40 min by car" },
        p: [{ cs: "Varhany na špičce poloostrova hrají celý rok a v zimě je vlny rozezní víc než v létě. Hned vedle leží Pozdrav slunci, skleněný kruh, který po setmění svítí. Slunce v prosinci zapadá kolem čtvrté, takže to stihnete i po obědě ve městě.", en: "The organ at the tip of the peninsula plays all year, and in winter the waves make it louder than in summer. Right next to it is the Greeting to the Sun, a glass circle that lights up after dark. In December the sun sets around four, so you can catch it after lunch in town." }] },
      { h: { cs: "Paklenica pro sebe", en: "Paklenica to yourself" }, cesta: { cs: "Starigrad, autem asi 50 min", en: "Starigrad, about 50 min by car" },
        p: [{ cs: "Kaňon pod Velebitem je otevřený celý rok. V zimě tu potkáte hlavně horolezce. Vezměte pevné boty a vyrazte dopoledne, kaňon se brzy schová do stínu.", en: "The canyon below Velebit is open all year. In winter you’ll mostly meet climbers. Bring sturdy shoes and set off in the morning, as the canyon falls into shade early." }],
        tip: { cs: "Z Apartiny je v zimě vidět sníh na hřebeni Velebitu. Za jasného rána je to nejhezčí pohled, který tu máme.", en: "In winter you can see snow on the Velebit ridge from Apartina. On a clear morning it’s the best view we have." } },
      { h: { cs: "Nin, laguna a nejmenší katedrála", en: "Nin, its lagoon and the smallest cathedral" }, cesta: { cs: "autem asi 25 min", en: "about 25 min by car" },
        p: [{ cs: "Nin leží na ostrůvku v laguně. Kostelíku svatého Kříže se přezdívá nejmenší katedrála světa, za městem jsou solná pole a písečné pláže, po kterých se v zimě dá chodit kilometry.", en: "Nin sits on a small island in a lagoon. The little Church of the Holy Cross is nicknamed the world’s smallest cathedral, and beyond the town are salt pans and sandy beaches you can walk for miles in winter." }] },
      { h: { cs: "Pag a jeho sýr", en: "Pag and its cheese" }, cesta: { cs: "autem asi 50 min", en: "about 50 min by car" },
        p: [{ cs: "Přes most na ostrov Pag je to kousek. Paški sir z ovčího mléka koupíte přímo v sýrárnách, kde vás většinou nechají ochutnat. Krajina ostrova je v zimním světle skoro měsíční.", en: "The bridge to the island of Pag is close by. You can buy Paški sir, the island’s sheep’s cheese, straight from the dairies, which usually let you taste first. In winter light the island looks almost lunar." }] },
      { h: { cs: "Krka a Plitvice za zlomek ceny", en: "Krka and Plitvice for a fraction of the price" }, cesta: { cs: "Krka asi 1 h 15 min, Plitvice asi 2 h", en: "Krka about 1 h 15 min, Plitvice about 2 h" },
        p: [{ cs: "Mimo sezónu je vstupné do národních parků výrazně levnější a na lávkách jste skoro sami. Plitvice v mrazu a s ledem na vodopádech jsou zážitek, na který se v létě nedostanete.", en: "Out of season, national park tickets are much cheaper and you have the boardwalks almost to yourself. Plitvice in frost, with ice on the waterfalls, is something summer visitors never see." }] },
      { h: { cs: "Advent ve starém městě", en: "Advent in the old town" }, cesta: { cs: "Zadar, autem asi 40 min", en: "Zadar, about 40 min by car" },
        p: [{ cs: "V prosinci se staré město rozsvítí, na náměstích jsou stánky s fritulemi a svařákem a hrají se koncerty. Je to menší a klidnější advent než ve velkých městech.", en: "In December the old town lights up, the squares fill with stalls selling fritule and mulled wine, and there are concerts. It’s a smaller, calmer Advent than in the big cities." }] },
      { h: { cs: "Pomalá rána s výhledem", en: "Slow mornings with a view" },
        p: [{ cs: "Apartina má velká okna na moře. V zimě je to dům na pomalá rána: káva, výhled na Velebit a nikam nespěchat. Wellness v areálu se hodí po celodenním výletu.", en: "Apartina has big windows onto the sea. In winter it’s a house for slow mornings: coffee, the view of Velebit and nowhere to be. The on-site wellness is welcome after a day out." }] },
    ],
    faq: [
      { q: { cs: "Je v zimě v Zadaru otevřeno?", en: "Is Zadar open in winter?" }, a: { cs: "Ve městě ano: restaurace, kavárny i obchody. V menších místech u moře mají některé podniky zavřeno do jara.", en: "In town, yes: restaurants, cafés and shops. In smaller seaside villages some places close until spring." } },
      { q: { cs: "Potřebuju auto?", en: "Do I need a car?" }, a: { cs: "Z Rtiny ano, veřejná doprava je v zimě řídká. Parkování u apartmánu je v ceně.", en: "From Rtina, yes; public transport is sparse in winter. Parking at the apartment is included." } },
      { q: { cs: "Kam letět?", en: "Which airport?" }, a: { cs: "Do Zadaru létá v zimě méně spojů. Často se vyplatí Split nebo Záhřeb a pronájem auta.", en: "Fewer flights serve Zadar in winter. Split or Zagreb plus a hire car is often the better option." } },
    ],
    otazky: { cs: ["Je Paklenica v zimě otevřená?", "Kam s dětmi, když prší?", "Kde koupit Paški sir?"], en: ["Is Paklenica open in winter?", "Where to go with kids when it rains?", "Where can we buy Pag cheese?"] },
  },
  {
    slug: "tyden-na-plesivci",
    rubrika: "den-po-dni",
    nemovitosti: ["apartman-na-sjezdovce-plesivec"],
    destinace: { cs: "Krušné hory, Česko", en: "Ore Mountains, Czechia" },
    nazev: { cs: "Týden na Plešivci bez jediného přejezdu autem", en: "A week on Plešivec without moving the car" },
    perex: { cs: "Sjezdovka před domem, běžky na magistrále, jeden den v Božím Daru a jeden v termálech. Plán na lyžařský týden v Krušných horách.", en: "A ski slope outside the door, cross-country on the ridge trail, a day in Boží Dar and one in the spa. A plan for a ski week in the Ore Mountains." },
    kratce: { cs: "Plešivec patří k nejvýše položeným a sněhem nejjistějším místům Krušných hor. Z Prahy jste tu za necelé dvě hodiny a na svah i do běžecké stopy vyjíždíte přímo od apartmánu.", en: "Plešivec is one of the highest and most snow-sure spots in the Ore Mountains. It’s under two hours from Prague, and you set off onto the slopes and cross-country trails straight from the apartment." },
    foto: F + "apartman-na-sjezdovce-plesivec/01.webp",
    vydano: "2026-12-09", aktualizovano: "2026-12-09",
    sezonaPro: { cs: "zimu 2026/27", en: "winter 2026/27" },
    mesice: [12, 1, 2, 3],
    minut: 5, autor: "Lenka",
    oddily: [
      { h: { cs: "Sobota: příjezd a první jízdy", en: "Saturday: arrival and first runs" },
        p: [{ cs: "Z Prahy přijedete kolem poledne, vybalíte a odpoledne jste na svahu. Skiareál Plešivec má kolem 11 kilometrů sjezdovek a zasněžuje je celé, takže lyžujete i v horší zimě.", en: "From Prague you arrive around midday, unpack and are on the slopes by afternoon. The Plešivec ski area has about 11 km of pistes, all with snowmaking, so you can ski even in a poor winter." }] },
      { h: { cs: "Neděle a pondělí: celý areál", en: "Sunday and Monday: the whole resort" },
        p: [{ cs: "Dva dny stačí, abyste projeli všechny tratě, od mírných modrých pro děti po rychlejší sjezdy. Odpoledne, když se svahy vyprázdní, se vyplatí ještě jedna hodina.", en: "Two days are enough to ride every run, from gentle blues for kids to faster descents. In the afternoon, when the slopes empty, one more hour is worth it." }] },
      { h: { cs: "Úterý: běžky po Krušnohorské magistrále", en: "Tuesday: cross-country on the ridge trail" }, cesta: { cs: "napojení přímo od domu", en: "joins right by the house" },
        p: [{ cs: "Magistrála vede po hřebeni a na stopu se napojíte bez přejíždění. Okruh podle formy, cestou několik bud s polévkou.", en: "The ridge trail runs along the crest and you join it without driving anywhere. Pick a loop to suit your legs, with a few huts serving soup along the way." }] },
      { h: { cs: "Středa: Boží Dar a Klínovec", en: "Wednesday: Boží Dar and Klínovec" }, cesta: { cs: "autem asi 15–20 min", en: "about 15–20 min by car" },
        p: [{ cs: "Jediný den, kdy sednete do auta. Klínovec je nejvyšší hora Krušných hor s největším areálem v okolí, Boží Dar nejvýše položené město ve střední Evropě.", en: "The one day you get in the car. Klínovec is the highest peak in the Ore Mountains with the largest ski area nearby, and Boží Dar is the highest town in Central Europe." }] },
      { h: { cs: "Čtvrtek: Karlovy Vary a termály", en: "Thursday: Karlovy Vary and the spa" }, cesta: { cs: "autem asi 30 min", en: "about 30 min by car" },
        p: [{ cs: "Den bez lyží. Procházka kolonádami, oplatky a odpoledne v termálním bazénu. Vrátíte se akorát na večeři.", en: "A day off skis. A walk along the colonnades, spa wafers and an afternoon in the thermal pool. You’re back in time for dinner." }] },
      { h: { cs: "Pátek: sáňky, nebo plán B", en: "Friday: sledging, or plan B" },
        p: [{ cs: "Poslední den pro sáňky a dlouhou snídani. Když přijde obleva, berte to jako den na procházku k vyhlídkám a večer u stolu s hrou.", en: "The last day is for sledging and a long breakfast. If a thaw comes, make it a day for a walk to the viewpoints and an evening of board games." }],
        tip: { cs: "Sem patří jedna věta od správce z první ruky, třeba kde v okolí dobře uvaří.", en: "This is where our manager adds a first-hand tip, such as where to eat well nearby." } },
    ],
    faq: [
      { q: { cs: "Jak dlouho drží sníh?", en: "How long does the snow last?" }, a: { cs: "Díky nadmořské výšce a zasněžování obvykle od prosince dlouho do jara.", en: "Thanks to the altitude and snowmaking, usually from December well into spring." } },
      { q: { cs: "Hodí se to pro malé děti?", en: "Is it good for small children?" }, a: { cs: "Ano, mírné sjezdovky jsou hned u domu a apartmán je pro 6 hostů.", en: "Yes, gentle slopes are right by the house and the apartment sleeps 6." } },
    ],
    otazky: { cs: ["Kde si půjčit lyže?", "Je u domu parkování?", "Co dělat, když nebude sníh?"], en: ["Where can we hire skis?", "Is there parking at the house?", "What if there’s no snow?"] },
  },
  {
    slug: "ko-samui-kdy-jet",
    rubrika: "prakticke",
    nemovitosti: ["boutique-vila-luna-4kk-v-tropicke-zahrade", "boutique-vila-nova-3kk-v-tropicke-zahrade"],
    destinace: { cs: "Ko Samui, Thajsko", en: "Koh Samui, Thailand" },
    nazev: { cs: "Ko Samui v prosinci? Raději od ledna", en: "Koh Samui in December? Better from January" },
    perex: { cs: "Samui má jiné počasí než zbytek Thajska. Kdy prší, kdy je moře klidné a proč se vyplatí počkat do ledna.", en: "Samui’s weather differs from the rest of Thailand. When it rains, when the sea is calm and why January is worth the wait." },
    kratce: { cs: "Na Ko Samui nejvíc prší od října do prosince, nejdeštivější bývá listopad. Od ledna do dubna je sucho, klidné moře a nejlepší čas na cestu. Léto je tu na rozdíl od Phuketu také dobré.", en: "On Koh Samui the heaviest rain falls from October to December, with November usually the wettest. January to April is dry, the sea is calm and it’s the best time to go. Unlike Phuket, summer is good here too." },
    foto: F + "boutique-vila-luna-4kk-v-tropicke-zahrade/01.webp",
    vydano: "2026-12-09", aktualizovano: "2026-12-09",
    sezonaPro: { cs: "sezónu 2027", en: "the 2027 season" },
    mesice: [9, 10, 11, 12, 1],
    minut: 4, autor: "Lenka",
    oddily: [
      { h: { cs: "Proč je Samui jiné", en: "Why Samui is different" },
        p: [{ cs: "Ostrov leží v Thajském zálivu, kam monzun dorazí později než na Andamanské moře. Zatímco na Phuketu prší hlavně v létě, na Samui přichází hlavní dešťové období na podzim.", en: "The island lies in the Gulf of Thailand, where the monsoon arrives later than on the Andaman Sea. While Phuket gets most of its rain in summer, Samui’s main wet season comes in autumn." }] },
      { h: { cs: "Leden až duben: nejlepší čas", en: "January to April: the best time" },
        p: [{ cs: "Sucho, slunce, klidné a čisté moře. Duben je nejteplejší a o Songkranu, thajském Novém roce, se slaví vodou po celém ostrově.", en: "Dry, sunny, with a calm, clear sea. April is the hottest month, and at Songkran, Thai New Year, the whole island celebrates with water." }] },
      { h: { cs: "Květen až září: dobrá volba mimo davy", en: "May to September: a good choice without the crowds" },
        p: [{ cs: "Občas krátká přeháňka, jinak teplo a méně lidí. Hodí se, když můžete jet jen v létě.", en: "The odd short shower, otherwise warm and quieter. Good if summer is your only option." }] },
      { h: { cs: "Říjen až prosinec: počítejte s deštěm", en: "October to December: expect rain" },
        p: [{ cs: "Prší vydatně a moře bývá neklidné, výlety lodí se ruší. Kdo jede přes Vánoce, ať počítá s pár deštivými dny. Ke konci prosince se počasí obvykle zlepšuje.", en: "It rains heavily and the sea is often rough, so boat trips get cancelled. If you’re going over Christmas, expect a few rainy days. The weather usually improves towards the end of December." }] },
      { h: { cs: "Co dělat z Mae Nam", en: "What to do from Mae Nam" }, cesta: { cs: "Bophut asi 15 min", en: "Bophut about 15 min" },
        p: [{ cs: "Mae Nam je klidný sever ostrova s dlouhou pláží. Kousek je Fisherman’s Village v Bophutu s páteční noční tržnicí, restauracemi a bary. Za jasných dní se vyplatí lodí do národního parku Ang Thong.", en: "Mae Nam is the island’s quiet north, with a long beach. Close by is Fisherman’s Village in Bophut, with its Friday night market, restaurants and bars. On clear days a boat trip to Ang Thong National Marine Park is worth it." }],
        tip: { cs: "Vily Luna a Nova stojí v jedné tropické zahradě. S větší partou se dají vzít obě.", en: "Villas Luna and Nova share one tropical garden. A larger group can book both." } },
    ],
    faq: [
      { q: { cs: "Je v prosinci na Samui škaredě?", en: "Is December bad on Samui?" }, a: { cs: "Začátek prosince bývá deštivý, konec už lepší. Jistotu dává leden až duben.", en: "Early December is often rainy, the end is usually better. January to April is the safe bet." } },
      { q: { cs: "Jak se na Samui dostat?", en: "How do we get to Samui?" }, a: { cs: "Letadlem přes Bangkok přímo na ostrov, nebo levněji do Surat Thani a dál trajektem.", en: "Fly via Bangkok straight to the island, or more cheaply to Surat Thani and on by ferry." } },
    ],
    otazky: { cs: ["Jak se dostat z letiště do vily?", "Jaká je voda v lednu?", "Dají se vzít obě vily?"], en: ["How do we get from the airport to the villa?", "What’s the sea like in January?", "Can we book both villas?"] },
  },
];

export const clanekBySlug = (s: string) => CLANKY.find((c) => c.slug === s);
/** Články k nemovitosti: nejdřív ty, které se hodí na aktuální měsíc. */
export function clankyPro(slug: string, mesic = new Date().getMonth() + 1) {
  return CLANKY.filter((c) => c.nemovitosti.includes(slug)).sort((a, b) => Number(b.mesice.includes(mesic)) - Number(a.mesice.includes(mesic)));
}
/** „Teď se hodí“: články pro tento měsíc (pro megamenu). */
export function tedSeHodi(mesic = new Date().getMonth() + 1, n = 2) {
  const ted = CLANKY.filter((c) => c.mesice.includes(mesic));
  return [...ted, ...CLANKY.filter((c) => !ted.includes(c))].slice(0, n);
}
export const datumText = (d: string, lang: "cs" | "en") => new Date(d + "T12:00:00").toLocaleDateString(lang === "en" ? "en-GB" : "cs-CZ", { day: "numeric", month: "long", year: "numeric" });
