// Vogue Beauty Atlas — Visual Packshot Renderer & Interactive App

const PHOTOS = {
  hero: "assets/hero.jpg",
  kbeauty: "assets/kbeauty.jpg",
  makeup: "assets/makeup.jpg",
  body: "assets/hair_tools.jpg",
  serums: "assets/serums.jpg",
  cleansers: "assets/cleansers.jpg",
  spf: "assets/spf.jpg",
  masks: "assets/masks.jpg",
  lips_eyes: "assets/lips_eyes.jpg",
  hair_tools: "assets/hair_tools.jpg"
};

const STORAGE_SHELF = "vogue_beauty_atlas_shelf_v2";
const STORAGE_COMPARE = "vogue_beauty_atlas_compare_v2";

const state = {
  view: "explore",
  category: "all",
  edition: "all",
  regionQuick: "all",
  brand: "all",
  mood: null,
  year: "all",
  priceTier: "all",
  skinType: "All",
  concern: "all",
  sort: "newest",
  layout: "grouped",
  brandsExpanded: false,
  catSub: "all",
  discoveryTab: "mood",
  search: "",
  attributes: new Set(),
  region: "all",
  shelf: new Set(JSON.parse(localStorage.getItem(STORAGE_SHELF) || "[]")),
  compare: JSON.parse(localStorage.getItem(STORAGE_COMPARE) || "[]").slice(0, 3)
};

const CONCERN_FILTERS = [
  { id: "all", label: "All Concerns", fn: () => true },
  { id: "brightening", label: "✨ Brightening & Dark Spots", fn: (p) => /vitamin c|bright|dark spot|glow|radiance|txa|tranexamic|niacinamide|ferulic|viniferine|azelaic|pigment|illuminat/i.test(concernText(p)) },
  { id: "anti-aging", label: "⏳ Fine Lines & Firming", fn: (p) => /retinol|retinal|peptide|collagen|firm|anti-aging|wrinkle|mature|lift|egf|led|microcurrent|pdrn|exosome/i.test(concernText(p)) },
  { id: "hydration", label: "💧 Hydration & Barrier Repair", fn: (p) => /barrier|ceramide|hyaluronic|hydrat|moisture|squalane|dry|panthenol|ectoin|b5|cica|rich cream|balm/i.test(concernText(p)) },
  { id: "acne-pores", label: "🫧 Acne, Pores & Oil Control", fn: (p) => /blemish|acne|pore|salicylic|bha|oily|clay|clarif|azelaic|exfoliat|mattif|blurring/i.test(concernText(p)) },
  { id: "redness", label: "🌿 Redness & Sensitive Skin", fn: (p) => /redness|sooth|calm|centella|cica|heartleaf|aloe|rosacea|sensitive|fragrance-free|color-correcting/i.test(concernText(p)) && p.attributes.sensitiveSafe },
  { id: "dewy-glow", label: "🪞 Glass Skin & Dewy Finish", fn: (p) => /glass skin|dewy|luminous|radiant|gloss|sheer|plump|wet-shine|skin tint|flawless filter/i.test(concernText(p)) },
  { id: "hair-repair", label: "💆‍♀️ Hair Repair, Frizz & Shine", fn: (p) => p.category === "hair-tools" && /hair|scalp|frizz|shine|bond|curl|gloss|shampoo|conditioner|masque|oil|airwrap/i.test(concernText(p)) },
  { id: "eye-lash-brow", label: "👁️ Lashes, Brows & Eye Area", fn: (p) => p.category === "lip-eye" && /eye|lash|mascara|liner|kajal|khôl|brow|sourcils/i.test(concernText(p)) }
];

function concernText(p) {
  const acts = (p.keyActives || []).map((a) => `${a.name} ${a.benefit}`).join(" ");
  return `${p.name} ${p.routineStep} ${p.texture} ${p.vogueNote} ${(p.skinTypes || []).join(" ")} ${acts}`;
}

const PRICE_TIERS = [
  { id: "all", label: "All Prices", sub: "" },
  { id: "$", label: "$ Under $30", sub: "Everyday & Pharmacy" },
  { id: "$$", label: "$$ $30–$69", sub: "Prestige" },
  { id: "$$$", label: "$$$ $70+", sub: "Luxury & Tech" }
];

const CATEGORY_SUBS = {
  "lip-eye": [
    { id: "all", label: "All Lip & Eye", fn: () => true },
    { id: "mascara", label: "🖤 Mascaras", fn: (p) => /mascara|lash/i.test(p.routineStep + " " + p.name) },
    { id: "eyeliner", label: "✏️ Eyeliners", fn: (p) => /liner|kajal|khôl|khol/i.test(p.routineStep + " " + p.name) && !/brow|sourcils/i.test(p.routineStep + " " + p.name) },
    { id: "brows", label: "✨ Eyebrows", fn: (p) => /brow|sourcils/i.test(p.routineStep + " " + p.name) },
    { id: "lip-color", label: "💄 Lipsticks & Tints", fn: (p) => /lipstick|lip blush|lip tint|lip glaze/i.test(p.routineStep + " " + p.name) },
    { id: "lip-care", label: "🍯 Lip Balms, Oils & Masks", fn: (p) => /lip/i.test(p.routineStep + " " + p.name) && !/lipstick|lip blush|lip tint|lip glaze|eye & lip/i.test(p.routineStep + " " + p.name) },
    { id: "eye-care", label: "👁️ Eye Creams & Serums", fn: (p) => /eye/i.test(p.routineStep + " " + p.name) && !/liner|kajal|khôl|khol|brow|mascara|lash/i.test(p.routineStep + " " + p.name) }
  ],
  "makeup": [
    { id: "all", label: "All Face Makeup", fn: () => true },
    { id: "complexion", label: "✨ Foundation & Skin Tint", fn: (p) => /foundation|skin tint|complexion|flawless filter|serum|skin wear|soft-matte base|cc |correcting/i.test(p.routineStep + " " + p.name) && !/blush|bronz|concealer|powder|setting|highlight/i.test(p.routineStep + " " + p.name) },
    { id: "blush", label: "🌸 Blush", fn: (p) => /blush|cheek/i.test(p.routineStep + " " + p.name) },
    { id: "bronzer", label: "☀️ Bronzer & Sculpt", fn: (p) => /bronz|contour|sculpt/i.test(p.routineStep + " " + p.name) },
    { id: "concealer", label: "🪄 Concealer & Glow", fn: (p) => /concealer|highlight|wand|palette|illuminator|glass balm|glowy|futuredew/i.test(p.routineStep + " " + p.name) && !/blush/i.test(p.routineStep + " " + p.name) },
    { id: "setting", label: "☁️ Powder & Setting", fn: (p) => /powder|setting|spray|primer|blur/i.test(p.routineStep + " " + p.name) && !/blush|bronz/i.test(p.routineStep + " " + p.name) }
  ],
  "hair-tools": [
    { id: "all", label: "All Hair, Body & Tech", fn: () => true },
    { id: "shampoo", label: "🧴 Shampoos", fn: (p) => /shampoo/i.test(p.routineStep) || /shampoo/i.test(p.name) },
    { id: "conditioner", label: "💧 Conditioners", fn: (p) => /conditioner/i.test(p.routineStep) || /conditioner/i.test(p.name) },
    { id: "mask", label: "✨ Hair Masks", fn: (p) => /hair.*mask|hair repair/i.test(p.routineStep) || (/mask|masque/i.test(p.name) && !/led/i.test(p.name)) },
    { id: "oil", label: "🌿 Hair Oils", fn: (p) => /hair.*oil/i.test(p.routineStep) },
    { id: "other", label: "⚡ Scalp, Body & Tech", fn: (p) => !/shampoo|conditioner|hair.*mask|hair repair|hair.*oil/i.test(p.routineStep) }
  ]
};

const QUICK_REGIONS = [
  { id: "all", label: "All Regions", fn: () => true },
  { id: "uk", label: "🇬🇧 British Vogue", fn: (p) => p.editions.includes("uk") },
  { id: "us", label: "🇺🇸 American Vogue", fn: (p) => p.editions.includes("us") },
  { id: "sg", label: "🇸🇬 Vogue Singapore", fn: (p) => p.editions.includes("sg") },
  { id: "au", label: "🇦🇺 Vogue Australia", fn: (p) => p.editions.includes("au") },
  { id: "eu", label: "🇪🇺 European Vogue", fn: (p) => p.editions.some((e) => ["fr", "it", "de", "es", "scandi"].includes(e)) },
  { id: "kr", label: "🇰🇷 K-Beauty", fn: (p) => p.attributes.kBeauty }
];

function persist() {
  localStorage.setItem(STORAGE_SHELF, JSON.stringify([...state.shelf]));
  localStorage.setItem(STORAGE_COMPARE, JSON.stringify(state.compare));
  updateCounts();
}

const getEd = (id) => VOGUE_EDITIONS.find((e) => e.id === id);
const getCat = (id) => CATEGORIES.find((c) => c.id === id);

const BRAND_ABBR = {
  "Augustinus Bader": "A. BADER",
  "Victoria Beckham Beauty": "V. BECKHAM",
  "Charlotte Tilbury": "C. TILBURY",
  "Allies of Skin": "ALLIES",
  "La Roche-Posay": "L.R.P.",
  "Beauty of Joseon": "B.O.J.",
  "Dr. Barbara Sturm": "DR. STURM",
  "Mecca Cosmetica": "MECCA",
  "Haus Labs by Lady Gaga": "HAUS LABS",
  "One/Size by Patrick Starrr": "ONE/SIZE",
  "Dr. LEVY Switzerland": "DR. LEVY",
  "Westman Atelier": "WESTMAN",
  "Summer Fridays": "S. FRIDAYS",
  "SkinCeuticals": "SKINCEUT.",
  "Paula's Choice": "P. CHOICE",
  "Ultra Violette": "U. VIOLETTE",
  "Giorgio Armani": "ARMANI",
  "Pat McGrath Labs": "P. MCGRATH",
  "Eau Thermale Avène": "AVÈNE",
  "Clé de Peau Beauté": "CLÉ DE PEAU",
  "Benefit Cosmetics": "BENEFIT",
  "Naked Sundays": "N. SUNDAYS",
  "The INKEY List": "INKEY LIST",
  "The Ordinary": "ORDINARY",
  "Ole Henriksen": "OLE H.",
  "Trinny London": "TRINNY",
  "KORA Organics": "KORA",
  "Gucci Beauty": "GUCCI",
  "Fenty Beauty": "FENTY",
  "Shark Beauty": "SHARK",
  "L'Oréal Paris": "L'ORÉAL",
  "Lisa Eldridge": "L. ELDRIDGE",
  "Rare Beauty": "RARE",
  "Sisley-Paris": "SISLEY",
  "Glow Recipe": "GLOW REC.",
  "Olive Young": "OLIVE Y.",
  "Fable & Mane": "FABLE&M.",
  "Bread Beauty Supply": "BREAD",
  "Living Proof": "LIVING P.",
  "Maria Nila": "M. NILA",
  "Drunk Elephant": "DRUNK EL.",
  "Dermalogica": "DERMALOG.",
  "Dear, Klairs": "KLAIRS",
  "Dr. Dennis Gross": "DR. GROSS",
  "Rudolph Care": "RUDOLPH",
  "Dieux Skin": "DIEUX",
  "YSL Beauty": "YSL",
  "CurrentBody": "CURRENTB.",
  "Maybelline New York": "MAYBELL.",
  "Urban Decay": "URBAN D.",
  "Chantecaille": "CHANTEC.",
  "Jillian Dempsey": "J. DEMPSEY",
  "Anastasia Beverly Hills": "A.B.H.",
  "NYX Professional Makeup": "NYX"
};

function shortBrandLabel(brand) {
  if (BRAND_ABBR[brand]) return BRAND_ABBR[brand];
  const up = brand.toUpperCase();
  return up.length > 9 ? up.slice(0, 8) + "." : up;
}

// Bespoke glossy SVG packshot renderer — draws brand-accurate bottle/tube/compact/dropper/cushion silhouettes
function renderPackSVG(p) {
  const { shape, c1, c2, swatch } = p.pack;
  const brandShort = shortBrandLabel(p.brand);
  const id = `g_${p.id.replace(/[^a-z0-9]/gi, "")}`;
  const darkLabel = isLightColor(c1) ? "#26221f" : "#ffffff";

  let body = "";
  if (shape === "dropper") {
    body = `
      <rect x="64" y="14" width="22" height="22" rx="10" fill="${c2}"/>
      <rect x="57" y="34" width="36" height="12" rx="3" fill="${c2}" opacity="0.9"/>
      <path d="M59 46 L91 46 L96 62 L96 132 Q96 142 86 142 L64 142 Q54 142 54 132 L54 62 Z" fill="url(#${id})" stroke="rgba(0,0,0,0.08)" stroke-width="1"/>
      <rect x="60" y="64" width="6" height="68" rx="3" fill="#fff" opacity="0.28"/>
      <rect x="56" y="76" width="38" height="40" rx="3" fill="rgba(255,255,255,0.9)"/>
      <text x="75" y="94" text-anchor="middle" font-size="5.4" font-weight="700" fill="#1d1a18" letter-spacing="0.3">${escapeXml(brandShort)}</text>
      <circle cx="75" cy="107" r="4.5" fill="${swatch}"/>
    `;
  } else if (shape === "tube") {
    body = `
      <path d="M51 22 L99 22 L92 114 L58 114 Z" fill="url(#${id})" stroke="rgba(0,0,0,0.08)" stroke-width="1"/>
      <rect x="51" y="18" width="48" height="6" rx="1.5" fill="${c1}" stroke="rgba(0,0,0,0.12)" stroke-width="0.8"/>
      <rect x="60" y="114" width="30" height="26" rx="4" fill="${c2}"/>
      <path d="M57 32 L63 108" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.28"/>
      <text x="75" y="68" text-anchor="middle" font-size="5.6" font-weight="700" fill="${darkLabel}" letter-spacing="0.3">${escapeXml(brandShort)}</text>
      <rect x="64" y="77" width="22" height="3" rx="1.5" fill="${swatch}"/>
    `;
  } else if (shape === "dome") {
    body = `
      <ellipse cx="75" cy="102" rx="38" ry="30" fill="url(#${id})" stroke="rgba(0,0,0,0.1)" stroke-width="1"/>
      <path d="M40 94 Q75 44 110 94 Z" fill="${swatch}"/>
      <ellipse cx="75" cy="94" rx="35" ry="12" fill="${swatch}" opacity="0.95"/>
      <ellipse cx="64" cy="76" rx="10" ry="5" fill="#fff" opacity="0.32" transform="rotate(-18 64 76)"/>
      <rect x="40" y="95" width="70" height="6" fill="${c2}"/>
      <text x="75" y="117" text-anchor="middle" font-size="6.2" font-weight="700" fill="${darkLabel}" letter-spacing="0.6">${escapeXml(brandShort)}</text>
    `;
  } else if (shape === "cushion") {
    body = `
      <ellipse cx="75" cy="84" rx="44" ry="48" fill="url(#${id})" stroke="rgba(0,0,0,0.12)" stroke-width="1.2"/>
      <ellipse cx="75" cy="84" rx="37" ry="41" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.2"/>
      <ellipse cx="58" cy="58" rx="10" ry="18" fill="#fff" opacity="0.26" transform="rotate(24 58 58)"/>
      <text x="75" y="87" text-anchor="middle" font-size="8" font-weight="700" fill="#fff" letter-spacing="1.2">${escapeXml(brandShort)}</text>
    `;
  } else if (shape === "jar") {
    body = `
      <rect x="42" y="54" width="66" height="20" rx="5" fill="${c2}"/>
      <rect x="40" y="74" width="70" height="58" rx="12" fill="url(#${id})" stroke="rgba(0,0,0,0.08)" stroke-width="1"/>
      <rect x="46" y="80" width="8" height="44" rx="4" fill="#fff" opacity="0.28"/>
      <rect x="51" y="92" width="48" height="24" rx="3" fill="rgba(255,255,255,0.9)"/>
      <text x="75" y="106" text-anchor="middle" font-size="5.8" font-weight="700" fill="#1d1a18" letter-spacing="0.4">${escapeXml(brandShort)}</text>
    `;
  } else if (shape === "lipstick") {
    body = `
      <path d="M64 46 L86 46 L86 24 Q75 12 64 28 Z" fill="${swatch}"/>
      <rect x="61" y="46" width="28" height="34" rx="2" fill="${c1}"/>
      <rect x="57" y="80" width="36" height="58" rx="4" fill="${c2}"/>
      <rect x="61" y="84" width="5" height="50" rx="2" fill="#fff" opacity="0.22"/>
      <text x="75" y="112" text-anchor="middle" font-size="5.4" font-weight="700" fill="#fff" letter-spacing="0.4">${escapeXml(brandShort)}</text>
    `;
  } else if (shape === "stick") {
    body = `
      <path d="M58 46 Q75 24 92 46 Z" fill="${swatch}"/>
      <rect x="56" y="46" width="38" height="22" rx="2" fill="${c2}"/>
      <rect x="54" y="68" width="42" height="72" rx="8" fill="url(#${id})" stroke="rgba(0,0,0,0.08)" stroke-width="1"/>
      <rect x="60" y="74" width="6" height="58" rx="3" fill="#fff" opacity="0.28"/>
      <text x="75" y="108" text-anchor="middle" font-size="5.6" font-weight="700" fill="${darkLabel}" letter-spacing="0.4">${escapeXml(brandShort)}</text>
    `;
  } else if (shape === "lipoil") {
    body = `
      <rect x="61" y="20" width="28" height="44" rx="5" fill="${c2}"/>
      <rect x="57" y="64" width="36" height="76" rx="10" fill="url(#${id})" stroke="rgba(0,0,0,0.1)" stroke-width="1"/>
      <rect x="63" y="72" width="6" height="60" rx="3" fill="#fff" opacity="0.34"/>
      <text x="75" y="106" text-anchor="middle" font-size="5.4" font-weight="700" fill="${darkLabel}" letter-spacing="0.3">${escapeXml(brandShort)}</text>
    `;
  } else if (shape === "compact") {
    body = `
      <rect x="38" y="34" width="74" height="50" rx="8" fill="${c2}"/>
      <rect x="45" y="41" width="60" height="36" rx="4" fill="#ebe7e2" opacity="0.9"/>
      <rect x="38" y="86" width="74" height="52" rx="8" fill="url(#${id})" stroke="rgba(0,0,0,0.12)" stroke-width="1"/>
      <rect x="45" y="93" width="28" height="38" rx="4" fill="${swatch}"/>
      <rect x="77" y="93" width="28" height="38" rx="4" fill="${swatch}" opacity="0.78"/>
      <text x="75" y="62" text-anchor="middle" font-size="6.2" font-weight="700" fill="#231f1d" letter-spacing="0.5">${escapeXml(brandShort)}</text>
    `;
  } else if (shape === "mask") {
    body = `
      <rect x="42" y="22" width="66" height="114" rx="9" fill="url(#${id})" stroke="rgba(0,0,0,0.08)" stroke-width="1"/>
      <line x1="42" y1="36" x2="108" y2="36" stroke="${c2}" stroke-dasharray="3 2" stroke-width="1.2"/>
      <circle cx="75" cy="76" r="21" fill="rgba(255,255,255,0.68)"/>
      <circle cx="68" cy="72" r="2.5" fill="${c2}" opacity="0.5"/>
      <circle cx="82" cy="72" r="2.5" fill="${c2}" opacity="0.5"/>
      <path d="M68 82 Q75 88 82 82" stroke="${c2}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <text x="75" y="114" text-anchor="middle" font-size="6.0" font-weight="700" fill="${darkLabel}" letter-spacing="0.4">${escapeXml(brandShort)}</text>
    `;
  } else if (shape === "pencil") {
    body = `
      <g transform="rotate(-32 75 80)">
        <rect x="68" y="26" width="14" height="106" rx="2" fill="${c1}"/>
        <rect x="68" y="118" width="14" height="14" rx="2" fill="${c2}"/>
        <polygon points="68,26 82,26 75,10" fill="#e5cfa8"/>
        <polygon points="72,17 78,17 75,10" fill="${swatch}"/>
      </g>
      <path d="M40 124 Q75 110 112 126" stroke="${swatch}" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.85"/>
    `;
  } else if (shape === "device") {
    body = `
      <rect x="52" y="24" width="46" height="112" rx="22" fill="url(#${id})" stroke="rgba(0,0,0,0.12)" stroke-width="1.2"/>
      <ellipse cx="75" cy="54" rx="16" ry="18" fill="${c2}" opacity="0.9"/>
      <ellipse cx="75" cy="54" rx="10" ry="12" fill="#fff" opacity="0.45"/>
      <circle cx="75" cy="96" r="6" fill="${swatch}" stroke="#fff" stroke-width="1.5"/>
      <text x="75" y="121" text-anchor="middle" font-size="5.6" font-weight="700" fill="${darkLabel}" letter-spacing="0.4">${escapeXml(brandShort)}</text>
    `;
  } else if (shape === "mist") {
    body = `
      <rect x="65" y="18" width="20" height="18" rx="4" fill="${c2}"/>
      <rect x="52" y="38" width="46" height="100" rx="12" fill="url(#${id})" stroke="rgba(0,0,0,0.08)" stroke-width="1"/>
      <rect x="52" y="38" width="46" height="32" rx="10" fill="${swatch}" opacity="0.5"/>
      <rect x="58" y="46" width="6" height="82" rx="3" fill="#fff" opacity="0.32"/>
      <text x="75" y="96" text-anchor="middle" font-size="5.6" font-weight="700" fill="${darkLabel}" letter-spacing="0.4">${escapeXml(brandShort)}</text>
    `;
  } else {
    // pump bottle
    body = `
      <path d="M68 20 L92 20 L92 27 L78 27 L78 36 L68 36 Z" fill="${c2}"/>
      <rect x="60" y="36" width="30" height="12" rx="3" fill="${c2}"/>
      <rect x="50" y="48" width="50" height="92" rx="10" fill="url(#${id})" stroke="rgba(0,0,0,0.08)" stroke-width="1"/>
      <rect x="56" y="54" width="7" height="78" rx="3.5" fill="#fff" opacity="0.26"/>
      <rect x="54" y="76" width="42" height="38" rx="3" fill="rgba(255,255,255,0.9)"/>
      <text x="75" y="94" text-anchor="middle" font-size="5.4" font-weight="700" fill="#1d1a18" letter-spacing="0.3">${escapeXml(brandShort)}</text>
      <rect x="65" y="102" width="20" height="4" rx="2" fill="${swatch}"/>
    `;
  }

  return `
    <svg viewBox="0 0 150 155" width="150" height="155" aria-hidden="true">
      <defs>
        <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${shadeHex(c1, -14)}"/>
        </linearGradient>
      </defs>
      ${body}
    </svg>
  `;
}

function escapeXml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function isLightColor(hex) {
  const c = hex.replace("#", "");
  const r = parseInt(c.substr(0, 2), 16), g = parseInt(c.substr(2, 2), 16), b = parseInt(c.substr(4, 2), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 155;
}
function shadeHex(hex, pct) {
  const num = parseInt(hex.replace("#", ""), 16);
  const amt = Math.round(2.55 * pct);
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amt));
  const B = Math.max(0, Math.min(255, (num & 0x0000ff) + amt));
  return "#" + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}

function getFiltered() {
  const q = state.search.trim().toLowerCase();
  const moodObj = state.mood ? MOOD_EDITS.find((m) => m.id === state.mood) : null;
  const regObj = QUICK_REGIONS.find((r) => r.id === state.regionQuick);
  const subList = CATEGORY_SUBS[state.category];
  const catSubObj = subList ? subList.find((s) => s.id === state.catSub) : null;
  const concernObj = CONCERN_FILTERS.find((c) => c.id === state.concern);

  let list = PRODUCTS.filter((p) => {
    if (moodObj && !moodObj.filter(p)) return false;
    if (regObj && !regObj.fn(p)) return false;
    if (state.category !== "all" && p.category !== state.category) return false;
    if (catSubObj && !catSubObj.fn(p)) return false;
    if (concernObj && !concernObj.fn(p)) return false;
    if (state.priceTier !== "all" && p.priceTier !== state.priceTier) return false;
    if (state.edition !== "all" && !p.editions.includes(state.edition)) return false;
    if (state.brand !== "all" && p.brand !== state.brand) return false;
    if (state.year !== "all" && String(p.year) !== state.year) return false;
    if (state.skinType !== "All" && !p.skinTypes.includes(state.skinType) && !p.skinTypes.includes("All")) return false;
    for (const a of state.attributes) if (!p.attributes[a]) return false;

    if (q) {
      const edText = p.editions.map((id) => getEd(id)?.name || "").join(" ");
      const actText = p.keyActives.map((a) => `${a.name} ${a.benefit}`).join(" ");
      const hay = `${p.name} ${p.brand} ${p.origin} ${p.routineStep} ${p.vogueNote} ${p.awardLabel} ${edText} ${actText} ${getCat(p.category)?.label || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (state.sort === "newest") list.sort((a, b) => b.year - a.year || a.brand.localeCompare(b.brand));
  if (state.sort === "price-asc") list.sort((a, b) => a.priceUsd - b.priceUsd);
  if (state.sort === "price-desc") list.sort((a, b) => b.priceUsd - a.priceUsd);
  if (state.sort === "brand") list.sort((a, b) => a.brand.localeCompare(b.brand));

  return list;
}

function updateCounts() {
  document.getElementById("shelfBadge").textContent = state.shelf.size;
  document.getElementById("compareBadge").textContent = state.compare.length;
  document.getElementById("editionsBadge").textContent = VOGUE_EDITIONS.length;
  document.getElementById("statTotal").textContent = PRODUCTS.length;
  const s26 = document.getElementById("stat2026");
  if (s26) s26.textContent = PRODUCTS.filter((p) => p.year === 2026).length;
  document.getElementById("statKbeauty").textContent = PRODUCTS.filter((p) => p.attributes.kBeauty).length;
  document.getElementById("statVegan").textContent = PRODUCTS.filter((p) => p.attributes.vegan).length;
}

function renderDiscoveryTabs() {
  const dots = {
    mood: Boolean(state.mood),
    region: state.regionQuick !== "all",
    brands: state.brand !== "all"
  };
  document.querySelectorAll(".discovery-tab").forEach((tab) => {
    const id = tab.dataset.dtab;
    const active = state.discoveryTab === id;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
    const existingDot = tab.querySelector(".dtab-dot");
    if (dots[id] && !existingDot) {
      const dot = document.createElement("span");
      dot.className = "dtab-dot";
      dot.title = "Active filter";
      tab.appendChild(dot);
    } else if (!dots[id] && existingDot) {
      existingDot.remove();
    }
  });
  document.querySelectorAll(".discovery-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.dpanel === state.discoveryTab);
  });
}

function renderPriceTierRow() {
  const row = document.getElementById("priceTierRow");
  if (!row) return;
  row.innerHTML = `<span class="price-tier-label">Price Tier</span>` + PRICE_TIERS.map((t) => {
    const n = t.id === "all" ? PRODUCTS.length : PRODUCTS.filter((p) => p.priceTier === t.id).length;
    return `<button type="button" class="price-pill ${state.priceTier === t.id ? "active" : ""}" data-ptier="${t.id}">${t.label} <span>(${n})</span></button>`;
  }).join("");
  row.querySelectorAll("[data-ptier]").forEach((btn) => {
    btn.onclick = () => {
      state.priceTier = state.priceTier === btn.dataset.ptier ? "all" : btn.dataset.ptier;
      renderPriceTierRow();
      renderProducts();
    };
  });
}

function renderRegionStrip() {
  const strip = document.getElementById("regionStrip");
  if (!strip) return;
  strip.innerHTML = QUICK_REGIONS.map((r) => {
    const n = PRODUCTS.filter(r.fn).length;
    return `<button class="brand-pill ${state.regionQuick === r.id ? "active" : ""}" data-rquick="${r.id}">${r.label} (${n})</button>`;
  }).join("");
  strip.querySelectorAll("[data-rquick]").forEach((btn) => {
    btn.onclick = () => {
      state.regionQuick = state.regionQuick === btn.dataset.rquick ? "all" : btn.dataset.rquick;
      renderRegionStrip();
      renderDiscoveryTabs();
      renderProducts();
    };
  });
}

function switchView(view) {
  state.view = view;
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  document.querySelectorAll(".view-panel").forEach((p) => p.classList.toggle("active", p.id === `view-${view}`));
  document.getElementById("heroWrap").style.display = view === "explore" ? "block" : "none";
  const catBar = document.getElementById("stickyCatBar");
  if (catBar) catBar.style.display = view === "explore" ? "" : "none";
  if (view === "explore") renderProducts();
  if (view === "editions") renderEditions();
  if (view === "shelf") renderShelf();
  if (view === "compare") renderCompare();
}

function renderMoods() {
  const grid = document.getElementById("moodGrid");
  grid.innerHTML = MOOD_EDITS.map((m) => `
    <button class="mood-card ${state.mood === m.id ? "active" : ""}" data-mood="${m.id}" style="background:${m.bg};">
      <div class="mood-emoji">${m.emoji}</div>
      <div>
        <strong style="color:${m.accent};">${m.title}</strong>
        <span>${m.subtitle}</span>
      </div>
    </button>
  `).join("");
  grid.querySelectorAll("[data-mood]").forEach((btn) => {
    btn.onclick = () => {
      state.mood = state.mood === btn.dataset.mood ? null : btn.dataset.mood;
      renderMoods();
      renderDiscoveryTabs();
      renderProducts();
    };
  });
}

const STICKY_SHORT = { all: "All Picks", toners: "Toners", serums: "Serums", spf: "SPF", masks: "Masks", "hair-tools": "Hair & Tech" };

function renderCatSubStrip() {
  const wrap = document.getElementById("catSubStrip");
  if (!wrap) return;
  const subs = CATEGORY_SUBS[state.category];
  if (!subs) {
    wrap.style.display = "none";
    wrap.innerHTML = "";
    return;
  }
  wrap.style.display = "flex";
  const catItems = PRODUCTS.filter((p) => p.category === state.category);
  wrap.innerHTML = subs.map((s) => {
    const n = catItems.filter(s.fn).length;
    return `<button type="button" class="brand-pill ${state.catSub === s.id ? "active" : ""}" data-cat-sub="${s.id}">${s.label} (${n})</button>`;
  }).join("");
  wrap.querySelectorAll("[data-cat-sub]").forEach((btn) => {
    btn.onclick = () => {
      state.catSub = state.catSub === btn.dataset.catSub ? "all" : btn.dataset.catSub;
      renderCatSubStrip();
      renderProducts();
    };
  });
}

function renderStickyCatBar() {
  const bar = document.getElementById("stickyCatBar");
  if (!bar) return;
  bar.innerHTML = `<div class="sticky-cat-inner">` + CATEGORIES.map((c) => {
    const count = c.id === "all" ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === c.id).length;
    const label = STICKY_SHORT[c.id] || c.label;
    return `<button type="button" class="sticky-cat-pill ${state.category === c.id && state.view === "explore" ? "active" : ""}" data-scat="${c.id}">${label} <span class="sc-count">${count}</span></button>`;
  }).join("") + `</div>`;
  bar.querySelectorAll("[data-scat]").forEach((btn) => {
    btn.onclick = () => {
      state.category = btn.dataset.scat;
      state.catSub = "all";
      if (state.view !== "explore") switchView("explore");
      renderStickyCatBar();
      renderVisualCategories();
      renderCatSubStrip();
      renderProducts();
      document.getElementById("catalogAnchor").scrollIntoView({ behavior: "smooth", block: "start" });
    };
  });
}

function renderVisualCategories() {
  const grid = document.getElementById("visualCatGrid");
  if (!grid) return;
  grid.innerHTML = CATEGORIES.map((c) => {
    const count = c.id === "all" ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === c.id).length;
    return `
      <div class="visual-cat-card ${state.category === c.id ? "active" : ""}" data-cat="${c.id}" role="button" tabindex="0">
        <img src="${PHOTOS[c.photo]}" alt="${c.label}" loading="lazy" />
        <span class="visual-cat-count">${count}</span>
        <div class="visual-cat-overlay">
          <strong>${c.label}</strong>
          <span>${c.subtitle}</span>
        </div>
      </div>
    `;
  }).join("");
  grid.querySelectorAll("[data-cat]").forEach((el) => {
    el.onclick = () => {
      state.category = el.dataset.cat;
      state.catSub = "all";
      renderStickyCatBar();
      renderVisualCategories();
      renderCatSubStrip();
      renderProducts();
      document.getElementById("catalogAnchor").scrollIntoView({ behavior: "smooth", block: "start" });
    };
  });
}

function renderBrandStrip() {
  const strip = document.getElementById("brandStrip");
  const visibleBrands = state.brandsExpanded ? FEATURED_BRANDS : FEATURED_BRANDS.slice(0, 12);
  if (state.brand !== "all" && !visibleBrands.includes(state.brand)) visibleBrands.push(state.brand);
  strip.innerHTML = `<button class="brand-pill ${state.brand === "all" ? "active" : ""}" data-brand="all">All Brands</button>` +
    visibleBrands.map((b) => {
      const n = PRODUCTS.filter((p) => p.brand === b).length;
      return `<button class="brand-pill ${state.brand === b ? "active" : ""}" data-brand="${b}">${b} (${n})</button>`;
    }).join("") +
    `<button type="button" class="brand-more-btn" id="toggleBrandsBtn">${state.brandsExpanded ? "Show fewer brands ▴" : `Show all ${FEATURED_BRANDS.length} brands ▾`}</button>`;
  strip.querySelectorAll("[data-brand]").forEach((btn) => {
    btn.onclick = () => {
      state.brand = state.brand === btn.dataset.brand ? "all" : btn.dataset.brand;
      renderBrandStrip();
      renderDiscoveryTabs();
      renderProducts();
    };
  });
  const tgl = document.getElementById("toggleBrandsBtn");
  if (tgl) tgl.onclick = () => { state.brandsExpanded = !state.brandsExpanded; renderBrandStrip(); };
}

function buildProductCard(p) {
  const saved = state.shelf.has(p.id);
  const cmp = state.compare.includes(p.id);
  const flags = p.editions.map((id) => getEd(id)?.flag || "").join(" ");

  return `
    <article class="product-card">
      <div class="pack-stage" data-open="${p.id}" style="background:${p.pack.bg};">
        <img class="pack-bg-photo" src="${PHOTOS[p.photo]}" alt="" loading="lazy" />
        <div class="pack-tint" style="background:linear-gradient(155deg, ${p.pack.bg}ee 0%, ${p.pack.bg}aa 55%, #ffffffcc 100%);"></div>
        <div class="pack-pedestal"></div>
        <div class="pack-svg-wrap">${renderPackSVG(p)}</div>

        <div class="card-badges">
          <span class="badge">${p.year}</span>
          ${p.attributes.kBeauty ? `<span class="badge badge-kb">🇰🇷 K-Beauty</span>` : ""}
          ${p.attributes.vegan ? `<span class="badge badge-vg">🌱 Vegan</span>` : ""}
        </div>

        <button class="save-btn ${saved ? "saved" : ""}" data-save="${p.id}" title="${saved ? "Saved on My Shelf" : "Save to My Shelf"}">${saved ? "♥" : "♡"}</button>

        <div class="swatch-pill">
          <span class="swatch-dot" style="background:${p.pack.swatch};"></span>
          <span>${p.routineStep}</span>
        </div>
      </div>

      <div class="card-body">
        <div class="card-brand-row">
          <span>${p.brand}</span>
          <span title="Featured Vogue editions">${flags}</span>
        </div>
        <h3 class="card-title" data-open="${p.id}">${p.name}</h3>
        <p class="card-note">${p.vogueNote}</p>

        <div class="card-tags">
          <span class="mini-tag">${getCat(p.category)?.label || p.category}</span>
          ${p.attributes.fragranceFree ? `<span class="mini-tag yes">Fragrance-Free</span>` : p.attributes.crueltyFree ? `<span class="mini-tag yes">Cruelty-Free</span>` : p.attributes.refillable ? `<span class="mini-tag yes">Refillable</span>` : ""}
        </div>

        <div class="card-footer">
          <div class="price">$${p.priceUsd}</div>
          <div style="display:flex;gap:6px;">
            <button class="tiny-btn ${cmp ? "active" : ""}" data-compare="${p.id}">${cmp ? "Comparing ✓" : "Compare"}</button>
            <button class="tiny-btn" data-open="${p.id}">Details</button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function wireCards(root) {
  root.querySelectorAll("[data-open]").forEach((el) => el.onclick = () => openModal(el.dataset.open));
  root.querySelectorAll("[data-save]").forEach((el) => el.onclick = (e) => {
    e.stopPropagation();
    const id = el.dataset.save;
    state.shelf.has(id) ? state.shelf.delete(id) : state.shelf.add(id);
    persist();
    state.view === "shelf" ? renderShelf() : renderProducts();
  });
  root.querySelectorAll("[data-compare]").forEach((el) => el.onclick = (e) => {
    e.stopPropagation();
    const id = el.dataset.compare;
    if (state.compare.includes(id)) state.compare = state.compare.filter((x) => x !== id);
    else { if (state.compare.length >= 3) state.compare.shift(); state.compare.push(id); }
    persist();
    state.view === "shelf" ? renderShelf() : renderProducts();
  });
}

function renderProducts() {
  const list = getFiltered();
  document.getElementById("resultsCount").textContent = `Showing ${list.length} of ${PRODUCTS.length} verified 2023–2026 picks`;
  const hint = document.getElementById("activeHint");
  if (state.edition !== "all") {
    const ed = getEd(state.edition);
    hint.innerHTML = ed ? `Edition: <strong>${ed.flag} ${ed.name}</strong> · <a href="${ed.url}" target="_blank" rel="noopener" class="link-editorial">Open official Vogue beauty ↗</a>` : "";
  } else if (state.mood) {
    const m = MOOD_EDITS.find((x) => x.id === state.mood);
    hint.innerHTML = m ? `Active Mood: <strong>${m.emoji} ${m.title}</strong>` : "";
  } else if (state.category !== "all") {
    const c = getCat(state.category);
    hint.innerHTML = c ? `Category: <strong>${c.label}</strong>` : "";
  } else {
    hint.textContent = "";
  }

  const grid = document.getElementById("productGrid");
  if (!list.length) {
    grid.className = "";
    grid.innerHTML = `<div class="empty-state"><h3>No exact matches</h3><p>Try resetting one of the active filters or picking another Beauty Mood.</p></div>`;
    return;
  }

  updateFiltersBadge();

  if (state.layout === "grouped" && state.category === "all") {
    grid.className = "";
    const orderedCats = CATEGORIES.filter((c) => c.id !== "all").sort((a, b) => a.order - b.order);
    const PREVIEW_LIMIT = 8;
    grid.innerHTML = orderedCats.map((c) => {
      const items = list.filter((p) => p.category === c.id);
      if (!items.length) return "";
      const visible = items.slice(0, PREVIEW_LIMIT);
      const hasMore = items.length > PREVIEW_LIMIT;
      return `
        <section class="cat-section-block" id="cat-sec-${c.id}">
          <div class="cat-section-head">
            <h3>${c.label} <span class="cat-section-count">${items.length} ${items.length === 1 ? "pick" : "picks"}</span></h3>
            <button type="button" class="cat-focus-btn" data-focus-cat="${c.id}">${hasMore ? `See all ${items.length} →` : `Focus ${c.label} →`}</button>
          </div>
          <div class="product-grid">${visible.map(buildProductCard).join("")}</div>
        </section>
      `;
    }).join("");
    grid.querySelectorAll("[data-focus-cat]").forEach((btn) => {
      btn.onclick = () => {
        state.category = btn.dataset.focusCat;
        state.catSub = "all";
        renderStickyCatBar();
        renderVisualCategories();
        renderCatSubStrip();
        renderProducts();
        document.getElementById("catalogAnchor").scrollIntoView({ behavior: "smooth", block: "start" });
      };
    });
    wireCards(grid);
  } else {
    grid.className = "product-grid";
    grid.innerHTML = list.map(buildProductCard).join("");
    wireCards(grid);
  }
}

function renderEditions() {
  const grid = document.getElementById("editionsGrid");
  const list = VOGUE_EDITIONS.filter((e) => state.region === "all" || e.region === state.region);
  grid.innerHTML = list.map((ed) => {
    const n = PRODUCTS.filter((p) => p.editions.includes(ed.id)).length;
    return `
      <article class="edition-card">
        <div class="edition-banner">
          <img src="${PHOTOS[ed.photo]}" alt="${ed.name}" loading="lazy" />
          <div class="edition-banner-overlay">
            <span style="font-size:0.68rem;letter-spacing:0.12em;text-transform:uppercase;opacity:0.9;">${ed.region}</span>
            <h3>${ed.flag} ${ed.name}</h3>
          </div>
        </div>
        <div class="edition-body">
          <p class="edition-sig">${ed.signature}</p>
          <div class="card-tags">${ed.trends.map((t) => `<span class="mini-tag">${t}</span>`).join("")}</div>
          <div class="edition-links">
            <button class="tiny-btn active" data-ed-jump="${ed.id}">View ${n} Picks</button>
            <a class="link-editorial" href="${ed.url}" target="_blank" rel="noopener">Official Beauty ↗</a>
          </div>
        </div>
      </article>
    `;
  }).join("");

  grid.querySelectorAll("[data-ed-jump]").forEach((btn) => {
    btn.onclick = () => {
      resetAllFilters(false);
      state.edition = btn.dataset.edJump;
      syncControls();
      switchView("explore");
      document.getElementById("catalogAnchor").scrollIntoView({ behavior: "smooth" });
    };
  });
}

function renderShelf() {
  const saved = PRODUCTS.filter((p) => state.shelf.has(p.id));
  const vegan = saved.filter((p) => p.attributes.vegan).length;
  const kb = saved.filter((p) => p.attributes.kBeauty).length;
  const total = saved.reduce((s, p) => s + p.priceUsd, 0);

  document.getElementById("shelfStats").innerHTML = `
    <div class="stat-card"><strong>${saved.length}</strong><span>Saved Products</span></div>
    <div class="stat-card"><strong>${vegan}</strong><span>Vegan Formulas</span></div>
    <div class="stat-card"><strong>${kb}</strong><span>K-Beauty Picks</span></div>
    <div class="stat-card"><strong>$${total}</strong><span>Est. Shelf Total</span></div>
  `;

  const routineWrap = document.getElementById("routineStrip");
  if (saved.length > 0) {
    const ordered = [...saved].sort((a, b) => (getCat(a.category)?.stepOrder || 9) - (getCat(b.category)?.stepOrder || 9));
    routineWrap.style.display = "block";
    routineWrap.innerHTML = `
      <strong style="font-family:var(--font-serif);font-size:1.35rem;">Auto-Organized Routine Order</strong>
      <p style="font-size:0.8rem;color:var(--muted);">Your saved items sorted from Cleanser → Toner/Essence → Serum → Moisturizer → SPF → Makeup &amp; Tech:</p>
      <div class="routine-steps">
        ${ordered.map((p, i) => `
          <div class="routine-step-box">
            <strong>Step ${i + 1} · ${getCat(p.category)?.label}</strong>
            <div>${p.brand} — ${p.name}</div>
          </div>
        `).join("")}
      </div>
    `;
  } else {
    routineWrap.style.display = "none";
  }

  const grid = document.getElementById("shelfGrid");
  if (!saved.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>Your beauty shelf is empty</h3><p>Tap the heart icon on any MERIT, Medik8, or K-beauty pick to start building your routine.</p></div>`;
    return;
  }
  grid.innerHTML = saved.map(buildProductCard).join("");
  wireCards(grid);
}

function renderCompare() {
  const wrap = document.getElementById("compareContainer");
  const items = state.compare.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean);
  if (!items.length) {
    wrap.innerHTML = `<div class="empty-state"><h3>Nothing selected to compare</h3><p>Click “Compare” on up to 3 products in Explore Edit to inspect formulas, vegan status, actives, and prices side by side.</p></div>`;
    return;
  }
  const row = (label, fn) => `<tr><th>${label}</th>${items.map((p) => `<td>${fn(p)}</td>`).join("")}</tr>`;
  wrap.innerHTML = `
    <div class="compare-wrap">
      <table class="compare-table">
        <thead>
          <tr>
            <th>Product</th>
            ${items.map((p) => `
              <td>
                <div style="width:74px;height:78px;margin-bottom:6px;">${renderPackSVG(p)}</div>
                <div style="font-size:0.7rem;text-transform:uppercase;color:var(--gold);font-weight:700;">${p.brand}</div>
                <strong style="font-family:var(--font-serif);font-size:1.15rem;">${p.name}</strong>
              </td>
            `).join("")}
          </tr>
        </thead>
        <tbody>
          ${row("Year & Category", (p) => `<strong>${p.year}</strong> · ${getCat(p.category)?.label}`)}
          ${row("Price", (p) => `<strong>$${p.priceUsd}</strong> (${p.priceTier})`)}
          ${row("Vogue Editions", (p) => p.editions.map((id) => `${getEd(id)?.flag} ${getEd(id)?.name}`).join("<br/>"))}
          ${row("K-Beauty", (p) => p.attributes.kBeauty ? "🇰🇷 Yes" : "No")}
          ${row("Vegan", (p) => p.attributes.vegan ? "🌱 Yes" : "No / Animal-derived")}
          ${row("Cruelty-Free", (p) => p.attributes.crueltyFree ? "🐰 Yes" : "No / Unverified")}
          ${row("Fragrance-Free", (p) => p.attributes.fragranceFree ? "🌿 Yes" : "Contains fragrance")}
          ${row("Refillable", (p) => p.attributes.refillable ? "♻️ Yes" : "—")}
          ${row("Skin Types", (p) => p.skinTypes.join(", "))}
          ${row("Key Actives", (p) => p.keyActives.map((a) => `<strong>${a.name}</strong>`).join(", "))}
        </tbody>
      </table>
    </div>
  `;
}

const EXACT_SPECS = {
  "bader-rich-cream": { size: "50 ml / 1.7 oz", finish: "Rich Velvet Cream" },
  "lamer-creme-de-la-mer": { size: "30 ml / 1 oz", finish: "Ultra-Rich Balm Cream" },
  "chanel-sublimage-creme": { size: "50 g / 1.7 oz", finish: "Luminous Satin Cream" },
  "skinceuticals-ce-ferulic": { size: "30 ml / 1 oz", finish: "Fast-Absorbing Liquid" },
  "caudalie-vinoperfect": { size: "30 ml / 1 oz", finish: "Milky Radiant Serum" },
  "medik8-crystal-retinal": { size: "30 ml / 1 oz", finish: "Silky Cream-Serum" },
  "medik8-liquid-peptides-mp": { size: "30 ml / 1 oz", finish: "Weightless Gel-Serum" },
  "supergoop-unseen-spf": { size: "50 ml / 1.7 oz", finish: "Invisible Velvety Matte" },
  "bioderma-sensibio-h2o": { size: "500 ml / 16.9 oz", finish: "Fresh Micellar Water" },
  "embryolisse-lait-creme": { size: "75 ml / 2.54 oz", finish: "Satin Primer-Cream" },
  "elemis-pro-collagen-balm": { size: "100 g / 3.5 oz", finish: "Melting Oil-Balm" },
  "olaplex-no4-shampoo": { size: "250 ml / 8.5 oz", finish: "Rich Bond-Building Lather" },
  "k18-leave-in-mask": { size: "50 ml / 1.7 oz", finish: "Weightless Leave-In Cream" },
  "kerastase-elixir-ultime": { size: "75 ml / 2.5 oz", finish: "High-Gloss Hair Oil" },
  "dyson-airwrap-id": { size: "Full Multi-Styler Kit", finish: "Smooth Blowout & Curls" },
  "merit-flush-balm": { size: "9 g / 0.31 oz", finish: "Sheer Dewy Cream", heroShade: "Cheeky / Beverly Hills" },
  "merit-minimalist": { size: "6.5 g / 0.23 oz", finish: "Natural Satin Stick", heroShade: "Bisque / Linen" },
  "merit-signature-lip": { size: "3 g / 0.1 oz", finish: "Lightweight Satin", heroShade: "Baby / L'Avenue" },
  "merit-shade-slick": { size: "7 ml / 0.23 oz", finish: "Cushiony Gloss Oil", heroShade: "Marrakech / Taupe" },
  "dior-lip-glow-oil": { size: "6 ml / 0.2 oz", finish: "Mirror-Shine Lip Oil", heroShade: "001 Pink / Rosewood" },
  "rhode-peptide-lip-tint": { size: "10 ml / 0.3 oz", finish: "Glazed Sheer Gloss", heroShade: "Ribbon / Espresso" },
  "summer-fridays-lip-balm": { size: "15 g / 0.5 oz", finish: "Sheer Buttery Shine", heroShade: "Pink Sugar / Brown Sugar" },
  "clinique-almost-lipstick": { size: "1.9 g / 0.06 oz", finish: "Sheer Glossy Balm", heroShade: "Black Honey" },
  "ysl-loveshine-lipstick": { size: "3.2 g / 0.11 oz", finish: "Wet-Shine Oil Stick", heroShade: "44 Nude Lavallière" },
  "rare-soft-pinch-blush": { size: "7.5 ml / 0.25 oz", finish: "Radiant Weightless Liquid", heroShade: "Happy / Hope" },
  "armani-luminous-silk": { size: "30 ml / 1 oz", finish: "Lit-From-Within Satin", heroShade: "3.75 / 5.5" },
  "ct-hollywood-flawless": { size: "30 ml / 1 oz", finish: "Soft-Focus Glass Glow", heroShade: "3 Fair / 4 Medium" },
  "nars-laguna-bronzer": { size: "8 g / 0.28 oz", finish: "Silky Golden-Matte", heroShade: "Laguna 02" },
  "vb-satin-kajal": { size: "1.2 g / 0.04 oz", finish: "Creamy Waterproof Satin", heroShade: "Cocoa / Cinnamon" },
  "westman-eye-want-you": { size: "8.5 ml / 0.28 oz", finish: "Plush Clean Definition", heroShade: "Clean Le Brun / Black" },
  "dior-diorshow-overcurl": { size: "6 g / 0.21 oz", finish: "24H Waterproof Curl", heroShade: "090 Black / 694 Brown" },
  "ct-pillow-talk-mascara": { size: "10 ml / 0.33 oz", finish: "Lifted Push-Up Volume", heroShade: "Dream Pop / Super Black" },
  "tarte-tartelette-tubing": { size: "8 ml / 0.27 oz", finish: "Smudge-Proof Tubing", heroShade: "Brown / Black" },
  "maybelline-sky-high": { size: "7.2 ml / 0.24 oz", finish: "Weightless Lengthening", heroShade: "Very Black / True Brown" },
  "chanel-le-crayon-khol": { size: "1.4 g / 0.05 oz", finish: "Soft Semi-Matte Kohl", heroShade: "69 Clair / 61 Noir" },
  "ud-247-glide-on": { size: "1.2 g / 0.04 oz", finish: "Waterproof Gel-Pencil", heroShade: "Zero / Yeyo / Whiskey" },
  "glossier-no1-pencil": { size: "1.2 g / 0.04 oz", finish: "Demi-Matte Long-Wear", heroShade: "Ink / Pure White" },
  "chantecaille-eye-kajal": { size: "1.1 g / 0.04 oz", finish: "Velvety Brightening Kajal", heroShade: "Nude" },
  "jillian-dempsey-khol": { size: "1.1 g / 0.04 oz", finish: "Clean Waterproof Kohl", heroShade: "Jet Black / FTA White" },
  "chanel-stylo-sourcils-hp": { size: "0.06 g / 0.002 oz", finish: "Waterproof Micro-Stroke", heroShade: "156 Brun Clair" },
  "ct-legendary-brows": { size: "1.15 g / 0.04 oz", finish: "Tinted Feathered Hold", heroShade: "Soft Brown / Dark Brown" },
  "abh-brow-freeze-gel": { size: "7 ml / 0.24 oz", finish: "Clear Glossy Lamination", heroShade: "Clear" },
  "nyx-micro-brow-pencil": { size: "0.09 g / 0.003 oz", finish: "Natural Matte Micro-Tip", heroShade: "Taupe / Ash Brown" },
  "abh-dipbrow-pomade": { size: "4 g / 0.14 oz", finish: "Waterproof Matte Pomade", heroShade: "Medium Brown / Soft Brown" }
};

function getProductSpecs(p) {
  const exact = EXACT_SPECS[p.id] || {};
  let size = exact.size;
  if (!size) {
    const step = (p.routineStep + " " + p.name).toLowerCase();
    if (p.category === "cleansers") size = /balm|powder|microfoliant/i.test(step) ? "75–100 g Full Size" : "150–200 ml Full Size";
    else if (p.category === "toners") size = /pad/i.test(step) ? "60–70 Pads" : "150–200 ml Full Size";
    else if (p.category === "serums") size = "30 ml / 1 oz";
    else if (p.category === "moisturizers") size = "50 ml / 1.7 oz";
    else if (p.category === "spf") size = /stick/i.test(step) ? "18–20 g Stick" : /body/i.test(step) ? "150 ml / 5 oz" : "50 ml / 1.7 oz";
    else if (p.category === "masks") size = /patch|eye|gel/i.test(step) ? "30 Pairs / Pack" : /sheet/i.test(step) ? "Single / 4-Pack" : "50–75 ml Jar";
    else if (p.category === "lip-eye") size = /mascara/i.test(step) ? "8–10 ml Full Size" : /liner|kajal|pencil/i.test(step) ? "1.1–1.4 g Pencil" : /brow/i.test(step) ? "Full Size" : /eye/i.test(step) ? "15 ml / 0.5 oz" : "Full Size";
    else if (p.category === "makeup") size = /foundation|tint|drop|filter/i.test(step) ? "30 ml / 1 oz" : /spray|mist/i.test(step) ? "100 ml / 3.4 oz" : "Full Size";
    else if (p.category === "hair-tools") size = /led|device|styler|mask.*led|bear|booster/i.test(step) ? "Full Device Kit" : /shampoo|conditioner/i.test(step) ? "250 ml / 8.5 oz" : /mask|masque/i.test(step) ? "150–200 ml Jar" : /oil|serum|tonic/i.test(step) ? "50–100 ml Full Size" : "Full Size";
    else size = "Full Size";
  }

  let finish = exact.finish;
  if (!finish) {
    const t = `${p.texture} ${p.routineStep}`.toLowerCase();
    if (/waterproof/i.test(t)) finish = "Waterproof Long-Wear";
    else if (/tubing/i.test(t)) finish = "Smudge-Proof Tubing";
    else if (/matte|blur/i.test(t)) finish = "Soft-Matte";
    else if (/dewy|glass|gloss|radiant|luminous|glow/i.test(t)) finish = "Dewy & Radiant";
    else if (/satin|velvet/i.test(t)) finish = "Natural Satin";
    else if (/gel/i.test(t)) finish = "Lightweight Gel";
    else if (/oil|balm/i.test(t)) finish = "Nourishing Oil-Balm";
    else if (/cream|rich/i.test(t)) finish = "Cushiony Cream";
    else finish = p.texture.split(",")[0].slice(0, 26);
  }

  return { size, finish, heroShade: exact.heroShade || null };
}

function getVerdict(p) {
  const t = concernText(p).toLowerCase();
  const skins = p.skinTypes.includes("All") ? "most skin types" : p.skinTypes.slice(0, 3).join(", ").toLowerCase() + " skin";
  let bestFor = "";
  if (p.category === "hair-tools") {
    bestFor = /device|led|airwrap|bear|booster/i.test(t)
      ? `At-home salon results if you want clinically backed tech without booking appointments.`
      : `Upgrading hair shine, softness, and manageability with a Vogue-tested ${p.routineStep.replace(/^Hair — /i, "").toLowerCase()}.`;
  } else if (/mascara|liner|brow|lipstick|blush|foundation|bronzer|concealer|powder/i.test(t)) {
    bestFor = `Effortless editorial polish on ${skins}—especially if you want ${p.texture.toLowerCase()}.`;
  } else {
    const act = p.keyActives[0]?.name || "targeted actives";
    bestFor = `Targeting ${skins} with ${act} in a ${p.texture.toLowerCase()}.`;
  }

  let skipIf = "";
  if (/waterproof/i.test(t)) {
    skipIf = "You hate using a bi-phase or oil cleanser at night—this waterproof formula won't budge with plain water.";
  } else if (/retinol|retinal/i.test(t)) {
    skipIf = "You're pregnant, nursing, or skip daily SPF—start 2 nights/week if you're new to vitamin A.";
  } else if (p.priceUsd >= 120) {
    skipIf = `You're shopping on a strict budget—at $${p.priceUsd}, this is a luxury splurge with strong mid-range alternatives in the catalog.`;
  } else if (!p.attributes.fragranceFree) {
    skipIf = "You have fragrance-reactive skin or prefer 100% scent-free clinical formulas.";
  } else if (/rich|balm|oil|ultra-rich|heavy/i.test(t) && !/cleans/i.test(p.category)) {
    skipIf = "You have very oily skin and prefer an oil-free, featherlight matte gel.";
  } else if (/matte|clay|salicylic|bha|exfoliat/i.test(t)) {
    skipIf = "Your skin barrier is currently dry, flaky, or over-exfoliated.";
  } else if (!p.attributes.vegan) {
    skipIf = "You shop strictly 100% vegan formulas (contains beeswax, lanolin, or non-vegan derivatives).";
  } else {
    skipIf = "You already have a staple in this exact routine step and want to keep a minimal 3-step shelf.";
  }

  return { bestFor, skipIf };
}

function getPairings(p) {
  const stepText = `${p.routineStep} ${p.name}`.toLowerCase();
  let targetCats = [];
  if (p.category === "cleansers") targetCats = ["toners", "serums", "moisturizers"];
  else if (p.category === "toners") targetCats = ["serums", "moisturizers", "spf"];
  else if (p.category === "serums") targetCats = ["moisturizers", "spf", "lip-eye"];
  else if (p.category === "moisturizers") targetCats = ["spf", "serums", "cleansers"];
  else if (p.category === "spf") targetCats = ["serums", "makeup", "cleansers"];
  else if (p.category === "masks") targetCats = ["toners", "serums", "moisturizers"];
  else if (p.category === "makeup") targetCats = ["lip-eye", "spf", "cleansers"];
  else if (p.category === "lip-eye") {
    targetCats = /mascara|liner|brow/i.test(stepText) ? ["makeup", "cleansers", "lip-eye"] : ["serums", "moisturizers", "makeup"];
  } else if (p.category === "hair-tools") {
    targetCats = ["hair-tools", "hair-tools", "hair-tools"];
  }

  const picks = [];
  const used = new Set([p.id]);
  for (let i = 0; i < targetCats.length; i++) {
    const cat = targetCats[i];
    const pool = PRODUCTS.filter((cand) => {
      if (used.has(cand.id) || cand.category !== cat) return false;
      if (p.category === "hair-tools" && cand.routineStep === p.routineStep) return false;
      if (p.category === "lip-eye" && cat === "lip-eye" && cand.routineStep === p.routineStep) return false;
      return true;
    });
    if (!pool.length) continue;
    pool.sort((a, b) => {
      const score = (x) =>
        (x.attributes.kBeauty === p.attributes.kBeauty ? 2 : 0) +
        (x.attributes.vegan === p.attributes.vegan ? 1 : 0) +
        (x.year === 2026 ? 2 : 0) +
        (x.priceTier === p.priceTier ? 1 : 0);
      return score(b) - score(a);
    });
    const pick = pool[(p.id.length + i * 3) % Math.min(pool.length, 6)];
    if (pick) {
      used.add(pick.id);
      picks.push(pick);
    }
  }
  return picks;
}

function openModal(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) return;
  const saved = state.shelf.has(p.id);
  const modal = document.getElementById("productModal");
  const specs = getProductSpecs(p);
  const verdict = getVerdict(p);
  const pairings = getPairings(p);

  document.getElementById("modalTop").innerHTML = `
    <button class="modal-close" id="closeModalBtn">×</button>
    <div class="pack-stage" style="height:240px;border-radius:16px;background:${p.pack.bg};cursor:default;">
      <img class="pack-bg-photo" src="${PHOTOS[p.photo]}" alt="" />
      <div class="pack-tint" style="background:linear-gradient(155deg, ${p.pack.bg}ee 0%, ${p.pack.bg}aa 60%, #ffffffcc 100%);"></div>
      <div class="pack-pedestal"></div>
      <div class="pack-svg-wrap">${renderPackSVG(p)}</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:9px;padding-right:26px;">
      <div style="font-size:0.72rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--coral);font-weight:700;">${p.awardLabel} · ${p.year}</div>
      <div style="font-size:0.82rem;color:var(--muted);text-transform:uppercase;letter-spacing:0.08em;font-weight:600;">${p.brand} · ${p.origin}</div>
      <h2 style="font-family:var(--font-serif);font-size:1.85rem;line-height:1.12;">${p.name}</h2>
      <p style="font-size:0.88rem;color:var(--muted);">${p.vogueNote}</p>
      <div class="modal-spec-row">
        <span class="spec-pill"><span class="spec-k">Size</span> ${specs.size}</span>
        <span class="spec-pill"><span class="spec-k">Finish</span> ${specs.finish}</span>
        ${specs.heroShade ? `<span class="spec-pill"><span class="shade-dot" style="background:${p.pack.swatch};"></span><span class="spec-k">Hero Shade</span> ${specs.heroShade}</span>` : ""}
      </div>
      <div style="margin-top:auto;padding-top:6px;display:flex;flex-direction:column;gap:2px;">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <span style="font-size:1.25rem;font-weight:700;">$${p.priceUsd}</span>
          <span style="font-size:0.82rem;color:var(--muted);">· ${p.routineStep}</span>
        </div>
        <div style="font-size:0.72rem;color:var(--muted);">US retail guide (Sephora / Ulta / Nordstrom / brand-official full size); prices vary by size &amp; retailer.</div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <button class="btn-dark" id="modalSaveBtn">${saved ? "♥ Saved to Shelf" : "♡ Save to My Shelf"}</button>
        <button class="btn-outline" id="modalCompareBtn">${state.compare.includes(p.id) ? "Comparing ✓" : "+ Compare"}</button>
      </div>
      <div class="shop-links-wrap">
        <div class="shop-links-label">Shop &amp; Check Live Price</div>
        <div class="shop-links-row">
          <a class="shop-link-btn" href="https://www.sephora.com/search?keyword=${encodeURIComponent(p.brand + " " + p.name)}" target="_blank" rel="noopener noreferrer">Sephora ↗</a>
          <a class="shop-link-btn" href="https://www.nordstrom.com/sr?keyword=${encodeURIComponent(p.brand + " " + p.name)}" target="_blank" rel="noopener noreferrer">Nordstrom ↗</a>
          <a class="shop-link-btn" href="https://www.ulta.com/search?search=${encodeURIComponent(p.brand + " " + p.name)}" target="_blank" rel="noopener noreferrer">Ulta ↗</a>
          <a class="shop-link-btn" href="https://www.google.com/search?tbm=shop&q=${encodeURIComponent(p.brand + " " + p.name)}" target="_blank" rel="noopener noreferrer">Google Shopping ↗</a>
        </div>
      </div>
    </div>
  `;

  const activeAttrs = ATTRIBUTE_FILTERS.filter((a) => p.attributes[a.id]);
  document.getElementById("modalBody").innerHTML = `
    <div class="verdict-grid">
      <div class="verdict-box best">
        <div class="verdict-title">✓ Best For</div>
        <div>${verdict.bestFor}</div>
      </div>
      <div class="verdict-box skip">
        <div class="verdict-title">✕ Skip If</div>
        <div>${verdict.skipIf}</div>
      </div>
    </div>
    ${activeAttrs.length ? `
    <div>
      <div style="font-size:0.72rem;text-transform:uppercase;letter-spacing:0.12em;color:var(--muted);font-weight:700;margin-bottom:8px;">Formula &amp; Ethics Highlights</div>
      <div class="attr-grid">
        ${activeAttrs.map((a) => `
          <div class="attr-status yes">
            <span>${a.emoji} ${a.label}</span>
            <span>✓</span>
          </div>
        `).join("")}
      </div>
    </div>` : ""}
    <div>
      <div style="font-size:0.72rem;text-transform:uppercase;letter-spacing:0.12em;color:var(--muted);font-weight:700;margin-bottom:8px;">Key Active Ingredients</div>
      <div style="display:grid;gap:8px;">
        ${p.keyActives.map((a) => `<div class="active-row"><strong>${a.name}:</strong> ${a.benefit}</div>`).join("")}
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;">
      <div class="active-row"><strong>Skin Types:</strong><br/>${p.skinTypes.join(", ")}</div>
      <div class="active-row"><strong>Texture:</strong><br/>${p.texture}</div>
      <div class="active-row"><strong>Featured In:</strong><div class="featured-ed-list">${p.editions.map((eid) => `<span class="featured-ed-pill">${getEd(eid)?.flag} ${getEd(eid)?.name}</span>`).join("")}</div></div>
    </div>
    <div class="editor-tip"><strong>Editor Application Tip:</strong> ${p.editorTip}</div>
    ${pairings.length ? `
      <div>
        <div style="font-size:0.72rem;text-transform:uppercase;letter-spacing:0.12em;color:var(--muted);font-weight:700;margin-bottom:8px;">Pairs Well With (Complete Your Vogue Routine)</div>
        <div class="pairs-grid">
          ${pairings.map((pr) => `
            <button type="button" class="pair-card" data-open-pair="${pr.id}">
              <span class="pair-step">${getCat(pr.category)?.label || pr.category}</span>
              <span class="pair-brand">${pr.brand}</span>
              <span class="pair-name">${pr.name}</span>
              <span class="pair-meta">$${pr.priceUsd} <span>View →</span></span>
            </button>
          `).join("")}
        </div>
      </div>
    ` : ""}
  `;

  modal.classList.add("open");
  document.getElementById("closeModalBtn").onclick = () => modal.classList.remove("open");
  document.getElementById("modalSaveBtn").onclick = () => {
    state.shelf.has(p.id) ? state.shelf.delete(p.id) : state.shelf.add(p.id);
    persist(); openModal(p.id);
    if (state.view === "explore") renderProducts();
    if (state.view === "shelf") renderShelf();
  };
  document.getElementById("modalCompareBtn").onclick = () => {
    if (state.compare.includes(p.id)) state.compare = state.compare.filter((x) => x !== p.id);
    else { if (state.compare.length >= 3) state.compare.shift(); state.compare.push(p.id); }
    persist(); openModal(p.id);
    if (state.view === "explore") renderProducts();
  };
  document.querySelectorAll("[data-open-pair]").forEach((btn) => {
    btn.onclick = () => openModal(btn.dataset.openPair);
  });
}

function resetAllFilters(shouldRender = true) {
  state.category = "all";
  state.catSub = "all";
  state.priceTier = "all";
  state.edition = "all";
  state.regionQuick = "all";
  state.brand = "all";
  state.mood = null;
  state.year = "all";
  state.skinType = "All";
  state.concern = "all";
  state.sort = "newest";
  state.search = "";
  state.attributes.clear();
  syncControls();
  renderStickyCatBar();
  renderMoods();
  renderVisualCategories();
  renderCatSubStrip();
  renderPriceTierRow();
  renderRegionStrip();
  renderBrandStrip();
  renderDiscoveryTabs();
  if (shouldRender) renderProducts();
}

function updateFiltersBadge() {
  const badge = document.getElementById("filtersCountBadge");
  if (!badge) return;
  let count = 0;
  if (state.edition !== "all") count++;
  if (state.year !== "all") count++;
  if (state.skinType !== "All") count++;
  if (state.priceTier !== "all") count++;
  count += state.attributes.size;
  badge.textContent = String(count);
  badge.hidden = count === 0;
}

function syncControls() {
  document.getElementById("editionSelect").value = state.edition;
  document.getElementById("yearSelect").value = state.year;
  document.getElementById("skinSelect").value = state.skinType;
  const cs = document.getElementById("concernSelect");
  if (cs) cs.value = state.concern;
  document.getElementById("sortSelect").value = state.sort;
  document.getElementById("searchInput").value = state.search;
  document.querySelectorAll(".attr-chip").forEach((c) => c.classList.toggle("active", state.attributes.has(c.dataset.attr)));
  updateFiltersBadge();
}

function init() {
  updateCounts();

  document.getElementById("editionSelect").innerHTML = `<option value="all">All 16 Vogue Editions</option>` +
    VOGUE_EDITIONS.map((e) => `<option value="${e.id}">${e.flag} ${e.name}</option>`).join("");
  document.getElementById("skinSelect").innerHTML = SKIN_TYPES.map((s) => `<option value="${s}">${s === "All" ? "All Skin Types" : s}</option>`).join("");
  const concernSel = document.getElementById("concernSelect");
  if (concernSel) {
    concernSel.innerHTML = CONCERN_FILTERS.map((c) => {
      const n = c.id === "all" ? PRODUCTS.length : PRODUCTS.filter(c.fn).length;
      return `<option value="${c.id}">${c.label}${c.id === "all" ? "" : ` (${n})`}</option>`;
    }).join("");
    concernSel.onchange = (e) => { state.concern = e.target.value; renderProducts(); };
  }

  const filtersToggleBtn = document.getElementById("filtersToggleBtn");
  const toolbarDrawer = document.getElementById("toolbarDrawer");
  if (filtersToggleBtn && toolbarDrawer) {
    filtersToggleBtn.onclick = () => {
      const open = toolbarDrawer.hidden;
      toolbarDrawer.hidden = !open;
      filtersToggleBtn.setAttribute("aria-expanded", String(open));
    };
  }

  const attrRow = document.getElementById("attrRow");
  const resetBtn = document.getElementById("resetFiltersBtn");
  ATTRIBUTE_FILTERS.forEach((a) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "attr-chip";
    b.dataset.attr = a.id;
    b.textContent = `${a.emoji} ${a.label}`;
    b.onclick = () => {
      state.attributes.has(a.id) ? state.attributes.delete(a.id) : state.attributes.add(a.id);
      b.classList.toggle("active", state.attributes.has(a.id));
      renderProducts();
    };
    attrRow.insertBefore(b, resetBtn);
  });

  renderStickyCatBar();
  renderMoods();
  renderVisualCategories();
  renderPriceTierRow();
  renderRegionStrip();
  renderBrandStrip();
  renderDiscoveryTabs();
  renderProducts();

  document.querySelectorAll(".discovery-tab").forEach((tab) => {
    tab.onclick = () => {
      state.discoveryTab = tab.dataset.dtab;
      renderDiscoveryTabs();
    };
  });

  document.querySelectorAll(".nav-btn").forEach((b) => b.onclick = () => { switchView(b.dataset.view); renderStickyCatBar(); });
  document.getElementById("brandHome").onclick = () => { switchView("explore"); renderStickyCatBar(); };

  document.querySelectorAll(".layout-btn").forEach((b) => {
    b.onclick = () => {
      state.layout = b.dataset.layout;
      document.querySelectorAll(".layout-btn").forEach((x) => x.classList.toggle("active", x.dataset.layout === state.layout));
      if (state.layout === "grouped" && state.category !== "all") {
        state.category = "all";
        state.catSub = "all";
        renderStickyCatBar();
        renderVisualCategories();
        renderCatSubStrip();
      }
      renderProducts();
    };
  });

  // Fun Surprise Me button
  document.getElementById("surpriseBtn").onclick = () => {
    const pick = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
    openModal(pick.id);
  };

  // Hero CTAs & Collage quick jumps
  document.getElementById("ctaBrowse").onclick = () => document.getElementById("catalogAnchor").scrollIntoView({ behavior: "smooth" });
  const cta2026 = document.getElementById("cta2026");
  if (cta2026) cta2026.onclick = () => { resetAllFilters(false); state.year = "2026"; syncControls(); renderProducts(); document.getElementById("catalogAnchor").scrollIntoView({ behavior: "smooth" }); };
  const ctaHair = document.getElementById("ctaHair");
  if (ctaHair) ctaHair.onclick = () => { resetAllFilters(false); state.category = "hair-tools"; renderStickyCatBar(); renderVisualCategories(); renderCatSubStrip(); renderProducts(); document.getElementById("catalogAnchor").scrollIntoView({ behavior: "smooth" }); };
  const ctaMedik8 = document.getElementById("ctaMedik8");
  if (ctaMedik8) ctaMedik8.onclick = () => { resetAllFilters(false); state.mood = "british-clinical"; state.discoveryTab = "mood"; renderMoods(); renderDiscoveryTabs(); renderProducts(); document.getElementById("catalogAnchor").scrollIntoView({ behavior: "smooth" }); };
  const ctaMerit = document.getElementById("ctaMerit");
  if (ctaMerit) ctaMerit.onclick = () => { resetAllFilters(false); state.brand = "MERIT"; state.discoveryTab = "brands"; renderBrandStrip(); renderDiscoveryTabs(); renderProducts(); document.getElementById("catalogAnchor").scrollIntoView({ behavior: "smooth" }); };
  const ctaKbeauty = document.getElementById("ctaKbeauty");
  if (ctaKbeauty) ctaKbeauty.onclick = () => { resetAllFilters(false); state.attributes.add("kBeauty"); syncControls(); renderProducts(); document.getElementById("catalogAnchor").scrollIntoView({ behavior: "smooth" }); };
  document.querySelectorAll("[data-quick-mood]").forEach((tile) => {
    tile.onclick = () => {
      resetAllFilters(false);
      state.mood = tile.dataset.quickMood;
      state.discoveryTab = "mood";
      renderMoods();
      renderDiscoveryTabs();
      renderProducts();
      document.getElementById("catalogAnchor").scrollIntoView({ behavior: "smooth" });
    };
  });

  document.getElementById("searchInput").oninput = (e) => { state.search = e.target.value; renderProducts(); };
  document.getElementById("editionSelect").onchange = (e) => { state.edition = e.target.value; renderProducts(); };
  document.getElementById("yearSelect").onchange = (e) => { state.year = e.target.value; renderProducts(); };
  document.getElementById("skinSelect").onchange = (e) => { state.skinType = e.target.value; renderProducts(); };
  document.getElementById("sortSelect").onchange = (e) => { state.sort = e.target.value; renderProducts(); };
  document.getElementById("resetFiltersBtn").onclick = () => resetAllFilters(true);
  document.getElementById("regionSelect").onchange = (e) => { state.region = e.target.value; renderEditions(); };
  document.getElementById("clearShelfBtn").onclick = () => { state.shelf.clear(); persist(); renderShelf(); };
  document.getElementById("clearCompareBtn").onclick = () => { state.compare = []; persist(); renderCompare(); };

  document.getElementById("productModal").onclick = (e) => { if (e.target.id === "productModal") e.target.classList.remove("open"); };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.getElementById("productModal").classList.remove("open"); });
}

init();
