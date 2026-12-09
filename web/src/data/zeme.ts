// Země bydliště hosta a telefonní předvolby pro formulář rezervace.
// Nahoře země, odkud jezdí nejvíc hostů, pak abecedně podle jazyka webu.
export interface Zeme { iso: string; cs: string; en: string; tel: string }
export const NAHORE = ["CZ", "SK", "DE", "AT", "PL", "GB"];
export const ZEME: Zeme[] = [
  { iso: "CZ", cs: "Česko", en: "Czechia", tel: "+420" },
  { iso: "SK", cs: "Slovensko", en: "Slovakia", tel: "+421" },
  { iso: "DE", cs: "Německo", en: "Germany", tel: "+49" },
  { iso: "AT", cs: "Rakousko", en: "Austria", tel: "+43" },
  { iso: "PL", cs: "Polsko", en: "Poland", tel: "+48" },
  { iso: "GB", cs: "Spojené království", en: "United Kingdom", tel: "+44" },
  { iso: "AE", cs: "Spojené arabské emiráty", en: "United Arab Emirates", tel: "+971" },
  { iso: "AU", cs: "Austrálie", en: "Australia", tel: "+61" },
  { iso: "BE", cs: "Belgie", en: "Belgium", tel: "+32" },
  { iso: "BG", cs: "Bulharsko", en: "Bulgaria", tel: "+359" },
  { iso: "CA", cs: "Kanada", en: "Canada", tel: "+1" },
  { iso: "CH", cs: "Švýcarsko", en: "Switzerland", tel: "+41" },
  { iso: "CN", cs: "Čína", en: "China", tel: "+86" },
  { iso: "CY", cs: "Kypr", en: "Cyprus", tel: "+357" },
  { iso: "DK", cs: "Dánsko", en: "Denmark", tel: "+45" },
  { iso: "EE", cs: "Estonsko", en: "Estonia", tel: "+372" },
  { iso: "ES", cs: "Španělsko", en: "Spain", tel: "+34" },
  { iso: "FI", cs: "Finsko", en: "Finland", tel: "+358" },
  { iso: "FR", cs: "Francie", en: "France", tel: "+33" },
  { iso: "GR", cs: "Řecko", en: "Greece", tel: "+30" },
  { iso: "HR", cs: "Chorvatsko", en: "Croatia", tel: "+385" },
  { iso: "HU", cs: "Maďarsko", en: "Hungary", tel: "+36" },
  { iso: "ID", cs: "Indonésie", en: "Indonesia", tel: "+62" },
  { iso: "IE", cs: "Irsko", en: "Ireland", tel: "+353" },
  { iso: "IL", cs: "Izrael", en: "Israel", tel: "+972" },
  { iso: "IN", cs: "Indie", en: "India", tel: "+91" },
  { iso: "IS", cs: "Island", en: "Iceland", tel: "+354" },
  { iso: "IT", cs: "Itálie", en: "Italy", tel: "+39" },
  { iso: "JP", cs: "Japonsko", en: "Japan", tel: "+81" },
  { iso: "KR", cs: "Jižní Korea", en: "South Korea", tel: "+82" },
  { iso: "LT", cs: "Litva", en: "Lithuania", tel: "+370" },
  { iso: "LU", cs: "Lucembursko", en: "Luxembourg", tel: "+352" },
  { iso: "LV", cs: "Lotyšsko", en: "Latvia", tel: "+371" },
  { iso: "MT", cs: "Malta", en: "Malta", tel: "+356" },
  { iso: "NL", cs: "Nizozemsko", en: "Netherlands", tel: "+31" },
  { iso: "NO", cs: "Norsko", en: "Norway", tel: "+47" },
  { iso: "NZ", cs: "Nový Zéland", en: "New Zealand", tel: "+64" },
  { iso: "OM", cs: "Omán", en: "Oman", tel: "+968" },
  { iso: "PH", cs: "Filipíny", en: "Philippines", tel: "+63" },
  { iso: "PT", cs: "Portugalsko", en: "Portugal", tel: "+351" },
  { iso: "RO", cs: "Rumunsko", en: "Romania", tel: "+40" },
  { iso: "RS", cs: "Srbsko", en: "Serbia", tel: "+381" },
  { iso: "SE", cs: "Švédsko", en: "Sweden", tel: "+46" },
  { iso: "SG", cs: "Singapur", en: "Singapore", tel: "+65" },
  { iso: "SI", cs: "Slovinsko", en: "Slovenia", tel: "+386" },
  { iso: "TH", cs: "Thajsko", en: "Thailand", tel: "+66" },
  { iso: "TR", cs: "Turecko", en: "Turkey", tel: "+90" },
  { iso: "UA", cs: "Ukrajina", en: "Ukraine", tel: "+380" },
  { iso: "US", cs: "Spojené státy", en: "United States", tel: "+1" },
];
/** Seřazený seznam pro jazyk: nejčastější nahoře, zbytek abecedně. */
export function seznamZemi(lang: "cs" | "en") {
  const top = NAHORE.map((k) => ZEME.find((z) => z.iso === k)!);
  const zbytek = ZEME.filter((z) => !NAHORE.includes(z.iso)).sort((a, b) => a[lang].localeCompare(b[lang], lang));
  return { top, zbytek };
}
