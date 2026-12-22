import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Urooj Interiors, Toli Chowki, Hyderabad)
   Founder & CEO: Sheikh Azeem Uddin | Established: 13 July 2018
   Verified Address: Urooj interiors, aimim Office, MCH Colony,
                     Nizam Colony, Toli Chowki, Hyderabad, Telangana 500008
   Verified Phone / WhatsApp: +91 75690 45011 | Rating: 4.8★ (21+ Reviews)
   Business Model: B2B, B2C, Wholesale & Retail | 3000+ Customers Served
   Coverage: Hyderabad, Telangana & PAN India Delivery
   Machinery: Epson SureColor S40670 / S80600 Eco-Solvent Large Format Printer
   100% Verified Products & Services (from Profile + Official Brochure):
   1. Wallpapers & Wall Decor:
      - 3D, Customized, PVC, Non-Woven, Designer & Texture Wallpaper
      - VOC-free, non-toxic, kid- & pet-safe inks, 250 GSM stock, 5-year print warranty
      - Wall Graphics, Canvas Prints & Wardrobe Stickers
   2. Glass Films:
      - Frosted Film, 3M Clear Film, Digital Printed Film, One Way Vision,
        Clear Reverse Print & Sun Control Film
   3. Signage & LED Boards:
      - ACP Work, Open LED Boards, Close LED Boards, SS Letters,
        Acrylic 3D Letters, Indoor/Outdoor Signages & CNC Cutting
   4. Digital & Large Format Printing:
      - Eco-Solvent Printing, Vinyl Stickers, Vinyl Cutouts, Flex Banners,
        Posters, Custom Labels & Roll Up Standees
   5. Interior Solutions & Flooring:
      - Window Blinds & Manual Chain Blinds
      - Wooden Flooring, Vinyl Flooring & Office Carpet Tiles
      - Artificial Grass & Vertical Green Walls
   6. Commercial & Vehicle Branding:
      - Office/Corporate, Mall, School, Shop/Showroom (Inside & Outside),
        Exhibition/Event & Vehicle Branding
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Sheikh Azeem Uddin';
const SHOP_WORD = 'digital printing, manufacturing, signage and interior branding company';
const PRODUCT_WORD = 'customized 3D wallpapers, frosted/sun control glass films, LED boards & acrylic signage, eco-solvent vinyl printing, window blinds, wooden/vinyl flooring, carpet tiles, artificial grass, green walls, office/mall/school branding or vehicle branding';

// Complete Service & Product Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'wallpaper|3d wallpaper|pvc|non-woven|texture|wall graphics|canvas|wardrobe', w: 10, variants: [['Customized 3D & Texture Wallpaper', 5], ['PVC & Non-Woven Designer Wallpaper', 5], ['Wall Graphics, Canvas & Wardrobe Stickers', 3]] },
  { n: 'glass film|frosted|3m clear|one way vision|sun control|reverse print',       w: 10, variants: [['Frosted & Digital Printed Glass Film', 5], ['One Way Vision & Sun Control Film', 4]] },
  { n: 'led board|acp|acrylic|ss letters|3d letters|signage|cnc cutting',            w: 10, variants: [['LED Boards & Acrylic 3D Letters', 5], ['ACP Work, SS Letters & CNC Signage', 4]] },
  { n: 'eco-solvent|epson|vinyl|sticker|cutout|flex|banner|standee|poster',          w: 9,  variants: [['Eco-Solvent Vinyl & Sticker Printing', 5], ['Flex Banners, Cutouts & Roll-Up Standees', 4]] },
  { n: 'window blinds|chain blinds|wooden flooring|vinyl flooring|carpet tiles',     w: 9,  variants: [['Custom Window Blinds', 4], ['Wooden/Vinyl Flooring & Office Carpet Tiles', 5]] },
  { n: 'artificial grass|green wall|branding|office|mall|school|vehicle branding',   w: 9,  variants: [['Artificial Grass & Green Walls', 4], ['Office, Mall, School & Shop Branding', 5], ['Commercial Vehicle Branding', 4]] },
];

// Dedicated Local SEO Keywords covering Toli Chowki, Nizam Colony, MCH Colony, Hyderabad & Telangana
const SEO_KEYWORDS = [
  'best customized wallpaper in Tolichowki Hyderabad',
  'Urooj Interiors Tolichowki Hyderabad',
  '3D wallpaper and wall graphics in Hyderabad Telangana',
  'frosted glass film and sun control film in Hyderabad',
  'LED sign boards and acrylic letters in Tolichowki Hyderabad',
  'eco solvent digital printing in Hyderabad 500008',
  'office and corporate branding in Hyderabad Telangana',
  'window blinds and wooden flooring in Tolichowki Hyderabad',
  'office carpet tiles and vinyl flooring in Hyderabad',
  'artificial grass and green walls in Hyderabad',
  'vehicle branding and vinyl stickers in Hyderabad',
  'ACP work and SS letters signage in Hyderabad',
  'one way vision and glass film printing in Tolichowki',
  'school and mall branding company in Hyderabad',
  'wholesale and retail interior branding in Telangana',
  'custom digital printing services in Nizam Colony Tolichowki',
  'VOC free kid safe custom wallpaper in Hyderabad',
  'top rated signage and wallpaper company in Hyderabad',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 100% verified from profile + brochure
const TOPICS = {
  location: {
    id: 'location',
    text: 'the accessible Hyderabad location: MCH Colony, Nizam Colony in Toli Chowki, Hyderabad, Telangana 500008 — serving both local projects and PAN India orders',
    must: /hyderabad|tolichowki|toli chowki|nizam colony|mch colony|telangana|500008|location|office|studio/i,
  },
  custom_wallpapers: {
    id: 'custom_wallpapers',
    text: 'customized 3D, PVC, non-woven, designer & texture wallpapers, wall graphics, canvas prints and wardrobe stickers printed in crisp detail with VOC-free, kid- & pet-safe inks',
    must: /wallpaper|wallpapers|3d|pvc|non-woven|texture|wall graphics|canvas|wardrobe|voc-free|gsm|print/i,
  },
  glass_films: {
    id: 'glass_films',
    text: 'neat glass film solutions: frosted film, 3M clear film, digital printed glass film, one way vision, clear reverse print and sun control film for homes and offices',
    must: /glass film|frosted|3m|one way vision|sun control|reverse print|privacy|glass/i,
  },
  signage_led: {
    id: 'signage_led',
    text: 'durable signage and LED boards: ACP work, open/close LED boards, SS letters, acrylic 3D letters, indoor/outdoor signages and neat CNC cutting',
    must: /led|acp|acrylic|ss letters|3d letters|signage|signages|cnc|board|boards/i,
  },
  digital_printing: {
    id: 'digital_printing',
    text: 'high-resolution Epson SureColor eco-solvent digital printing: vinyl stickers, vinyl cutouts, flex banners, posters, custom labels and roll-up standees',
    must: /eco-solvent|epson|vinyl|sticker|stickers|cutout|flex|banner|poster|standee|printing/i,
  },
  window_blinds: {
    id: 'window_blinds',
    text: 'stylish window blinds and manual chain blinds: custom-printed and plain blinds that fit neatly and enhance room or office interiors',
    must: /blind|blinds|window blinds|chain blinds|curtain|window|fit/i,
  },
  flooring_carpets: {
    id: 'flooring_carpets',
    text: 'interior flooring solutions: wooden flooring, vinyl flooring and office carpet tiles installed cleanly with a refined finish',
    must: /flooring|wooden flooring|vinyl flooring|carpet|carpet tiles|floor|tiles/i,
  },
  grass_green_walls: {
    id: 'grass_green_walls',
    text: 'fresh artificial grass and vertical green walls: lush, low-maintenance greenery setups for balconies, offices and commercial spaces',
    must: /artificial grass|grass|green wall|green walls|vertical|balcony|greenery/i,
  },
  commercial_branding: {
    id: 'commercial_branding',
    text: 'complete inside & outside commercial branding: office, corporate, mall, school, showroom, shop and exhibition/event branding handled end-to-end',
    must: /branding|office|corporate|mall|school|showroom|shop|exhibition|event|commercial/i,
  },
  vehicle_branding: {
    id: 'vehicle_branding',
    text: 'eye-catching vehicle branding: crisp, weather-resistant vinyl wraps and graphics for commercial vans and delivery vehicles',
    must: /vehicle|van|fleet|car|truck|wrap|branding|outdoor/i,
  },
  epson_quality_warranty: {
    id: 'epson_quality_warranty',
    text: 'sharp Epson SureColor print accuracy, rich colours, VOC-free non-toxic inks, heavy 250 GSM wallpaper stock and dependable 5-year print warranty',
    must: /epson|quality|colour|color|sharp|detail|voc-free|non-toxic|warranty|durable|finish/i,
  },
  fast_install_delivery: {
    id: 'fast_install_delivery',
    text: 'fast turnaround, neat installation and PAN India delivery: quick design follow-up, clean next-day installation around Hyderabad and reliable wholesale/retail dispatch',
    must: /install|installation|delivery|fast|quick|timely|on time|team|wholesale|retail|india|follow-up/i,
  },
  founder_trust: {
    id: 'founder_trust',
    text: 'trusted company since 2018 led by Sheikh Azeem Uddin: 3000+ happy B2B and B2C customers, clear guidance and dependable repeat service',
    must: /azeem|founder|2018|trust|trusted|recommend|again|regular|professional|polite|guidance/i,
  },
};

// Frontend urooj-interiors-hyderabad/app/page.js ke exact 13 synced short chip labels
const CHIPS = {
  'All': {
    id: 'chip_all',
    text: 'overall customized wallpaper, glass films, LED signage, eco-solvent digital printing, blinds, flooring, green walls and interior branding experience at Urooj Interiors Hyderabad',
    must: /wallpaper|glass film|frosted|led|acrylic|signage|vinyl|printing|blinds|flooring|carpet|grass|branding|hyderabad|tolichowki/i,
  },
  'Custom 3D Wallpapers': {
    id: 'chip_wallpapers',
    text: '3D, customized, PVC, non-woven, designer & texture wallpapers, wall graphics, canvas prints and wardrobe stickers with VOC-free, kid- & pet-safe inks',
    must: /wallpaper|wallpapers|3d|pvc|non-woven|texture|wall graphics|canvas|wardrobe|voc-free|gsm/i,
    forbid: /led board|acp|ss letters|wooden flooring|carpet tiles|vehicle branding|artificial grass|blinds/i,
    strictRule: 'Focus strictly on Customized 3D, PVC, Non-Woven, Designer & Texture Wallpapers, Wall Graphics, Canvas Prints and Wardrobe Stickers. Do NOT mention LED boards, ACP, flooring, carpet tiles, blinds, grass, or vehicle branding.',
    personas: [
      'a homeowner or interior designer in Hyderabad who got customized 3D and texture wallpaper printed and installed by Urooj Interiors, impressed by the sharp Epson detail and VOC-free safety',
    ],
    buyerLines: [
      'You ordered customized 3D and texture wallpaper for a residential / office space here.',
      'You got PVC / non-woven designer wallpaper and wardrobe stickers printed at Urooj Interiors.',
    ],
    openers: [
      'start with getting customized 3D or texture wallpaper from Urooj Interiors in Tolichowki Hyderabad',
      'start with how sharp the colours and seamless the wallpaper panel alignment looked',
    ],
    middleFlows: [
      'highlight the crisp Epson print quality, thick 250 GSM VOC-free kid-safe material and neat bubble-free wall installation',
    ],
    seoKeywords: [
      'best customized wallpaper in Tolichowki Hyderabad',
      '3D wallpaper and wall graphics in Hyderabad Telangana',
      'VOC free kid safe custom wallpaper in Hyderabad',
      'Urooj Interiors Tolichowki Hyderabad',
    ],
  },
  'Glass & Frosted Films': {
    id: 'chip_glass_films',
    text: 'frosted film, 3M clear film, digital printed glass film, one way vision, clear reverse print and sun control film',
    must: /glass film|frosted|3m|one way vision|sun control|reverse print|glass|privacy/i,
    forbid: /led board|acp|wooden flooring|carpet tiles|vehicle branding|artificial grass|blinds/i,
    strictRule: 'Focus strictly on Glass Films (Frosted Film, 3M Clear Film, Digital Printed Film, One Way Vision, Clear Reverse Print, Sun Control Film). Do NOT mention LED boards, flooring, carpet tiles, blinds, grass, or vehicle branding.',
    personas: [
      'an office manager or architect in Hyderabad who got frosted glass film, digital printed film or sun control film installed by Urooj Interiors',
    ],
    buyerLines: [
      'You got frosted and digital printed glass films installed for office partitions here.',
      'You ordered one way vision and sun control glass film from Urooj Interiors.',
    ],
    openers: [
      'start with getting frosted, one way vision or sun control glass films from Urooj Interiors',
      'start with how neatly the glass film was applied with zero bubbles and clean edges',
    ],
    middleFlows: [
      'mention the crisp digital print clarity on glass, effective heat/privacy control and tidy installation finish',
    ],
    seoKeywords: [
      'frosted glass film and sun control film in Hyderabad',
      'one way vision and glass film printing in Tolichowki',
      'Urooj Interiors Tolichowki Hyderabad',
    ],
  },
  'LED Boards & Signage': {
    id: 'chip_signage',
    text: 'ACP work, open & close LED boards, SS letters, acrylic 3D letters, indoor/outdoor signages and CNC cutting',
    must: /led|acp|acrylic|ss letters|3d letters|signage|signages|cnc|board|boards/i,
    forbid: /wallpaper|wooden flooring|carpet tiles|artificial grass|blinds|frosted film/i,
    strictRule: 'Focus strictly on Signage & LED Boards (ACP Work, Open/Close LED Boards, SS Letters, Acrylic 3D Letters, Indoor/Outdoor Signages, CNC Cutting). Do NOT mention wallpapers, flooring, carpet tiles, blinds, grass, or glass films.',
    personas: [
      'a shop or restaurant owner in Hyderabad who got an LED board, ACP work and acrylic 3D letters crafted by Urooj Interiors, thrilled with the bright night visibility',
    ],
    buyerLines: [
      'You ordered an LED sign board and acrylic 3D letters for your showroom / shop here.',
      'You got ACP work, SS letters and indoor/outdoor CNC signages made at Urooj Interiors.',
    ],
    openers: [
      'start with getting an LED board, ACP work or acrylic 3D letters made at Urooj Interiors',
      'start with how sharp and bright the signage looked once mounted on the storefront',
    ],
    middleFlows: [
      'highlight the clean CNC cutting precision, sturdy ACP/SS finishing and neat wiring on the open/close LED signage',
    ],
    seoKeywords: [
      'LED sign boards and acrylic letters in Tolichowki Hyderabad',
      'ACP work and SS letters signage in Hyderabad',
      'top rated signage and wallpaper company in Hyderabad',
    ],
  },
  'Digital & Vinyl Printing': {
    id: 'chip_digital_printing',
    text: 'Epson eco-solvent digital printing, vinyl stickers, vinyl cutouts, flex banners, posters, custom labels and roll-up standees',
    must: /eco-solvent|epson|vinyl|sticker|stickers|cutout|flex|banner|poster|standee|label|printing/i,
    forbid: /wooden flooring|carpet tiles|artificial grass|blinds|led board/i,
    strictRule: 'Focus strictly on Eco-Solvent Digital Printing, Vinyl Stickers, Vinyl Cutouts, Flex Banners, Posters, Custom Labels and Roll-Up Standees. Do NOT mention flooring, carpet tiles, blinds, grass, or LED boards.',
    personas: [
      'an event planner or agency buyer in Hyderabad ordering eco-solvent vinyl stickers, cutouts, flex banners and roll-up standees from Urooj Interiors',
    ],
    buyerLines: [
      'You ordered eco-solvent vinyl stickers, cutouts and roll-up standees here.',
      'You got large-format flex banners and posters printed on their Epson printer.',
    ],
    openers: [
      'start with ordering eco-solvent vinyl printing, flex banners or standees at Urooj Interiors',
      'start with how vibrant and sharp the Epson large-format prints came out',
    ],
    middleFlows: [
      'highlight the rich colour accuracy on their Epson SureColor eco-solvent printer, clean vinyl cutouts and fast delivery',
    ],
    seoKeywords: [
      'eco solvent digital printing in Hyderabad 500008',
      'custom digital printing services in Nizam Colony Tolichowki',
      'Urooj Interiors Tolichowki Hyderabad',
    ],
  },
  'Window Blinds': {
    id: 'chip_blinds',
    text: 'custom-printed and plain window blinds and manual chain blinds fitted neatly for homes and offices',
    must: /blind|blinds|window blinds|chain blinds|window/i,
    forbid: /led board|acp|wooden flooring|carpet tiles|vehicle branding|artificial grass/i,
    strictRule: 'Focus strictly on Window Blinds and Manual Chain Blinds. Do NOT mention LED boards, ACP, flooring, carpet tiles, grass, or vehicle branding.',
    personas: [
      'a homeowner or office client in Hyderabad who got custom window blinds and manual chain blinds installed by Urooj Interiors',
    ],
    buyerLines: ['You ordered custom window blinds / manual chain blinds here.'],
    openers: ['start with getting custom window blinds installed by Urooj Interiors in Tolichowki'],
    middleFlows: ['mention the smooth chain mechanism, crisp custom print/fabric finish and exact window measurement fit'],
    seoKeywords: ['window blinds and wooden flooring in Tolichowki Hyderabad', 'Urooj Interiors Tolichowki Hyderabad'],
  },
  'Flooring & Carpet Tiles': {
    id: 'chip_flooring',
    text: 'wooden flooring, vinyl flooring and office carpet tiles with clean, level installation',
    must: /flooring|wooden flooring|vinyl flooring|carpet|carpet tiles|floor/i,
    forbid: /led board|acp|vehicle branding|artificial grass|blinds|frosted film/i,
    strictRule: 'Focus strictly on Wooden Flooring, Vinyl Flooring and Office Carpet Tiles. Do NOT mention LED boards, blinds, grass, glass films, or vehicle branding.',
    personas: [
      'an office or home renovator in Hyderabad who got wooden flooring, vinyl flooring or office carpet tiles installed by Urooj Interiors',
    ],
    buyerLines: [
      'You got wooden / vinyl flooring installed for your interior space here.',
      'You ordered office carpet tiles with installation from Urooj Interiors.',
    ],
    openers: ['start with getting wooden flooring, vinyl flooring or office carpet tiles from Urooj Interiors'],
    middleFlows: ['highlight the neat joint alignment, durable material quality and clean finishing across the floor'],
    seoKeywords: [
      'office carpet tiles and vinyl flooring in Hyderabad',
      'window blinds and wooden flooring in Tolichowki Hyderabad',
      'Urooj Interiors Tolichowki Hyderabad',
    ],
  },
  'Artificial Grass & Green Walls': {
    id: 'chip_grass_greenwall',
    text: 'lush artificial grass and vertical green walls for balconies, offices, cafes and showrooms',
    must: /artificial grass|grass|green wall|green walls|vertical|greenery|balcony/i,
    forbid: /led board|acp|wooden flooring|carpet tiles|vehicle branding|blinds/i,
    strictRule: 'Focus strictly on Artificial Grass and Vertical Green Walls. Do NOT mention LED boards, flooring, carpet tiles, blinds, or vehicle branding.',
    personas: [
      'a homeowner or cafe/office owner in Hyderabad who transformed their balcony or feature wall with artificial grass and vertical green walls from Urooj Interiors',
    ],
    buyerLines: ['You got artificial grass and a vertical green wall installed here.'],
    openers: ['start with getting artificial grass or a green wall set up by Urooj Interiors in Hyderabad'],
    middleFlows: ['mention how natural, dense and refreshing the artificial grass and vertical green wall looked with neat installation'],
    seoKeywords: ['artificial grass and green walls in Hyderabad', 'Urooj Interiors Tolichowki Hyderabad'],
  },
  'Office & Corporate Branding': {
    id: 'chip_branding',
    text: 'complete inside & outside branding for offices, corporates, malls, schools, showrooms, shops and exhibitions',
    must: /branding|office|corporate|mall|school|showroom|shop|exhibition|event|commercial/i,
    forbid: /artificial grass|wooden flooring|vehicle/i,
    strictRule: 'Focus strictly on Office, Corporate, Mall, School, Showroom, Shop and Exhibition/Event Branding (inside & outside). Do NOT mention artificial grass, wooden flooring, or vehicle wraps.',
    personas: [
      'a corporate admin, school coordinator or retail brand owner in Hyderabad who partnered with Urooj Interiors for complete inside and outside branding',
    ],
    buyerLines: [
      'You partnered with Urooj Interiors for complete office / corporate branding.',
      'You got school / mall / showroom inside and outside branding done here.',
    ],
    openers: [
      'start with hiring Urooj Interiors for office, mall, school or showroom branding in Hyderabad',
      'start with how professionally they handled end-to-end inside and outside branding',
    ],
    middleFlows: [
      'highlight the consistent brand colours, neat installation across walls/glass/entrances and timely project completion',
    ],
    seoKeywords: [
      'office and corporate branding in Hyderabad Telangana',
      'school and mall branding company in Hyderabad',
      'wholesale and retail interior branding in Telangana',
    ],
  },
  'Vehicle Branding': {
    id: 'chip_vehicle_branding',
    text: 'sharp, weather-resistant commercial vehicle and fleet branding wraps',
    must: /vehicle|van|fleet|truck|car|wrap|branding/i,
    forbid: /wallpaper|wooden flooring|carpet tiles|artificial grass|blinds|frosted film/i,
    strictRule: 'Focus strictly on Commercial Vehicle / Fleet Branding. Do NOT mention wallpapers, flooring, carpet tiles, blinds, grass, or glass films.',
    personas: [
      'a business owner in Hyderabad who got their delivery van / commercial vehicle branded by Urooj Interiors, thrilled with the vibrant outdoor print quality',
    ],
    buyerLines: ['You got commercial vehicle branding done for your business van here.'],
    openers: ['start with getting commercial vehicle branding done at Urooj Interiors in Hyderabad'],
    middleFlows: ['highlight the vibrant weather-resistant vinyl print, clean wrap around panels and eye-catching road visibility'],
    seoKeywords: ['vehicle branding and vinyl stickers in Hyderabad', 'Urooj Interiors Tolichowki Hyderabad'],
  },
  'Print Quality & Warranty': {
    id: 'chip_quality',
    text: 'Epson SureColor eco-solvent print sharpness, VOC-free kid- & pet-safe inks, 250 GSM stock and 5-year print warranty',
    must: /epson|quality|sharp|colour|color|voc-free|non-toxic|warranty|250 gsm|durable|finish/i,
  },
  'Fast Installation & Delivery': {
    id: 'chip_delivery',
    text: 'quick 12–24 hour design follow-up, clean next-day installation and reliable PAN India wholesale & retail delivery',
    must: /install|installation|delivery|fast|quick|timely|on time|team|wholesale|retail|india/i,
  },
  'Tolichowki Hyderabad': {
    id: 'chip_location',
    text: 'trusted Hyderabad studio at MCH Colony, Nizam Colony, Toli Chowki led by Sheikh Azeem Uddin since 2018',
    must: /hyderabad|tolichowki|toli chowki|nizam colony|mch colony|telangana|500008|azeem|2018|location/i,
  },
};

const ALL_TOPICS = [
  'location', 'custom_wallpapers', 'glass_films', 'signage_led',
  'digital_printing', 'window_blinds', 'flooring_carpets',
  'grass_green_walls', 'commercial_branding', 'vehicle_branding',
  'epson_quality_warranty', 'fast_install_delivery', 'founder_trust',
];

const SUPPORTING_TOPICS = [
  'location', 'epson_quality_warranty', 'fast_install_delivery', 'founder_trust',
];

const PERSONAS = [
  { id: 'hyd_interior_designer', cls: 'upper', text: 'an interior designer or architect in Hyderabad who regularly sources custom 3D wallpapers, frosted glass films and blinds from Urooj Interiors for client sites' },
  { id: 'corporate_branding', cls: 'upper', text: 'a corporate office or showroom manager in Hyderabad who got complete office branding, LED signage and carpet tiles done by Urooj Interiors' },
  { id: 'tolichowki_homeowner', cls: 'middle', text: 'a homeowner from Tolichowki / Hyderabad who upgraded their living room and balcony with custom wallpaper, window blinds and artificial grass' },
  { id: 'b2b_wholesale_buyer', cls: 'middle', text: 'a B2B wholesale dealer or advertising agency buyer in Telangana who values their Epson SureColor eco-solvent print quality and quick dispatch' },
  { id: 'local_hyd', cls: 'mass', text: 'a local business owner from Hyderabad, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense client, few words, says only what mattered about print sharpness and neat installation' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like wallpaper, glass film, frosted film, LED board, acrylic signage, vinyl printing, blinds, flooring, branding, installation',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with the project or product you got (3D custom wallpaper, frosted glass film, LED board, acrylic signage, vinyl printing, blinds, flooring, green wall or vehicle/office branding)',
  'start with working with Urooj Interiors in Toli Chowki, Hyderabad',
  'start with how sharp the Epson eco-solvent print quality and colours turned out',
  'start with how smooth the design follow-up and installation team were',
  'start in the middle of a thought, casually',
  'start with your plain verdict in your own words',
];

const MIDDLE_FLOWS = [
  'highlight the crisp Epson SureColor eco-solvent print quality, VOC-free safe materials and accurate colours on custom wallpapers or glass films',
  'mention the clean CNC cutting, bright LED sign boards, ACP work, acrylic 3D letters and SS lettering',
  'describe the neat installation of window blinds, wooden/vinyl flooring, office carpet tiles, artificial grass or green walls',
  'talk about the reliable B2B/B2C service, quick turnaround and professional coordination from Sheikh Azeem Uddin and team',
];

const ENDINGS = [
  'end with a small heartfelt thanks to Sheikh Azeem Uddin and the Urooj Interiors team',
  'end by recommending Urooj Interiors to designers, businesses and homeowners in Hyderabad',
  'end by saying you will definitely work with them again on upcoming projects',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You got customized 3D wallpaper and frosted glass films installed here.',
  'You ordered an LED sign board, ACP work and acrylic 3D letters for your showroom.',
  'You partnered with them for office branding, carpet tiles and window blinds.',
  'You got eco-solvent vinyl stickers, standees and vehicle branding printed here.',
];

const EXAMPLES = {
  ENGLISH: [
    'Loved the crisp 3D custom wallpaper print and neat installation by Urooj Interiors in Tolichowki.',
    'Got frosted glass films, acrylic 3D letters and office branding done in Hyderabad, sharp Epson colours and fast turnaround.',
    'Worked with Urooj Interiors in Nizam Colony, Toli Chowki, Hyderabad for our office renovation including customized wallpapers, frosted glass films, window blinds and office carpet tiles. The Epson eco-solvent print quality was super sharp with zero odour, Sheikh Azeem Uddin and team guided us clearly, and installation finished right on schedule.',
  ],
  HINGLISH: [
    'tolichowki hyderabad me custom 3D wallpaper ki print quality aur installation dono mast mili.',
    'nizam colony me Urooj Interiors se frosted glass film aur LED board banwaya tha, finishing bahut clean aayi aur kaam time par complete hua.',
    'hyderabad me office branding ke liye Urooj Interiors ke saath kaam kiya tha aur experience kaafi professional raha. Custom wallpaper, acrylic 3D letters, window blinds aur carpet tiles sab ek hi jagah se neat fitting ke saath mil gaye, Epson print sharpness aur team coordination dono top rahe.',
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + Single-Keyword Selection + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

const LENGTHS = [
  { w: 11, lines: 1, bucket: 'short',  min: 9,  max: 15,  rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.' },
  { w: 20, lines: 2, bucket: 'short',  min: 16, max: 24,  rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.' },
  { w: 15, lines: 3, bucket: 'medium', min: 26, max: 35,  rule: 'THREE lines (2 natural sentences, 27 to 34 words total).' },
  { w: 16, lines: 4, bucket: 'medium', min: 37, max: 47,  rule: 'FOUR lines (3 sentences, 38 to 46 words total).' },
  { w: 11, lines: 5, bucket: 'medium', min: 49, max: 60,  rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).' },
  { w: 12, lines: 6, bucket: 'long',   min: 62, max: 74,  rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the product printed/installed, finish quality and team support.' },
  { w: 9,  lines: 7, bucket: 'long',   min: 75, max: 88,  rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full experience with Urooj Interiors in Tolichowki Hyderabad from design follow-up and print quality to clean installation.' },
  { w: 6,  lines: 8, bucket: 'long',   min: 89, max: 105, rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt review covering the project, exact products used, Epson eco-solvent print sharpness, installation speed and why you trust Urooj Interiors.' },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'kaam', 'safai', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'urooj', 'interiors', 'tolichowki', 'toli', 'chowki', 'hyderabad', 'telangana',
  'nizam', 'mch', 'colony', 'best', 'near', 'in', 'and', 'for', 'custom',
]);

const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'Urooj Interiors').slice(0, 120);
  const category = String(body.category || 'DIGITAL PRINTING, WALLPAPERS, SIGNAGE & INTERIOR BRANDING IN HYDERABAD').slice(0, 200);
  const description = String(
    body.description ||
      'Established in 2018 by Sheikh Azeem Uddin at MCH Colony, Nizam Colony, Toli Chowki, Hyderabad, Telangana 500008 (4.8★, 3000+ customers), Urooj Interiors is a B2B/B2C wholesale and retail digital printing, manufacturing and interior branding company using Epson SureColor eco-solvent printers for customized 3D/PVC/non-woven/texture wallpapers, frosted/3M/one way vision/sun control glass films, ACP/LED boards/acrylic & SS 3D letters/CNC signages, vinyl stickers/banners/standees, window blinds, wooden/vinyl flooring, office carpet tiles, artificial grass, green walls and office/mall/school/vehicle branding.'
  ).slice(0, 600);
  const city = String(body.city || 'Toli Chowki, Hyderabad, Telangana').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isStrictChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isStrictChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isStrictChip
    ? { id: `chip_${activeChip.id}`, cls: 'middle', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isStrictChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

    if (isLong) {
      const secondPool = SUPPORTING_TOPICS.filter(
        (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
      );
      const secondKey = pick(secondPool);
      if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
    }
  }

  const opener = isStrictChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isStrictChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real customers typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isStrictChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionFounder = length.lines >= 4 && (primaryTopic.id === 'founder_trust' ? chance(0.65) : chance(0.25));
  const useEmoji = chance(0.08);

  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isStrictChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Hyderabad / Telangana customer on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Interior/printing/signage/SEO words can stay in English. Never write a full English sentence. No Devanagari or Telugu script.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You worked with this ${SHOP_WORD} for ${isStrictChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isStrictChip ? `- STRICT SERVICE BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "Urooj Interiors" once naturally.` : '- Do not repeat the full company name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionFounder ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human customer praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- BUSINESS ACCURACY: Urooj Interiors specializes in custom digital printing, wallpapers, glass films, signage/LED boards, blinds, flooring, artificial grass/green walls and commercial/vehicle branding (NOT plastic/filament 3D prototyping or furniture carpentry).
- No fake facts: no other company names, no exact rupee sq.ft rates, no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'Urooj Interiors'} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F\u0C00-\u0C7F]/.test(review)) return { ok: false, error: 'Non-Latin script used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated service.' };
    if (/\b(plastic prototype|3d filament|resin prototype|carpentry)\b/i.test(review)) {
      return { ok: false, error: 'Mentioned unrelated prototyping or carpentry service.' };
    }
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
