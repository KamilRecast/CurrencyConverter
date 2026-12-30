/** Currency code -> region whose flag and name help people find it. */
export const REGIONS: Record<string, string> = Object.fromEntries(
  (
    "AED:AE AFN:AF ALL:AL AMD:AM AOA:AO ARS:AR AUD:AU AWG:AW AZN:AZ BAM:BA BBD:BB BDT:BD BHD:BH BIF:BI BMD:BM BND:BN " +
    "BOB:BO BRL:BR BSD:BS BTN:BT BWP:BW BYN:BY BZD:BZ CAD:CA CDF:CD CHF:CH CLP:CL CNY:CN COP:CO CRC:CR CUP:CU CVE:CV " +
    "CZK:CZ DJF:DJ DKK:DK DOP:DO DZD:DZ EGP:EG ERN:ER ETB:ET EUR:EU FJD:FJ FKP:FK GBP:GB GEL:GE GGP:GG GHS:GH GIP:GI " +
    "GMD:GM GNF:GN GTQ:GT GYD:GY HKD:HK HNL:HN HTG:HT HUF:HU IDR:ID ILS:IL IMP:IM INR:IN IQD:IQ IRR:IR ISK:IS JEP:JE " +
    "JMD:JM JOD:JO JPY:JP KES:KE KGS:KG KHR:KH KMF:KM KPW:KP KRW:KR KWD:KW KYD:KY KZT:KZ LAK:LA LBP:LB LKR:LK LRD:LR " +
    "LSL:LS LYD:LY MAD:MA MDL:MD MGA:MG MKD:MK MMK:MM MNT:MN MOP:MO MRU:MR MUR:MU MVR:MV MWK:MW MXN:MX MYR:MY MZN:MZ " +
    "NAD:NA NGN:NG NIO:NI NOK:NO NPR:NP NZD:NZ OMR:OM PAB:PA PEN:PE PGK:PG PHP:PH PKR:PK PLN:PL PYG:PY QAR:QA RON:RO " +
    "RSD:RS RUB:RU RWF:RW SAR:SA SBD:SB SCR:SC SDG:SD SEK:SE SGD:SG SHP:SH SLE:SL SOS:SO SRD:SR SSP:SS STN:ST SYP:SY " +
    "SZL:SZ THB:TH TJS:TJ TMT:TM TND:TN TOP:TO TRY:TR TTD:TT TWD:TW TZS:TZ UAH:UA UGX:UG USD:US UYU:UY UZS:UZ VES:VE " +
    "VND:VN VUV:VU WST:WS XAF:CM XCD:LC XCG:CW XOF:SN XPF:PF YER:YE ZAR:ZA ZMW:ZM ZWG:ZW"
  )
    .split(" ")
    .map((pair) => pair.split(":")),
);

export const POPULAR = ["EUR", "USD", "GBP", "CHF", "PLN", "CZK", "NOK", "SEK", "DKK", "UAH", "JPY", "CAD", "AUD", "TRY"];

export const flagOf = (code: string) =>
  [...REGIONS[code]].map((letter) => String.fromCodePoint(0x1f1a5 + letter.charCodeAt(0))).join("");

/** Banknote inks. White text stays readable on every one of them. */
const INKS = ["#0f5c4a", "#1f4a8a", "#6b2d5c", "#93391f", "#0b5f6e", "#7a4f0b", "#40388c", "#4a5d17", "#7d2239", "#3c4f63"];
const KNOWN: Record<string, number> = { PLN: 8, EUR: 1, USD: 0, GBP: 6, CHF: 3, CZK: 4, JPY: 2, NOK: 9, SEK: 5, DKK: 7 };

export const seedOf = (code: string) => [...code].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 7) >>> 0;

const inkIndex = (code: string) => KNOWN[code] ?? seedOf(code) % INKS.length;

/** Inks for the two notes. The second steps aside if both would share a colour. */
export function inksFor(from: string, to: string): [string, string] {
  const first = inkIndex(from);
  const second = inkIndex(to);
  return [INKS[first], INKS[second === first ? (second + 3) % INKS.length : second]];
}
