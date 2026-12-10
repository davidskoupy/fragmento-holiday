// Inspirace (anglicky Journal): články o místech, kde máme vlastní dům.
// Každý článek patří do rubriky a k jedné nebo více nemovitostem; z nich se
// skládá karta „Kde bydlet“, odkazy z detailu („Než vyrazíte“) i znalosti AI průvodce.
// Časy cesty jsou orientační (autem od domu) a před vydáním je potvrzuje správce.
// Až bude backend, přijdou články z CMS ve stejném tvaru (viz POZADAVKY-BACKEND.md).
import { bySlug } from "./properties";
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
  odpovedi?: { cs: (string | null)[]; en: (string | null)[] }; // odpovědi mocku na hotové otázky (ve stejném pořadí, null = zatím neověřeno, bublina otázku nenabídne)
}

const F = "https://www.fragmento.cz/media/properties/";

const VSECHNY_CLANKY: Clanek[] = [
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
    odpovedi: { cs: ["Ano, kaňon Paklenica pod Velebitem je otevřený celý rok. V zimě tu potkáte hlavně horolezce. Vezměte pevné boty a vyrazte dopoledne, kaňon se brzy schová do stínu. Ze Rtiny je to autem asi 50 minut.", "Do Zadaru (autem asi 40 minut): staré město, kavárny a obchody jsou otevřené i v zimě a Mořské varhany hrají za každého počasí. V apartmánu pak pomůže wellness v areálu.", "Přímo v sýrárnách na ostrově Pag, přes most je to ze Rtiny kousek. Většinou vás nechají ochutnat."], en: ["Yes, Paklenica canyon below Velebit is open all year. In winter you’ll mostly meet climbers. Wear sturdy shoes and go in the morning, the canyon soon falls into shade. It’s about 50 minutes by car from Rtina.", "Head to Zadar (about 40 minutes by car): the old town’s cafés and shops stay open in winter and the Sea Organ plays in any weather. Back at the apartment, there’s the wellness area.", "Straight from the cheese dairies on the island of Pag, a short drive over the bridge from Rtina. They usually let you taste first."] },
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
    odpovedi: { cs: ["Lyže si půjčíte ve skiareálu Plešivec, sjezdovka je přímo u domu. Konkrétní půjčovnu vám rádi doporučíme.", "Ano, parkování u apartmánu je v ceně.", "Areál zasněžuje celé sjezdovky, takže se lyžuje i v horší zimě. Když přijde obleva, vyplatí se den v Karlových Varech s kolonádami a termálním bazénem, nebo procházka k vyhlídkám."], en: ["You can hire skis at the Plešivec ski resort, the slope is right by the house. We’re happy to recommend a specific rental shop.", "Yes, parking at the apartment is included.", "The resort makes snow on all its slopes, so you can ski even in a weaker winter. If a thaw comes, spend a day in Karlovy Vary with its colonnades and thermal pool, or walk to the viewpoints."] },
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
    odpovedi: { cs: ["Letadlem přes Bangkok přímo na ostrov Ko Samui, nebo levněji do Surat Thani a dál trajektem. Přesný popis cesty k vile pošleme po rezervaci.", "V lednu začíná na Samui nejlepší období: sucho, slunce a klidné, čisté moře. Ideální je leden až duben.", "Ano. Vily Luna a Nova stojí ve stejné tropické zahradě, s větší partou se dají vzít obě."], en: ["Fly via Bangkok straight to Ko Samui, or more cheaply to Surat Thani and on by ferry. We send detailed directions to the villa after booking.", "January starts Samui’s best season: dry, sunny, with calm, clear sea. January to April is ideal.", "Yes. Villas Luna and Nova share the same tropical garden, so a larger group can book both."] },
  },
  {
    slug: "tonale-lyze-do-kvetna",
    rubrika: "sezona",
    nemovitosti: ["apartman-2kk-v-srdci-alp"],
    destinace: { cs: "Ponte di Legno, Itálie", en: "Ponte di Legno, Italy" },
    nazev: { cs: "Lyže až do května: ledovec Presena nad Ponte di Legno", en: "Skiing into May: the Presena glacier above Ponte di Legno" },
    perex: { cs: "Jarní lyžování v Alpách má delší dny, levnější termíny a prázdné svahy. Proč jet do Tonale v dubnu.", en: "Spring skiing in the Alps means longer days, cheaper dates and empty slopes. Why to go to Tonale in April." },
    kratce: { cs: "Areál Pontedilegno-Tonale má kolem 100 km sjezdovek a ledovec Presena do výšky 3 000 m, takže se tu lyžuje obvykle až do začátku května. Na jaře jsou delší dny, méně lidí a příznivější ceny.", en: "The Pontedilegno-Tonale area has around 100 km of pistes and the Presena glacier up to 3,000 m, so the season usually runs into early May. Spring brings longer days, fewer people and better prices." },
    foto: F + "apartman-2kk-v-srdci-alp/01.webp",
    vydano: "2026-12-09", aktualizovano: "2026-12-09",
    sezonaPro: { cs: "sezónu 2026/27", en: "the 2026/27 season" },
    mesice: [2, 3, 4],
    minut: 4, autor: "Lenka",
    oddily: [
      { h: { cs: "Proč jet na jaře", en: "Why go in spring" },
        p: [{ cs: "Po jarních prázdninách se svahy vyprázdní, dny jsou dlouhé a slunce hřeje. Ráno je sníh tvrdý a rychlý, odpoledne se dá sedět na terase v tričku.", en: "After the school holidays the slopes empty, the days are long and the sun is warm. In the morning the snow is firm and fast, in the afternoon you can sit on a terrace in a T-shirt." }] },
      { h: { cs: "Ledovec Presena", en: "The Presena glacier" }, cesta: { cs: "lanovkou z Passo del Tonale", en: "by cable car from Passo del Tonale" },
        p: [{ cs: "Ledovec sahá do 3 000 m a drží sníh nejdéle. Odtud vede sjezd dlouhý kolem 11 km až dolů do Ponte di Legno, jeden z nejdelších v Itálii.", en: "The glacier reaches 3,000 m and holds snow the longest. From here a run of about 11 km leads all the way down to Ponte di Legno, one of the longest in Italy." }] },
      { h: { cs: "Ponte di Legno po lyžování", en: "Ponte di Legno after skiing" },
        p: [{ cs: "Městečko s kamennými domy a kostelem je klidnější než průsmyk. Večer aperitiv na náměstí, pak polenta a sýry z údolí Valcamonica.", en: "The little town of stone houses is calmer than the pass. An aperitivo on the square in the evening, then polenta and cheese from the Valcamonica valley." }] },
    ],
    faq: [
      { q: { cs: "Do kdy se v Tonale lyžuje?", en: "How late can you ski in Tonale?" }, a: { cs: "Ledovec Presena bývá otevřený obvykle do začátku května. Aktuální stav ověřte před cestou na stránkách areálu.", en: "The Presena glacier is usually open until early May. Check the resort’s website for current conditions before you travel." } },
    ],
    otazky: { cs: ["Jak daleko je to na lanovku?", "Kde si půjčit lyže?", "Je v apartmánu úložna na lyže?"], en: ["How far is the cable car?", "Where can we hire skis?", "Is there a ski room?"] },
    odpovedi: { cs: ["Lanovka na ledovec Presena vede z Passo del Tonale. Lyžařský autobus staví kousek od domu.", "Lyže si půjčíte v Ponte di Legno nebo na Passo del Tonale. Konkrétní půjčovnu vám rádi doporučíme.", null], en: ["The cable car to the Presena glacier leaves from Passo del Tonale. The ski bus stops near the house.", "You can hire skis in Ponte di Legno or at Passo del Tonale. We’re happy to recommend a specific shop.", null] },
  },
  {
    slug: "costa-del-sol-v-zime",
    rubrika: "sezona",
    nemovitosti: ["casares-playa-3kk", "designovy-apartman-3kk-spanelsko"],
    destinace: { cs: "Costa del Sol, Španělsko", en: "Costa del Sol, Spain" },
    nazev: { cs: "Zima na Costa del Sol: káva venku i v lednu", en: "Winter on the Costa del Sol: coffee outdoors in January" },
    perex: { cs: "Přes den kolem 17 °C, slunce a žádné davy. Estepona, bílá vesnice Casares a výlety do Rondy nebo na Gibraltar.", en: "Around 17 °C in the day, sunshine and no crowds. Estepona, the white village of Casares and day trips to Ronda or Gibraltar." },
    kratce: { cs: "Costa del Sol je v zimě jedno z nejteplejších míst v Evropě: přes den bývá kolem 17 °C a hodně slunce. Na koupání je moře studené, na procházky, golf a výlety je to ideální.", en: "In winter the Costa del Sol is one of the warmest places in Europe, with daytime highs around 17 °C and plenty of sun. The sea is cold for swimming, but it’s ideal for walks, golf and day trips." },
    foto: "https://www.fragmento.cz/media/uploads/2026/12/fa103ae0e028b629f65650cf.webp",
    vydano: "2026-12-09", aktualizovano: "2026-12-09",
    sezonaPro: { cs: "zimu 2026/27", en: "winter 2026/27" },
    mesice: [10, 11, 12, 1, 2, 3],
    minut: 4, autor: "Lenka",
    oddily: [
      { h: { cs: "Estepona: promenáda a staré město", en: "Estepona: promenade and old town" }, cesta: { cs: "autem asi 20 min", en: "about 20 min by car" },
        p: [{ cs: "Z promenády stačí odbočit do historického centra, kde úzké uličky s bílými fasádami a barevnými květináči vedou na malá náměstí. V zimě tu sedíte venku na kávě mezi místními.", en: "Turn off the promenade into the old centre, where narrow lanes of white façades and colourful flowerpots lead to small squares. In winter you sit outside with a coffee among the locals." }] },
      { h: { cs: "Casares, bílá vesnice na kopci", en: "Casares, the white village on the hill" }, cesta: { cs: "autem asi 20 min", en: "about 20 min by car" },
        p: [{ cs: "Domy stoupají po svahu až k pozůstatkům maurské pevnosti. Zimní světlo je tu nejhezčí odpoledne, kdy je odsud vidět až na Gibraltar a za jasna i na Afriku.", en: "The houses climb the slope up to the remains of a Moorish fortress. The winter light is best in the afternoon, when you can see as far as Gibraltar and, on clear days, Africa." }] },
      { h: { cs: "Ronda a Gibraltar na jeden den", en: "Ronda and Gibraltar for a day" }, cesta: { cs: "Gibraltar asi 45 min, Ronda asi 1 h 15 min", en: "Gibraltar about 45 min, Ronda about 1 h 15 min" },
        p: [{ cs: "Ronda stojí nad hlubokou soutěskou s kamenným mostem, cesta tam vede horami. Na Gibraltar si vezměte pas, je to britské území.", en: "Ronda sits above a deep gorge spanned by a stone bridge, and the road there winds through the mountains. Take your passport to Gibraltar, as it’s British territory." }] },
    ],
    faq: [
      { q: { cs: "Dá se v zimě koupat?", en: "Can you swim in winter?" }, a: { cs: "Moře má v zimě kolem 15 °C, otužilci ano, ostatní spíš bazén.", en: "The sea is around 15 °C in winter: fine for the hardy, the pool for everyone else." } },
    ],
    otazky: { cs: ["Kam letět?", "Je v apartmánu topení?", "Kde je nejbližší golf?"], en: ["Which airport?", "Is the apartment heated?", "Where is the nearest golf course?"] },
    odpovedi: { cs: ["Nejbližší je letiště Málaga, odtud vede cesta po pobřeží na západ. Přesný popis cesty pošleme po rezervaci.", null, "Costa del Sol je golfová oblast, hřiště jsou v okolí Casares i Estepony. Konkrétní tip vám rádi pošleme."], en: ["The nearest airport is Málaga, then it’s a drive west along the coast. We send detailed directions after booking.", null, "The Costa del Sol is golf country, with courses around Casares and Estepona. We’re happy to send a specific tip."] },
  },
  {
    slug: "uluwatu-pro-surfare",
    rubrika: "pro-koho",
    nemovitosti: ["uluwatu-bali-4kk", "uluwatu-moon-vila-4kk", "uluwatu-sun-vila-4kk", "banga-vila-3kk"],
    destinace: { cs: "Uluwatu, Bali", en: "Uluwatu, Bali" },
    nazev: { cs: "Uluwatu pro surfaře: kdy jet a kam pádlovat", en: "Uluwatu for surfers: when to go and where to paddle out" },
    perex: { cs: "Legendární útesové vlny na jihu Bali, nejlepší od dubna do října. Co zvládne začátečník a co nechat zkušeným.", en: "Legendary reef breaks in the south of Bali, at their best from April to October. What beginners can handle and what to leave to the experienced." },
    kratce: { cs: "Uluwatu je jedno z center surfu na Bali. Nejlepší vlny jsou v suchém období od dubna do října, kdy fouká od pevniny. Hlavní spoty jsou útesové a spíš pro zkušené, začátečníci se učí na mírnějších vlnách se školou.", en: "Uluwatu is one of Bali’s surf hubs. The best waves come in the dry season from April to October, with offshore winds. The main spots break over reef and suit experienced surfers; beginners learn on gentler waves with a school." },
    foto: F + "uluwatu-bali-4kk/01.webp",
    vydano: "2026-12-09", aktualizovano: "2026-12-09",
    sezonaPro: { cs: "sezónu 2027", en: "the 2027 season" },
    mesice: [2, 3, 4, 5, 6, 7, 8],
    minut: 4, autor: "Lenka",
    oddily: [
      { h: { cs: "Kdy jet", en: "When to go" },
        p: [{ cs: "Od dubna do října je sucho a vítr fouká od pevniny, vlny jsou čisté. Nejvíc vln a lidí bývá v létě, září a říjen nabízejí dobré podmínky s menším davem. V období dešťů od listopadu do března je jih Bali na surf méně vhodný.", en: "From April to October it’s dry and the wind blows offshore, so the waves are clean. Summer brings the most swell and the most people; September and October offer good conditions with smaller crowds. In the rainy season from November to March the south is less suited to surfing." }] },
      { h: { cs: "Spoty pro zkušené", en: "Spots for experienced surfers" },
        p: [{ cs: "Uluwatu, Padang Padang nebo Bingin lámou nad mělkým útesem. Jsou rychlé a silné, při odlivu nebezpečné. Ptejte se místních na příliv a odliv.", en: "Uluwatu, Padang Padang and Bingin break over shallow reef. They’re fast and powerful, and dangerous at low tide. Ask locals about the tides." }] },
      { h: { cs: "Začátečníci a rodiny", en: "Beginners and families" },
        p: [{ cs: "Surfové školy vozí začátečníky na písečné pláže s mírnějšími vlnami. Ve vile zůstane zbytek rodiny u bazénu a večer se jede na západ slunce a tanec kecak do chrámu Uluwatu na útesu.", en: "Surf schools take beginners to sandy beaches with gentler waves. The rest of the family stays by the villa pool, and in the evening everyone heads to the cliff-top Uluwatu temple for the sunset and the kecak dance." }],
        tip: { cs: "Čtyři vily v Uluwatu stojí blízko sebe. Větší parta si může vzít dvě.", en: "Our four villas in Uluwatu are close together. A bigger group can take two." } },
    ],
    faq: [
      { q: { cs: "Půjčí nám prkno?", en: "Can we rent a board?" }, a: { cs: "Prkna se půjčují v půjčovnách u pláží i ve školách. Rádi poradíme s konkrétní.", en: "Boards are for rent at beach shops and surf schools. We’re happy to recommend one." } },
    ],
    otazky: { cs: ["Která vila je nejblíž spotům?", "Doporučíte surfovou školu?", "Potřebujeme skútr?"], en: ["Which villa is closest to the breaks?", "Can you recommend a surf school?", "Do we need a scooter?"] },
    odpovedi: { cs: ["Čtyři vily v Uluwatu stojí blízko sebe a k útesovým spotům Uluwatu, Padang Padang a Bingin to mají všechny podobně. Kterou vybrat podle vaší partu, poradí Lenka.", "Školy vozí začátečníky na písečné pláže s mírnějšími vlnami, útesové spoty nechte zkušeným. Konkrétní školu vám rádi doporučíme.", null], en: ["The four Uluwatu villas are close together, and all are a similar distance from the reef breaks at Uluwatu, Padang Padang and Bingin. Lenka can help you pick one for your group.", "Schools take beginners to sandy beaches with gentler waves; leave the reef breaks to experienced surfers. We’re happy to recommend a specific school.", null] },
  },
  {
    slug: "oman-kdy-jet",
    rubrika: "prakticke",
    nemovitosti: ["al-mouj-apartman-oman"],
    destinace: { cs: "Maskat, Omán", en: "Muscat, Oman" },
    nazev: { cs: "Omán: kdy není moc horko a co vidět z Maskatu", en: "Oman: when it isn’t too hot, and what to see from Muscat" },
    perex: { cs: "Od října do dubna příjemné teplo a moře, v létě přes 40 °C. Súk, mešita a vádí na jeden den.", en: "Pleasant warmth and sea from October to April, over 40 °C in summer. The souk, the mosque and a wadi in a day." },
    kratce: { cs: "Do Ománu se nejlépe jezdí od října do dubna, kdy je přes den příjemných 25 až 30 °C. Od června do srpna bývá přes 40 °C a venku se dá být jen ráno a večer.", en: "The best time for Oman is October to April, with pleasant daytime temperatures of 25 to 30 °C. From June to August it’s often above 40 °C and you can only be outside in the morning and evening." },
    foto: "https://www.fragmento.cz/media/uploads/2026/11/b5a2a0f15cced33fa860dcdf.webp",
    vydano: "2026-12-09", aktualizovano: "2026-12-09",
    sezonaPro: { cs: "sezónu 2026/27", en: "the 2026/27 season" },
    mesice: [9, 10, 11, 12, 1, 2],
    minut: 4, autor: "Lenka",
    oddily: [
      { h: { cs: "Al Mouj: všechno pěšky", en: "Al Mouj: everything on foot" }, cesta: { cs: "pláž Azura 100 m, marína 400 m", en: "Azura beach 100 m, marina 400 m" },
        p: [{ cs: "Pláž, marína i promenáda s kavárnami a restauracemi jsou pár minut chůze. V zimě se tu dá snídat venku a odpoledne koupat.", en: "The beach, the marina and a promenade of cafés and restaurants are a few minutes’ walk away. In winter you can have breakfast outside and swim in the afternoon." }] },
      { h: { cs: "Maskat za jeden den", en: "Muscat in a day" }, cesta: { cs: "centrum asi 30 min autem", en: "the centre about 30 min by car" },
        p: [{ cs: "Ráno Velká mešita sultána Kábúse (ženy zahalené vlasy, dlouhé rukávy), odpoledne súk v Mutrahu a večer procházka po nábřeží Corniche.", en: "The Sultan Qaboos Grand Mosque in the morning (women cover their hair, long sleeves for all), the Mutrah souk in the afternoon and a walk along the Corniche in the evening." }] },
      { h: { cs: "Vádí na celý den", en: "A wadi for a whole day" }, cesta: { cs: "Wadi Shab asi 2 h autem", en: "Wadi Shab about 2 h by car" },
        p: [{ cs: "Kaňon s tyrkysovými jezírky, kterými se dá doplavat až k jeskyni s vodopádem. Vyrazte brzy ráno a vezměte boty do vody.", en: "A canyon of turquoise pools you can swim through to a cave with a waterfall. Set off early and bring water shoes." }] },
    ],
    faq: [
      { q: { cs: "Potřebuju vízum?", en: "Do I need a visa?" }, a: { cs: "Pravidla se mění, ověřte si aktuální podmínky pro vaše občanství před cestou.", en: "Rules change, so check the current requirements for your nationality before you travel." } },
    ],
    otazky: { cs: ["Jak se dostat z letiště?", "Je to vhodné pro děti?", "Kde si půjčit auto?"], en: ["How do we get from the airport?", "Is it good for kids?", "Where can we hire a car?"] },
    odpovedi: { cs: ["Z letiště v Maskatu je to do Al Mouj kousek autem. Přesný popis příjezdu pošleme po rezervaci.", "Ano, pláž Azura je 100 metrů od domu a marína s promenádou 400 metrů, všechno dojdete pěšky. S dětmi jeďte od října do dubna, v létě bývá přes 40 °C.", "Auto se vyplatí na výlety, třeba do Wadi Shab (asi 2 hodiny). Půjčovny jsou na letišti v Maskatu."], en: ["Al Mouj is a short drive from Muscat airport. We send detailed arrival instructions after booking.", "Yes, Azura beach is 100 metres away and the marina and promenade 400 metres, all within walking distance. Go with kids between October and April; summer is over 40 °C.", "A car is worth it for day trips such as Wadi Shab (about 2 hours). There are rental desks at Muscat airport."] },
  },
  {
    slug: "korenec-vikend",
    rubrika: "den-po-dni",
    nemovitosti: ["vila-dokola-korenec"],
    destinace: { cs: "Kořenec, Česko", en: "Kořenec, Czechia" },
    nazev: { cs: "Víkend v Kořenci: golf, Moravský kras a Boskovice", en: "A weekend in Kořenec: golf, the Moravian Karst and Boskovice" },
    perex: { cs: "Vila mezi loukami Drahanské vrchoviny. Sobota na golfu nebo v jeskyních, neděle v Boskovicích.", en: "A villa among the meadows of the Drahany Uplands. Saturday golfing or in the caves, Sunday in Boskovice." },
    kratce: { cs: "Kořenec leží na Drahanské vrchovině, kousek od golfového hřiště a necelou hodinu od jeskyní Moravského krasu. Hodí se na prodloužený víkend od jara do podzimu.", en: "Kořenec lies in the Drahany Uplands, close to the golf course and under an hour from the caves of the Moravian Karst. It suits a long weekend from spring to autumn." },
    foto: F + "vila-dokola-korenec/01.webp",
    vydano: "2026-12-09", aktualizovano: "2026-12-09",
    sezonaPro: { cs: "sezónu 2027", en: "the 2027 season" },
    mesice: [3, 4, 5, 6, 7, 8, 9],
    minut: 3, autor: "Lenka",
    oddily: [
      { h: { cs: "Pátek: příjezd a večer na terase", en: "Friday: arrival and an evening on the terrace" },
        p: [{ cs: "Z Brna je to necelá hodina, z Prahy kolem tří. Vila stojí mezi loukami, večer je tu ticho a hvězdy.", en: "It’s under an hour from Brno and around three from Prague. The villa sits among meadows, and the evenings are quiet and starry." }] },
      { h: { cs: "Sobota: golf, nebo jeskyně", en: "Saturday: golf, or caves" }, cesta: { cs: "golf u domu, Punkevní jeskyně asi 45 min", en: "golf by the house, Punkva Caves about 45 min" },
        p: [{ cs: "Golfisté mají hřiště hned u domu. Ostatní vyrazí do Moravského krasu: Punkevní jeskyně s plavbou lodičkou a propast Macocha. Lístky do jeskyní si v sezóně kupte předem.", en: "Golfers have the course right by the house. Everyone else heads for the Moravian Karst: the Punkva Caves with their boat ride and the Macocha Abyss. Buy cave tickets ahead in high season." }] },
      { h: { cs: "Neděle: Boskovice", en: "Sunday: Boskovice" }, cesta: { cs: "autem asi 25 min", en: "about 25 min by car" },
        p: [{ cs: "Zámek, zřícenina hradu a jedna z nejlépe zachovaných židovských čtvrtí v Česku. Oběd ve městě a cestou domů.", en: "A château, a castle ruin and one of the best-preserved Jewish quarters in Czechia. Lunch in town and then home." }] },
    ],
    faq: [
      { q: { cs: "Hodí se vila pro děti?", en: "Is the villa good for kids?" }, a: { cs: "Ano, kolem je zahrada a louky, jeskyně děti baví.", en: "Yes, there’s a garden and meadows around it, and kids love the caves." } },
    ],
    otazky: { cs: ["Kolik stojí golf?", "Je u vily parkování?", "Kam na výlet s dětmi?"], en: ["How much is golf?", "Is there parking at the villa?", "Where to go with kids?"] },
    odpovedi: { cs: ["Ceny hry na golfovém hřišti Kořenec najdete na jeho stránkách. Hřiště je hned u domu.", "Ano, parkování u vily je v ceně.", "Do Moravského krasu, asi 45 minut autem: Punkevní jeskyně s plavbou lodičkou a propast Macocha. Lístky v sezóně kupte předem."], en: ["Green fees are on the Kořenec golf course’s website. The course is right by the house.", "Yes, parking at the villa is included.", "The Moravian Karst, about 45 minutes by car: the Punkva Caves with a boat ride and the Macocha Abyss. Buy tickets ahead in high season."] },
  },
];

/** Články jen k domům, které se hostům nabízejí (parametr „Pronajímá se“ z fragmento.cz).
 *  Dům mimo nabídku z článku vypadne, článek bez jediného nabízeného domu se nezobrazí. */
export const CLANKY: Clanek[] = VSECHNY_CLANKY
  .map((c) => ({ ...c, nemovitosti: c.nemovitosti.filter((s) => bySlug(s)) }))
  .filter((c) => c.nemovitosti.length > 0);

/** Země článku = země hlavní nemovitosti (kód jako u vlajek, např. "hr"). */
export const zemeClanku = (c: Clanek) => bySlug(c.nemovitosti[0])?.country ?? "";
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
