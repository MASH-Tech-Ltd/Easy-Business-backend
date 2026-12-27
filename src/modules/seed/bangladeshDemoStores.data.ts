export interface ShowcaseCategoryDef {
  id: string;
  en: string;
  bn: string;
  img: string;
}

export interface ShowcaseProductDef {
  cat: string;
  title: string;
  brand: string;
  price: number;
  unit: string;
  weight: number;
  img: string;
  desc: string;
}

export interface ShowcaseDemoStoreConfig {
  presetKey: string;
  defaultSubdomain: string;
  defaultThemeId: string;
  nicheLabel: string;
  name: string;
  primaryColor: string;
  logo: string;
  description: string;
  banner: {
    title: string;
    subtitle: string;
    description: string;
    buttonText: string;
    buttonLink: string;
    showAnnouncement: boolean;
    announcementText: string;
    isSliding: boolean;
    announcementBgColor: string;
    announcementTextColor: string;
    images: { public_id: string; secure_url: string }[];
  };
  footer: {
    socialLinks: { facebook: string; youtube: string; tiktok: string };
    contactInfo: { email: string; phone: string; address: string };
    policies: {
      aboutUs: string;
      privacyPolicy: string;
      termsAndConditions: string;
      returnPolicy: string;
    };
    copyrightText: string;
  };
  categories: ShowcaseCategoryDef[];
  products: ShowcaseProductDef[];
}

// Verified Unsplash images grouped by niche for crisp, fast-loading storefront previews
const IMG = {
  honey: 'https://cdn.dummyjson.com/product-images/groceries/honey-jar/thumbnail.webp',
  dates: 'https://plus.unsplash.com/premium_photo-1676208753932-6e8bc83a0b0d?w=600&q=80',
  dates2: 'https://images.unsplash.com/photo-1633677658580-2535af0cfb00?w=600&q=80',
  oil: 'https://cdn.dummyjson.com/product-images/groceries/cooking-oil/thumbnail.webp',
  ghee: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&q=80',
  rice: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80',
  spices: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&q=80',
  nuts: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=600&q=80',
  nutsMix: 'https://images.unsplash.com/photo-1693812879565-c0cf703dd7b6?w=600&q=80',
  nutsJars: 'https://images.unsplash.com/photo-1716910351910-66994931d6cf?w=600&q=80',
  seeds: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?w=600&q=80',
  tea: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=600&q=80',
  pickle: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&q=80',
  herbal: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&q=80',
  groceryCombo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80',

  panjabi: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=80',
  saree: 'https://images.unsplash.com/photo-1610030469668-8e9f641aaf27?w=600&q=80',
  kurti: 'https://cdn.dummyjson.com/product-images/womens-dresses/marni-red-&-black-suit/thumbnail.webp',
  hijab: 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=600&q=80',
  shirt: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=80',
  denim: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80',
  shoes: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
  watch: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
  bag: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80',
  perfume: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&q=80',
  perfume2: 'https://cdn.dummyjson.com/product-images/fragrances/chanel-coco-noir-eau-de/thumbnail.webp',
  perfume3: "https://cdn.dummyjson.com/product-images/fragrances/dior-j'adore/thumbnail.webp",
  perfume4: 'https://cdn.dummyjson.com/product-images/fragrances/gucci-bloom-eau-de/thumbnail.webp',
  perfume5: 'https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/thumbnail.webp',
  perfume6: 'https://cdn.dummyjson.com/product-images/fragrances/dolce-shine-eau-de/thumbnail.webp',

  earbuds: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=80',
  smartwatch: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600&q=80',
  powerbank: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600&q=80',
  headphone: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
  phonecase: 'https://images.unsplash.com/photo-1601593346740-925612772716?w=600&q=80',
  gaming: 'https://images.unsplash.com/photo-1593693846848-45d4c34303ca?w=600&q=80',
  desk: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80',
  smarthome: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=600&q=80',
  cable: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&q=80',
  speaker: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80',

  facewash: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&q=80',
  serum: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80',
  cream: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80',
  sunscreen: 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=600&q=80',
  haircare: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&q=80',
  lipstick: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&q=80',
  makeup: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80',
  lotion: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=600&q=80',
  giftset: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600&q=80',
  giftBox: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600&q=80',
  mascara: 'https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp',
  eyeshadow: 'https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/thumbnail.webp',
  bodyWash: 'https://cdn.dummyjson.com/product-images/skin-care/olay-ultra-moisture-shea-butter-body-wash/thumbnail.webp',
  handSoap: 'https://cdn.dummyjson.com/product-images/skin-care/attitude-super-leaves-hand-soap/thumbnail.webp',

  kitchen: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600&q=80',
  cookware: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&q=80',
  bedding: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600&q=80',
  decor: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=600&q=80',
  organizer: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=600&q=80',
  baby: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=600&q=80',
  toys: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=600&q=80',
  prayer: 'https://images.unsplash.com/photo-1564121211835-e88c852648ab?w=600&q=80',
  cleaning: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?w=600&q=80',
  crockery: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=600&q=80',
  smartphone: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80',
  tablet: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&q=80',
  book: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80',
  stationery: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=600&q=80',
  jewelry: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&q=80',
  sunglasses: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&q=80',
  blazer: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&q=80',
  attarBottle: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600&q=80',
  supermarket: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=600&q=80',
  dairy: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&q=80',
  medicine: 'https://plus.unsplash.com/premium_photo-1673953509975-576678fa6710?w=600&q=80',
  pills: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&q=80',
  medicalDevice: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&q=80',
  bpMonitor: 'https://images.unsplash.com/photo-1615486511484-92e172cc4fe0?w=600&q=80',
  stethoscope: 'https://images.unsplash.com/photo-1603807008857-ad66b70431aa?w=600&q=80',
  firstAid: 'https://plus.unsplash.com/premium_photo-1698421947098-d68176a8f5b2?w=600&q=80',
  circuit: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80',
  arduino: 'https://images.unsplash.com/photo-1603732551658-5fabbafa84eb?w=600&q=80',
  circuitPcb: 'https://plus.unsplash.com/premium_photo-1683121716061-3faddf4dc504?w=600&q=80',
  circuitMacro: 'https://images.unsplash.com/photo-1535136104956-115a2cd67fc4?w=600&q=80',
  soldering: 'https://plus.unsplash.com/premium_photo-1664301917670-74c6b80ff913?w=600&q=80',
  roboticsLab: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600&q=80',
  sports: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=600&q=80',
  football: 'https://cdn.dummyjson.com/product-images/sports-accessories/football/thumbnail.webp',
  cricketBat: 'https://cdn.dummyjson.com/product-images/sports-accessories/cricket-bat/thumbnail.webp',
  cricketBatAction: 'https://images.unsplash.com/photo-1593341646782-e0b495cff86d?w=600&q=80',
  cricketBall: 'https://cdn.dummyjson.com/product-images/sports-accessories/cricket-ball/thumbnail.webp',
  cricketHelmet: 'https://cdn.dummyjson.com/product-images/sports-accessories/cricket-helmet/thumbnail.webp',
  cricketWicket: 'https://cdn.dummyjson.com/product-images/sports-accessories/cricket-wicket/thumbnail.webp',
  shuttlecock: 'https://cdn.dummyjson.com/product-images/sports-accessories/feather-shuttlecock/thumbnail.webp',
  badminton: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=600&q=80',
  tennisRacket: 'https://cdn.dummyjson.com/product-images/sports-accessories/tennis-racket/thumbnail.webp',
  basketball: 'https://cdn.dummyjson.com/product-images/sports-accessories/basketball/thumbnail.webp',
  volleyball: 'https://cdn.dummyjson.com/product-images/sports-accessories/volleyball/thumbnail.webp',
  dumbbell: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600&q=80',
  fitness: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&q=80',
  cyclingHelmet: 'https://images.unsplash.com/photo-1792935589505-fceff9148734?w=600&q=80',
  campingTent: 'https://images.unsplash.com/photo-1660321851991-77c39a66e682?w=600&q=80',
  waterBottle: 'https://images.unsplash.com/photo-1605539585404-a846f1193d19?w=600&q=80',
  skateboard: 'https://live.staticflickr.com/2499/3674686528_39d0b95591_b.jpg',
  chessBoard: 'https://live.staticflickr.com/6037/6212511464_728d80b453_b.jpg',
  quranGold: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=600&q=80',
  quranBlue: 'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?w=600&q=80',
  quranStand: 'https://images.unsplash.com/photo-1587617425953-9075d28b8c46?w=600&q=80',
  tableLamp: 'https://cdn.dummyjson.com/product-images/home-decoration/table-lamp/thumbnail.webp',
  blender: 'https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/thumbnail.webp',
  wok: 'https://cdn.dummyjson.com/product-images/kitchen-accessories/carbon-steel-wok/thumbnail.webp',
  microwave: 'https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/thumbnail.webp',
  choppingBoard: 'https://cdn.dummyjson.com/product-images/kitchen-accessories/chopping-board/thumbnail.webp',
  lunchBox: 'https://cdn.dummyjson.com/product-images/kitchen-accessories/lunch-box/thumbnail.webp',
  tissueBox: 'https://cdn.dummyjson.com/product-images/groceries/tissue-paper-box/thumbnail.webp',
  eggs: 'https://cdn.dummyjson.com/product-images/groceries/eggs/thumbnail.webp',
  milkCarton: 'https://cdn.dummyjson.com/product-images/groceries/milk/thumbnail.webp',
  coffeeJar: 'https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/thumbnail.webp',
  cookingOil: 'https://cdn.dummyjson.com/product-images/groceries/cooking-oil/thumbnail.webp',
  proteinPowder: 'https://cdn.dummyjson.com/product-images/groceries/protein-powder/thumbnail.webp',
  iphone: 'https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/thumbnail.webp',
  samsungPhone: 'https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s10/thumbnail.webp',
  oppoPhone: 'https://cdn.dummyjson.com/product-images/smartphones/oppo-f19-pro-plus/thumbnail.webp',
  realmePhone: 'https://cdn.dummyjson.com/product-images/smartphones/realme-xt/thumbnail.webp',
  vivoPhone: 'https://cdn.dummyjson.com/product-images/smartphones/vivo-v9/thumbnail.webp',
  ipad: 'https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/thumbnail.webp',
  samsungTab: 'https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/thumbnail.webp',
  charger: 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-iphone-charger/thumbnail.webp',
  magsafeBattery: 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-magsafe-battery-pack/thumbnail.webp',
  airpods: 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/thumbnail.webp',
  phoneCase2: 'https://cdn.dummyjson.com/product-images/mobile-accessories/iphone-12-silicone-case-with-magsafe-plum/thumbnail.webp',
  mensWatch2: 'https://cdn.dummyjson.com/product-images/mens-watches/rolex-submariner-watch/thumbnail.webp',
  mensWatch3: 'https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/thumbnail.webp',
  womensBag2: "https://cdn.dummyjson.com/product-images/womens-bags/blue-women's-handbag/thumbnail.webp",
  womensBag3: 'https://cdn.dummyjson.com/product-images/womens-bags/women-handbag-black/thumbnail.webp',
  womensShoe: 'https://cdn.dummyjson.com/product-images/womens-shoes/calvin-klein-heel-shoes/thumbnail.webp',
  womensShoe2: 'https://cdn.dummyjson.com/product-images/womens-shoes/black-&-brown-slipper/thumbnail.webp',
  earrings: 'https://cdn.dummyjson.com/product-images/womens-jewellery/green-crystal-earring/thumbnail.webp',
  sunglasses2: 'https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/thumbnail.webp',
};

export const SHOWCASE_DEMO_STORES: ShowcaseDemoStoreConfig[] = [
  // 1. Ghorer Bazar / Organic & Agro Food Store (10 categories x 10 products = 100)
  {
    presetKey: 'organic-bazar',
    defaultSubdomain: 'organicbazar',
    defaultThemeId: 'design-01',
    nicheLabel: 'Organic & Ghorer Bazar',
    name: 'Ghorer Bazar Organic',
    primaryColor: '#15803d',
    logo: IMG.honey,
    description:
      'Bangladesh’s trusted organic food & Ghorer Bazar store delivering pure Sundarban honey, cold-pressed mustard oil, A2 deshi ghee, dates, and chemical-free groceries nationwide.',
    banner: {
      title: '100% Pure Organic & Ghorer Bazar',
      subtitle: 'Sundarban Honey, Deshi Ghee & Cold-Pressed Oil',
      description:
        'Lab-tested, chemical-free Bangladeshi organic foods sourced directly from farmers and delivered fresh to your doorstep.',
      buttonText: 'Shop Organic Now',
      buttonLink: '/products',
      showAnnouncement: true,
      announcementText:
        'Pure Sundarban Modhu & Gawa Ghee Fresh Stock Live • Cash on Delivery Across All 64 Districts in Bangladesh!',
      isSliding: true,
      announcementBgColor: '#14532d',
      announcementTextColor: '#ffffff',
      images: [
        { public_id: 'seed/org-banner-1', secure_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1600&q=80' },
        { public_id: 'seed/org-banner-2', secure_url: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=1600&q=80' },
        { public_id: 'seed/org-banner-3', secure_url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=1600&q=80' },
      ],
    },
    footer: {
      socialLinks: {
        facebook: 'https://facebook.com/masheco',
        youtube: 'https://youtube.com/@masheco',
        tiktok: 'https://tiktok.com/@masheco',
      },
      contactInfo: {
        email: 'organicbazar@masheco.com',
        phone: '+880 1700-112233',
        address: 'House 24, Road 7, Dhanmondi, Dhaka-1205, Bangladesh',
      },
      policies: {
        aboutUs: 'Ghorer Bazar Organic brings 100% pure, unadulterated honey, ghee, mustard oil, dates, spices, and organic groceries straight from Bangladeshi villages.',
        privacyPolicy: 'Your phone number, address, and order history are strictly protected.',
        termsAndConditions: 'Cash on delivery & instant quality check at doorstep available across Bangladesh.',
        returnPolicy: '7-day instant return & full refund if purity or seal is compromised.',
      },
      copyrightText: '© 2026 Ghorer Bazar Organic. All rights reserved. Powered by MASH ECO.',
    },
    categories: [
      { id: 'honey_dates', en: 'Pure Honey & Dates', bn: 'খাঁটি মধু ও খেজুর', img: IMG.honey },
      { id: 'oil_ghee', en: 'Mustard Oil & Ghee', bn: 'সরিষার তেল ও ঘি', img: IMG.oil },
      { id: 'rice_lentils', en: 'Organic Rice & Lentils', bn: 'অর্গানিক চাল ও ডাল', img: IMG.rice },
      { id: 'spices', en: 'Pure Spices & Masala', bn: 'খাঁটি মসলা', img: IMG.spices },
      { id: 'nuts_dryfruits', en: 'Nuts & Dry Fruits', bn: 'বাদাম ও ড্রাই ফ্রুটস', img: IMG.nuts },
      { id: 'superfoods', en: 'Superfoods & Seeds', bn: 'সুপারফুড ও সিডস', img: IMG.seeds },
      { id: 'tea_coffee', en: 'Tea & Coffee', bn: 'চা ও কফি', img: IMG.tea },
      { id: 'pickles', en: 'Deshi Pickles & Chutney', bn: 'দেশি আচার ও চাটনি', img: IMG.pickle },
      { id: 'organic_care', en: 'Organic Hair & Skin Care', bn: 'অর্গানিক স্কিন ও হেয়ার কেয়ার', img: IMG.herbal },
      { id: 'organic_combo', en: 'Family Combo Packs', bn: 'ফ্যামিলি কম্বো প্যাক', img: IMG.groceryCombo },
    ],
    products: [
      // honey_dates (10)
      { cat: 'honey_dates', title: 'Sundarban Khalisha Pure Honey (1kg)', brand: 'Ghorer Bazar', price: 1150, unit: 'kg', weight: 1, img: IMG.honey, desc: 'Raw, unfiltered Khalisha flower honey harvested from the Sundarbans.' },
      { cat: 'honey_dates', title: 'Sundarban Goran Flower Honey (500g)', brand: 'Ghorer Bazar', price: 620, unit: 'bottle', weight: 0.5, img: IMG.honey, desc: '100% natural Goran flower honey rich in antioxidants.' },
      { cat: 'honey_dates', title: 'Black Seed (Kalojira) Flower Honey (1kg)', brand: 'Palli Organic', price: 1350, unit: 'kg', weight: 1, img: IMG.honey, desc: 'Authentic Shariatpur Kalojira flower honey with natural healing properties.' },
      { cat: 'honey_dates', title: 'Litchi Flower Honey Dinajpur (1kg)', brand: 'Gramin Agro', price: 890, unit: 'kg', weight: 1, img: IMG.honey, desc: 'Sweet aromatic litchi blossom honey from Dinajpur orchards.' },
      { cat: 'honey_dates', title: 'Mustard Flower Honey (500g)', brand: 'Palli Organic', price: 480, unit: 'bottle', weight: 0.5, img: IMG.honey, desc: 'Fresh winter mustard flower honey, naturally crystallized.' },
      { cat: 'honey_dates', title: 'Madinah Ajwa Dates Premium (1kg)', brand: 'Al-Barakah', price: 1450, unit: 'box', weight: 1, img: IMG.dates, desc: 'Soft, authentic Ajwa dates imported fresh from Madinah.' },
      { cat: 'honey_dates', title: 'Mariam Dates Jumbo Grade-A (1kg)', brand: 'Al-Barakah', price: 980, unit: 'box', weight: 1, img: IMG.dates, desc: 'Naturally sweet and chewy jumbo Mariam dates.' },
      { cat: 'honey_dates', title: 'Medjool Crown Dates (500g)', brand: 'Desert Gold', price: 850, unit: 'box', weight: 0.5, img: IMG.dates, desc: 'Large caramel-like Medjool dates ideal for daily energy.' },
      { cat: 'honey_dates', title: 'Sukkari Rutab Soft Dates (1kg)', brand: 'Al-Barakah', price: 1050, unit: 'box', weight: 1, img: IMG.dates, desc: 'Melt-in-mouth golden Sukkari dates packed hygienically.' },
      { cat: 'honey_dates', title: 'Honey Nuts Jar (Modhu & Mixed Badam 500g)', brand: 'Ghorer Bazar', price: 790, unit: 'jar', weight: 0.5, img: IMG.honey, desc: 'Almonds, cashews, walnuts, and raisins soaked in Sundarban honey.' },

      // oil_ghee (10)
      { cat: 'oil_ghee', title: 'Ghani Bhanga Cold-Pressed Mustard Oil (5 Liter)', brand: 'Ghorer Bazar', price: 1650, unit: 'can', weight: 5, img: IMG.oil, desc: 'Traditional wooden-press (Kather Ghani) deshi mustard oil with sharp aroma.' },
      { cat: 'oil_ghee', title: 'Kather Ghani Mustard Oil (2 Liter)', brand: 'Palli Organic', price: 690, unit: 'bottle', weight: 2, img: IMG.oil, desc: 'Pure cold-pressed mustard oil without any chemical refining.' },
      { cat: 'oil_ghee', title: 'Deshi Gawa Ghee Sirajganj Special (1kg)', brand: 'Sirajganj Dairy', price: 1580, unit: 'jar', weight: 1, img: IMG.ghee, desc: 'Traditional granular Gawa Ghee churned from pure cow milk cream.' },
      { cat: 'oil_ghee', title: 'A2 Grass-Fed Cow Ghee (500g)', brand: 'Ghorer Bazar', price: 850, unit: 'jar', weight: 0.5, img: IMG.ghee, desc: 'Aromatic golden A2 ghee made using slow-simmer bilona method.' },
      { cat: 'oil_ghee', title: 'Extra Virgin Coconut Oil Food Grade (500ml)', brand: 'Natures Drop', price: 720, unit: 'bottle', weight: 0.5, img: IMG.oil, desc: 'Cold-pressed virgin coconut oil for cooking and wellness.' },
      { cat: 'oil_ghee', title: 'Black Seed Oil (Kalojira Tel 250ml)', brand: 'Palli Organic', price: 540, unit: 'bottle', weight: 0.25, img: IMG.oil, desc: '100% pure cold-pressed black cumin seed oil.' },
      { cat: 'oil_ghee', title: 'Organic Sesame Oil (Tiler Tel 500ml)', brand: 'Gramin Agro', price: 490, unit: 'bottle', weight: 0.5, img: IMG.oil, desc: 'Unrefined cold-pressed sesame oil for healthy cooking.' },
      { cat: 'oil_ghee', title: 'Extra Virgin Olive Oil Imported (500ml)', brand: 'Mediterra', price: 960, unit: 'bottle', weight: 0.5, img: IMG.oil, desc: 'First cold-pressed Spanish extra virgin olive oil.' },
      { cat: 'oil_ghee', title: 'Buffalo Pure Ghee Pabna Special (500g)', brand: 'Sirajganj Dairy', price: 780, unit: 'jar', weight: 0.5, img: IMG.ghee, desc: 'Rich creamy Pabna buffalo ghee for biriyani and traditional dishes.' },
      { cat: 'oil_ghee', title: 'Ghani Mustard Oil Glass Bottle (1 Liter)', brand: 'Ghorer Bazar', price: 370, unit: 'bottle', weight: 1, img: IMG.oil, desc: 'Freshly pressed deshi mustard oil in eco-friendly glass bottle.' },

      // rice_lentils (10)
      { cat: 'rice_lentils', title: 'Dinajpur Chinigura Aromatic Rice (5kg)', brand: 'Gramin Agro', price: 740, unit: 'pack', weight: 5, img: IMG.rice, desc: 'Aged aromatic Chinigura polao rice sourced directly from Dinajpur.' },
      { cat: 'rice_lentils', title: 'Organic Miniket Aged Rice (5kg)', brand: 'Palli Organic', price: 460, unit: 'pack', weight: 5, img: IMG.rice, desc: 'Unpolished, chemical-free Miniket rice for daily family meals.' },
      { cat: 'rice_lentils', title: 'Lal Chira (Organic Red Flattened Rice 1kg)', brand: 'Ghorer Bazar', price: 165, unit: 'pack', weight: 1, img: IMG.rice, desc: 'Stone-milled red chira rich in fiber and iron.' },
      { cat: 'rice_lentils', title: 'Deshi Masoor Dal (Red Lentils 1kg)', brand: 'Palli Organic', price: 185, unit: 'pack', weight: 1, img: IMG.rice, desc: 'Small-grain deshi masoor dal that cooks fast with rich flavor.' },
      { cat: 'rice_lentils', title: 'Roasted Mug Dal (Sonamug 1kg)', brand: 'Gramin Agro', price: 220, unit: 'pack', weight: 1, img: IMG.rice, desc: 'Aromatic golden Sonamug dal perfect for khichuri.' },
      { cat: 'rice_lentils', title: 'Organic Brown Rice (Dheki Chata Chal 2kg)', brand: 'Ghorer Bazar', price: 340, unit: 'pack', weight: 2, img: IMG.rice, desc: 'Nutrient-dense unpolished brown rice for diabetic-friendly diets.' },
      { cat: 'rice_lentils', title: 'Katari Bhog Premium Rice (5kg)', brand: 'Gramin Agro', price: 690, unit: 'pack', weight: 5, img: IMG.rice, desc: 'Authentic Dinajpur Katari Bhog rice with natural fragrance.' },
      { cat: 'rice_lentils', title: 'Deshi Chola Boot (Chickpeas 1kg)', brand: 'Palli Organic', price: 150, unit: 'pack', weight: 1, img: IMG.rice, desc: 'Clean, sorted deshi chickpeas for healthy snacks and iftar.' },
      { cat: 'rice_lentils', title: 'Kheshari & Mashkalai Dal Combo (2kg)', brand: 'Gramin Agro', price: 310, unit: 'pack', weight: 2, img: IMG.rice, desc: 'Freshly milled village Mashkalai and Kheshari dal.' },
      { cat: 'rice_lentils', title: 'Organic Binni Chal (Sticky Rice 1kg)', brand: 'Hill Agro', price: 240, unit: 'pack', weight: 1, img: IMG.rice, desc: 'Traditional Chittagong Hill Tracts organic sticky rice.' },

      // spices (10)
      { cat: 'spices', title: 'Pure Turmeric Powder (Holud Gura 500g)', brand: 'Ghorer Bazar', price: 260, unit: 'pack', weight: 0.5, img: IMG.spices, desc: 'Sun-dried Khulna turmeric ground without artificial color.' },
      { cat: 'spices', title: 'Bogra Red Chili Powder (Morich Gura 500g)', brand: 'Ghorer Bazar', price: 320, unit: 'pack', weight: 0.5, img: IMG.spices, desc: 'Vibrant, naturally spicy Bogra red chili powder.' },
      { cat: 'spices', title: 'Whole Cumin Seeds (Jira 250g)', brand: 'Palli Organic', price: 290, unit: 'pack', weight: 0.25, img: IMG.spices, desc: 'Aromatic whole cumin seeds cleaned and packed fresh.' },
      { cat: 'spices', title: 'Green Cardamom Bold (Elach 100g)', brand: 'Spice Craft', price: 380, unit: 'pack', weight: 0.1, img: IMG.spices, desc: '8mm bold green cardamom pods for tea, desserts, and biriyani.' },
      { cat: 'spices', title: 'Ceylon Cinnamon Sticks (Daruchini 200g)', brand: 'Spice Craft', price: 310, unit: 'pack', weight: 0.2, img: IMG.spices, desc: 'Sweet, thin-bark Ceylon cinnamon quills.' },
      { cat: 'spices', title: 'Coriander Powder (Dhonia Gura 500g)', brand: 'Palli Organic', price: 195, unit: 'pack', weight: 0.5, img: IMG.spices, desc: 'Freshly roasted and ground aromatic coriander powder.' },
      { cat: 'spices', title: 'Special Shahi Garam Masala (200g)', brand: 'Ghorer Bazar', price: 295, unit: 'jar', weight: 0.2, img: IMG.spices, desc: 'Home-style blend of cardamom, cinnamon, cloves, nutmeg, and mace.' },
      { cat: 'spices', title: 'Black Pepper Whole (Golmorich 200g)', brand: 'Spice Craft', price: 280, unit: 'pack', weight: 0.2, img: IMG.spices, desc: 'Bold Tellicherry black peppercorns.' },
      { cat: 'spices', title: 'Pink Himalayan Rock Salt (1kg)', brand: 'Natures Drop', price: 210, unit: 'pack', weight: 1, img: IMG.spices, desc: 'Unrefined mineral-rich pink rock salt.' },
      { cat: 'spices', title: 'Deshi Garlic & Ginger Paste (500g)', brand: 'Ghorer Bazar', price: 240, unit: 'jar', weight: 0.5, img: IMG.spices, desc: 'Preservative-free fresh garlic and ginger kitchen paste.' },

      // nuts_dryfruits (10)
      { cat: 'nuts_dryfruits', title: 'California Raw Almonds (Kath Badam 500g)', brand: 'NutriBD', price: 640, unit: 'pack', weight: 0.5, img: IMG.nuts, desc: 'Crunchy Grade-A California almonds rich in Vitamin E.' },
      { cat: 'nuts_dryfruits', title: 'Jumbo Cashew Nuts (Kaju Badam W240 500g)', brand: 'NutriBD', price: 780, unit: 'pack', weight: 0.5, img: IMG.nutsJars, desc: 'Creamy whole W240 cashew nuts.' },
      { cat: 'nuts_dryfruits', title: 'Kashmiri Walnut Kernels (Akhrot 250g)', brand: 'NutriBD', price: 460, unit: 'pack', weight: 0.25, img: IMG.nutsMix, desc: 'Omega-3 rich fresh walnut halves.' },
      { cat: 'nuts_dryfruits', title: 'Roasted Salted Pistachios (Pesta Badam 250g)', brand: 'NutriBD', price: 590, unit: 'pack', weight: 0.25, img: IMG.nutsJars, desc: 'Lightly salted Iranian pistachios.' },
      { cat: 'nuts_dryfruits', title: 'Golden Raisins (Kishmish 500g)', brand: 'Al-Barakah', price: 340, unit: 'pack', weight: 0.5, img: IMG.nutsMix, desc: 'Seedless sweet golden raisins for payesh and snacking.' },
      { cat: 'nuts_dryfruits', title: 'Sun-Dried Figs (Tin Fol / Anjeer 250g)', brand: 'Al-Barakah', price: 520, unit: 'pack', weight: 0.25, img: IMG.dates2, desc: 'Naturally sweet dried figs rich in dietary fiber.' },
      { cat: 'nuts_dryfruits', title: 'Deshi Roasted Peanuts (Chinat Badam 500g)', brand: 'Gramin Agro', price: 180, unit: 'pack', weight: 0.5, img: IMG.nutsMix, desc: 'Freshly roasted crunchy deshi peanuts.' },
      { cat: 'nuts_dryfruits', title: 'Dried Apricots (Khubani 250g)', brand: 'NutriBD', price: 390, unit: 'pack', weight: 0.25, img: IMG.dates2, desc: 'Soft sun-dried Turkish apricots.' },
      { cat: 'nuts_dryfruits', title: 'Premium Trail Mix 7-in-1 (500g)', brand: 'Ghorer Bazar', price: 690, unit: 'jar', weight: 0.5, img: IMG.nutsMix, desc: 'Balanced blend of almonds, cashews, walnuts, pumpkin seeds, and berries.' },
      { cat: 'nuts_dryfruits', title: 'Iranian Dried Plum (Alubukhara 250g)', brand: 'Al-Barakah', price: 290, unit: 'pack', weight: 0.25, img: IMG.dates2, desc: 'Tangy sweet Alubukhara essential for korma and biriyani.' },

      // superfoods (10)
      { cat: 'superfoods', title: 'Organic Chia Seeds (500g)', brand: 'Ghorer Bazar', price: 450, unit: 'jar', weight: 0.5, img: IMG.seeds, desc: 'High-fiber Mexican chia seeds for weight management and hydration.' },
      { cat: 'superfoods', title: 'Tukma Seeds (Basil Seeds 500g)', brand: 'Palli Organic', price: 290, unit: 'pack', weight: 0.5, img: IMG.seeds, desc: 'Cooling Tukma seeds ideal for summer sharbat.' },
      { cat: 'superfoods', title: 'Isabgol Bhushi (Psyllium Husk 250g)', brand: 'Natures Drop', price: 380, unit: 'jar', weight: 0.25, img: IMG.seeds, desc: 'Pure natural psyllium husk for digestive wellness.' },
      { cat: 'superfoods', title: 'Roasted Flax Seeds (Tishi 500g)', brand: 'NutriBD', price: 260, unit: 'pack', weight: 0.5, img: IMG.seeds, desc: 'Omega-3 packed golden flax seeds.' },
      { cat: 'superfoods', title: 'Pumpkin Seeds Hulled (Kumro Bichi 250g)', brand: 'NutriBD', price: 350, unit: 'pack', weight: 0.25, img: IMG.seeds, desc: 'Raw green pumpkin seeds rich in zinc and magnesium.' },
      { cat: 'superfoods', title: 'Sunflower Seeds Roasted (250g)', brand: 'NutriBD', price: 240, unit: 'pack', weight: 0.25, img: IMG.seeds, desc: 'Crunchy sunflower kernels for salads and smoothies.' },
      { cat: 'superfoods', title: 'Sajina Pata Powder (Moringa Leaf 200g)', brand: 'Ghorer Bazar', price: 360, unit: 'jar', weight: 0.2, img: IMG.herbal, desc: 'Shade-dried Bangladeshi moringa superfood leaf powder.' },
      { cat: 'superfoods', title: 'Ashwagandha Root Powder (200g)', brand: 'Herbal BD', price: 420, unit: 'jar', weight: 0.2, img: IMG.herbal, desc: 'Pure adaptogenic ashwagandha powder for vitality.' },
      { cat: 'superfoods', title: 'Rolled Oats Organic (1kg)', brand: 'NutriBD', price: 430, unit: 'jar', weight: 1, img: IMG.seeds, desc: 'Whole-grain rolled oats for heart-healthy breakfast.' },
      { cat: 'superfoods', title: 'Deshi Talmakhana & Katila Gum Mix (250g)', brand: 'Palli Organic', price: 320, unit: 'pack', weight: 0.25, img: IMG.seeds, desc: 'Traditional natural cooling superfood blend.' },

      // tea_coffee (10)
      { cat: 'tea_coffee', title: 'Sylhet Srimangal Gold Black Tea (500g)', brand: 'Sylhet Tea', price: 340, unit: 'pack', weight: 0.5, img: IMG.tea, desc: 'Strong, brisk BOP grade tea leaves from Srimangal gardens.' },
      { cat: 'tea_coffee', title: 'Organic Green Tea Loose Leaf (200g)', brand: 'Sylhet Tea', price: 390, unit: 'box', weight: 0.2, img: IMG.tea, desc: 'Antioxidant-rich whole leaf green tea from Panchagarh.' },
      { cat: 'tea_coffee', title: 'Tulsi Ginger Herbal Tea (100g)', brand: 'Herbal BD', price: 280, unit: 'box', weight: 0.1, img: IMG.tea, desc: 'Caffeine-free immunity boosting tulsi and dry ginger infusion.' },
      { cat: 'tea_coffee', title: 'Masala Chai Spice Tea Blend (250g)', brand: 'Sylhet Tea', price: 320, unit: 'pack', weight: 0.25, img: IMG.tea, desc: 'Black tea infused with cardamom, cloves, cinnamon, and ginger.' },
      { cat: 'tea_coffee', title: 'Bandarban Arabica Roast Coffee (250g)', brand: 'Hill Brew', price: 650, unit: 'pack', weight: 0.25, img: IMG.tea, desc: 'Single-origin medium roast coffee grown in Bandarban hills.' },
      { cat: 'tea_coffee', title: 'Instant Gold Coffee Jar (100g)', brand: 'Hill Brew', price: 480, unit: 'jar', weight: 0.1, img: IMG.tea, desc: 'Freeze-dried smooth aromatic instant coffee.' },
      { cat: 'tea_coffee', title: 'Butterfly Pea Blue Tea (Aparajita 50g)', brand: 'Herbal BD', price: 350, unit: 'jar', weight: 0.05, img: IMG.tea, desc: 'Sun-dried natural blue tea flowers.' },
      { cat: 'tea_coffee', title: 'Lemon Grass & Mint Detox Tea (100g)', brand: 'Herbal BD', price: 270, unit: 'box', weight: 0.1, img: IMG.tea, desc: 'Refreshing lemongrass and spearmint herbal blend.' },
      { cat: 'tea_coffee', title: 'Cinnamon & Clove Kashmiri Kahwa (150g)', brand: 'Spice Craft', price: 490, unit: 'box', weight: 0.15, img: IMG.tea, desc: 'Fragrant green tea with saffron, almonds, and warm spices.' },
      { cat: 'tea_coffee', title: 'Pure Cocoa Powder Unsweetened (250g)', brand: 'Hill Brew', price: 380, unit: 'jar', weight: 0.25, img: IMG.tea, desc: 'Rich natural cocoa powder for drinks and baking.' },

      // pickles (10)
      { cat: 'pickles', title: 'Rajshahi Mango Pickle (Aamer Achar 400g)', brand: 'Ghorer Bazar', price: 320, unit: 'jar', weight: 0.4, img: IMG.pickle, desc: 'Sun-cured Rajshahi green mango pickle in pure mustard oil.' },
      { cat: 'pickles', title: 'Deshi Olive Pickle (Jolpai Achar 400g)', brand: 'Ghorer Bazar', price: 290, unit: 'jar', weight: 0.4, img: IMG.pickle, desc: 'Tangy spicy Bangladeshi jolpai achar homemade style.' },
      { cat: 'pickles', title: 'Garlic & Chili Pickle (Rosun Morich 400g)', brand: 'Palli Organic', price: 350, unit: 'jar', weight: 0.4, img: IMG.pickle, desc: 'Whole deshi garlic cloves pickled with Naga chili and mustard.' },
      { cat: 'pickles', title: 'Sylheti Naga Morich Pickle (250g)', brand: 'Sylhet Spice', price: 310, unit: 'jar', weight: 0.25, img: IMG.pickle, desc: 'Fiery authentic Sylheti Naga chili pickle.' },
      { cat: 'pickles', title: 'Sweet & Sour Tamarind Chutney (Tetul 400g)', brand: 'Ghorer Bazar', price: 260, unit: 'jar', weight: 0.4, img: IMG.pickle, desc: 'Tangy tamarind chutney sweetened with date jaggery.' },
      { cat: 'pickles', title: 'Boroi (Jujube) Sweet Pickle (400g)', brand: 'Palli Organic', price: 280, unit: 'jar', weight: 0.4, img: IMG.pickle, desc: 'Nostalgic deshi boroi achar with roasted panch phoron.' },
      { cat: 'pickles', title: 'Chalta Pickle (Elephant Apple 400g)', brand: 'Gramin Agro', price: 295, unit: 'jar', weight: 0.4, img: IMG.pickle, desc: 'Traditional sweet and sour chalta pickle.' },
      { cat: 'pickles', title: 'Amla (Amloki) Honey Pickle (350g)', brand: 'Ghorer Bazar', price: 380, unit: 'jar', weight: 0.35, img: IMG.pickle, desc: 'Vitamin C rich amla preserved in raw honey and mild spices.' },
      { cat: 'pickles', title: 'Mixed Vegetable & Mango Achar (500g)', brand: 'Palli Organic', price: 340, unit: 'jar', weight: 0.5, img: IMG.pickle, desc: 'Crunchy carrot, cauliflower, and mango mixed pickle.' },
      { cat: 'pickles', title: 'Khejurer Gur Patali Jaggery (1kg)', brand: 'Jessore Gur', price: 420, unit: 'box', weight: 1, img: IMG.pickle, desc: 'Pure winter Jessore date palm jaggery (Patali Gur).' },

      // organic_care (10)
      { cat: 'organic_care', title: 'Herbal Onion & Kalojira Hair Oil (200ml)', brand: 'Herbal BD', price: 450, unit: 'bottle', weight: 0.2, img: IMG.herbal, desc: 'Cold-infused hair fall control oil with onion, black seed, and hibiscus.' },
      { cat: 'organic_care', title: 'Organic Shikakai & Reetha Hair Pack (250g)', brand: 'Herbal BD', price: 310, unit: 'jar', weight: 0.25, img: IMG.herbal, desc: '100% natural herbal cleanser for thick, shiny hair.' },
      { cat: 'organic_care', title: 'Pure Multani Mitti & Rose Powder (200g)', brand: 'Natures Drop', price: 240, unit: 'jar', weight: 0.2, img: IMG.herbal, desc: 'Oil-control natural clay face pack.' },
      { cat: 'organic_care', title: 'Sundarban Beeswax & Honey Lip Balm (15g)', brand: 'Ghorer Bazar', price: 180, unit: 'piece', weight: 0.05, img: IMG.herbal, desc: 'Nourishing chemical-free lip balm.' },
      { cat: 'organic_care', title: 'Neem & Tulsi Handmade Soap (3 Pack)', brand: 'Herbal BD', price: 360, unit: 'pack', weight: 0.3, img: IMG.herbal, desc: 'Cold-process antibacterial neem and tulsi bath bars.' },
      { cat: 'organic_care', title: 'Raw Shea Butter & Coconut Body Balm (150g)', brand: 'Natures Drop', price: 520, unit: 'jar', weight: 0.15, img: IMG.herbal, desc: 'Deep moisturizing natural body butter.' },
      { cat: 'organic_care', title: 'Pure Rose Water Toner (Golap Jol 200ml)', brand: 'Natures Drop', price: 250, unit: 'bottle', weight: 0.2, img: IMG.herbal, desc: 'Steam-distilled natural rose water mist.' },
      { cat: 'organic_care', title: 'Organic Henna (Mehedi Powder 200g)', brand: 'Herbal BD', price: 220, unit: 'pack', weight: 0.2, img: IMG.herbal, desc: 'Triple-sifted Rajasthani natural henna powder.' },
      { cat: 'organic_care', title: 'Turmeric & Sandalwood Ubtan (200g)', brand: 'Natures Drop', price: 340, unit: 'jar', weight: 0.2, img: IMG.herbal, desc: 'Traditional brightening bridal ubtan.' },
      { cat: 'organic_care', title: 'Castor Oil Cold-Pressed (200ml)', brand: 'Herbal BD', price: 330, unit: 'bottle', weight: 0.2, img: IMG.oil, desc: 'Pure hexane-free castor oil for hair and brows.' },

      // organic_combo (10)
      { cat: 'organic_combo', title: 'Ghorer Bazar Monthly Starter Combo', brand: 'Ghorer Bazar', price: 2450, unit: 'box', weight: 4, img: IMG.groceryCombo, desc: '1kg Sundarban Honey + 2L Ghani Mustard Oil + 500g Deshi Gawa Ghee.' },
      { cat: 'organic_combo', title: 'Immunity Booster Honey & Kalojira Combo', brand: 'Ghorer Bazar', price: 1650, unit: 'box', weight: 1.5, img: IMG.honey, desc: '1kg Kalojira Honey + 250ml Black Seed Oil + 500g Ajwa Dates.' },
      { cat: 'organic_combo', title: 'Ramadan & Sunnah Super Combo', brand: 'Al-Barakah', price: 2150, unit: 'box', weight: 2.5, img: IMG.dates, desc: '1kg Ajwa Dates + 1kg Mariam Dates + 500g Khalisha Honey + 500g Tukma.' },
      { cat: 'organic_combo', title: 'Diabetic Friendly Wellness Pack', brand: 'Palli Organic', price: 1490, unit: 'box', weight: 3, img: IMG.seeds, desc: '2kg Brown Rice + 500g Chia Seeds + 250g Isabgol + 200g Moringa Powder.' },
      { cat: 'organic_combo', title: 'Deshi Kitchen Spice Master Box (6 Items)', brand: 'Ghorer Bazar', price: 1180, unit: 'box', weight: 2, img: IMG.spices, desc: 'Turmeric, Chili, Cumin, Coriander, Garam Masala & Pink Salt.' },
      { cat: 'organic_combo', title: 'Nuts & Honey Energy Gift Box', brand: 'NutriBD', price: 1590, unit: 'box', weight: 1.5, img: IMG.nuts, desc: 'Almonds, Cashews, Pistachios, Walnuts & 500g Honey Nuts.' },
      { cat: 'organic_combo', title: 'Breakfast Oats & Seeds Combo', brand: 'NutriBD', price: 980, unit: 'box', weight: 2, img: IMG.seeds, desc: '1kg Rolled Oats + 500g Chia Seeds + 500g Golden Raisins.' },
      { cat: 'organic_combo', title: 'Winter Pitha & Gur Festival Combo', brand: 'Jessore Gur', price: 1320, unit: 'box', weight: 3, img: IMG.rice, desc: '2kg Binni/Chinigura Rice + 1kg Patali Gur + 500g Liquid Jaggery.' },
      { cat: 'organic_combo', title: 'Sylhet Tea & Achar Snack Combo', brand: 'Sylhet Tea', price: 890, unit: 'box', weight: 1.2, img: IMG.tea, desc: '500g Srimangal Tea + 400g Mango Pickle + 400g Jolpai Pickle.' },
      { cat: 'organic_combo', title: 'Pure Cooking Oil & Ghee Duo', brand: 'Sirajganj Dairy', price: 1950, unit: 'box', weight: 3, img: IMG.ghee, desc: '2L Kather Ghani Mustard Oil + 1kg Sirajganj Gawa Ghee.' },
    ],
  },

  // 2. Deshi Fashion & Lifestyle (10 categories x 10 products = 100)
  {
    presetKey: 'bd-fashion',
    defaultSubdomain: 'deshifashion',
    defaultThemeId: 'design-06',
    nicheLabel: 'Fashion & Boutique BD',
    name: 'Deshi Fashion House',
    primaryColor: '#111827',
    logo: IMG.panjabi,
    description:
      'Contemporary Bangladeshi fashion house offering handcrafted Panjabi, Tangail & Jamdani Sarees, Three-Piece Kurtis, Modest Borkas, Denim, and Leather Footwear.',
    banner: {
      title: 'Eid & Seasonal Couture 2026',
      subtitle: 'Handcrafted Panjabi, Jamdani & Boutique Wear',
      description:
        'Explore premium breathable cotton Panjabis, luxury Jamdani sarees, and modern modest wear tailored for Bangladesh.',
      buttonText: 'Explore Collection',
      buttonLink: '/products',
      showAnnouncement: true,
      announcementText:
        'New Festive Arrival: Up to 25% OFF on Panjabi & Jamdani Collection • Free Size Exchange Within 7 Days!',
      isSliding: true,
      announcementBgColor: '#111827',
      announcementTextColor: '#ffffff',
      images: [
        { public_id: 'seed/fash-banner-1', secure_url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1600&q=80' },
        { public_id: 'seed/fash-banner-2', secure_url: 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=1600&q=80' },
        { public_id: 'seed/fash-banner-3', secure_url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=1600&q=80' },
      ],
    },
    footer: {
      socialLinks: {
        facebook: 'https://facebook.com/masheco',
        youtube: 'https://youtube.com/@masheco',
        tiktok: 'https://tiktok.com/@masheco',
      },
      contactInfo: {
        email: 'deshifashion@masheco.com',
        phone: '+880 1800-223344',
        address: 'Road 11, Banani, Dhaka-1213, Bangladesh',
      },
      policies: {
        aboutUs: 'Deshi Fashion House blends traditional Bangladeshi heritage crafts with modern tailoring.',
        privacyPolicy: 'Your personal details and order history are kept completely confidential.',
        termsAndConditions: 'Nationwide cash on delivery with 7-day easy size exchange.',
        returnPolicy: 'Unworn garments with original tags can be exchanged or returned within 7 days.',
      },
      copyrightText: '© 2026 Deshi Fashion House. All rights reserved. Powered by MASH ECO.',
    },
    categories: [
      { id: 'panjabi', en: 'Panjabi & Kurta', bn: 'পাঞ্জাবি ও কুর্তা', img: IMG.panjabi },
      { id: 'saree', en: 'Saree & Jamdani', bn: 'শাড়ি ও জামদানি', img: IMG.saree },
      { id: 'threepiece', en: 'Three-Piece & Kurti', bn: 'থ্রি-পিস ও কুর্তি', img: IMG.kurti },
      { id: 'borka_hijab', en: 'Borka & Hijab', bn: 'বোরকা ও হিজাব', img: IMG.hijab },
      { id: 'mens_shirts', en: 'Men’s Casual Shirts', bn: 'শার্ট ও পোলো', img: IMG.shirt },
      { id: 'denim', en: 'Denim & Chinos', bn: 'ডেনিম ও প্যান্ট', img: IMG.denim },
      { id: 'footwear', en: 'Footwear & Sandals', bn: 'জুতা ও স্যান্ডেল', img: IMG.shoes },
      { id: 'watches', en: 'Watches & Accessories', bn: 'ঘড়ি ও এক্সেসরিজ', img: IMG.watch },
      { id: 'bags_wallets', en: 'Bags & Leather Wallets', bn: 'ব্যাগ ও ওয়ালেট', img: IMG.bag },
      { id: 'attar_perfume', en: 'Attar & Fragrances', bn: 'আতর ও পারফিউম', img: IMG.perfume },
    ],
    products: [
      // panjabi (10)
      { cat: 'panjabi', title: 'Royal Egyptian Cotton Embroidered Panjabi - White', brand: 'Deshi Loom', price: 2450, unit: 'piece', weight: 0.4, img: IMG.panjabi, desc: 'Breathable 100% Egyptian cotton Panjabi with subtle collar embroidery.' },
      { cat: 'panjabi', title: 'Kabloi Silk Festive Panjabi - Navy Blue', brand: 'Deshi Loom', price: 3250, unit: 'piece', weight: 0.45, img: IMG.panjabi, desc: 'Rich Kabloi silk Panjabi tailored for weddings and Eid.' },
      { cat: 'panjabi', title: 'Classic Slim-Fit Black Cotton Panjabi', brand: 'Aarong Style', price: 1850, unit: 'piece', weight: 0.35, img: IMG.panjabi, desc: 'Minimalist jet-black cotton Panjabi for everyday comfort.' },
      { cat: 'panjabi', title: 'Handloom Khadi Panjabi - Olive Green', brand: 'Deshi Loom', price: 1690, unit: 'piece', weight: 0.4, img: IMG.panjabi, desc: 'Authentic Comilla Khadi handloom Panjabi.' },
      { cat: 'panjabi', title: 'Premium Jacquard Semi-Long Panjabi - Maroon', brand: 'Nawab', price: 2890, unit: 'piece', weight: 0.45, img: IMG.panjabi, desc: 'Textured jacquard weave Panjabi with snap metal buttons.' },
      { cat: 'panjabi', title: 'Panjabi & Mujib Coat Combo Set - Charcoal', brand: 'Nawab', price: 3950, unit: 'set', weight: 0.8, img: IMG.panjabi, desc: 'Tailored cotton Panjabi paired with classic sleeveless waist coat.' },
      { cat: 'panjabi', title: 'Chikankari Work Eid Panjabi - Sky Blue', brand: 'Deshi Loom', price: 2650, unit: 'piece', weight: 0.4, img: IMG.panjabi, desc: 'Intricate Lucknow-style Chikankari embroidery on soft cotton.' },
      { cat: 'panjabi', title: 'Linen Blend Summer Kurta - Beige', brand: 'Urban Deshi', price: 1550, unit: 'piece', weight: 0.3, img: IMG.panjabi, desc: 'Ultra-lightweight linen kurta for hot summer days.' },
      { cat: 'panjabi', title: 'Royal Sherwani Style Koti Panjabi - Cream', brand: 'Nawab', price: 4450, unit: 'set', weight: 0.9, img: IMG.panjabi, desc: 'Groom-special embroidered Panjabi with matching Koti.' },
      { cat: 'panjabi', title: 'Kids Festive Cotton Panjabi & Pajama Set', brand: 'Deshi Loom', price: 1250, unit: 'set', weight: 0.25, img: IMG.panjabi, desc: 'Soft breathable cotton Panjabi set for boys.' },

      // saree (10)
      { cat: 'saree', title: 'Dhakai Half-Silk Jamdani Saree - Emerald', brand: 'Sonargaon Loom', price: 4850, unit: 'piece', weight: 0.6, img: IMG.saree, desc: 'Handwoven 84-count Dhakai Jamdani saree with golden zari motif.' },
      { cat: 'saree', title: 'Tangail Handloom Cotton Taant Saree - Red & White', brand: 'Tangail Heritage', price: 1650, unit: 'piece', weight: 0.5, img: IMG.saree, desc: 'Traditional crisp Tangail Taant saree for Boishakh & Puja.' },
      { cat: 'saree', title: 'Rajshahi Pure Silk Printed Saree - Royal Blue', brand: 'Padma Silk', price: 5900, unit: 'piece', weight: 0.55, img: IMG.saree, desc: 'Authentic Rajshahi mulberry silk saree with matching blouse piece.' },
      { cat: 'saree', title: 'Katan Banarasi Bridal Saree - Crimson Gold', brand: 'Zari House', price: 6800, unit: 'piece', weight: 0.8, img: IMG.saree, desc: 'Rich bridal Katan saree with intricate pallu border.' },
      { cat: 'saree', title: 'Monipuri Handloom Saree - Teal', brand: 'Sylhet Weave', price: 2250, unit: 'piece', weight: 0.5, img: IMG.saree, desc: 'Signature Sylheti Monipuri temple-border cotton saree.' },
      { cat: 'saree', title: 'Soft Muslin Jamdani Saree - Peach', brand: 'Sonargaon Loom', price: 7500, unit: 'piece', weight: 0.45, img: IMG.saree, desc: 'Feather-light muslin Jamdani crafted by master weavers.' },
      { cat: 'saree', title: 'Block Printed Soft Cotton Saree - Mustard', brand: 'Tangail Heritage', price: 1450, unit: 'piece', weight: 0.45, img: IMG.saree, desc: 'Everyday comfortable hand-block cotton saree.' },
      { cat: 'saree', title: 'Georgette Party Sequence Saree - Black', brand: 'Zari House', price: 3650, unit: 'piece', weight: 0.65, img: IMG.saree, desc: 'Modern shimmer sequence georgette saree for evening events.' },
      { cat: 'saree', title: 'Sirajganj Handloom Check Saree - Indigo', brand: 'Tangail Heritage', price: 1350, unit: 'piece', weight: 0.5, img: IMG.saree, desc: 'Classic indigo-dyed cotton saree.' },
      { cat: 'saree', title: 'Mirpur Benarasi Organza Saree - Pastel Pink', brand: 'Zari House', price: 4200, unit: 'piece', weight: 0.5, img: IMG.saree, desc: 'Lightweight organza saree with floral zari weave.' },

      // threepiece (10)
      { cat: 'threepiece', title: 'Boutique Embroidered Lawn Three-Piece - Mint', brand: 'Deshi Couture', price: 2350, unit: 'set', weight: 0.6, img: IMG.kurti, desc: 'Unstitched/ready premium Swiss lawn three-piece with chiffon dupatta.' },
      { cat: 'threepiece', title: 'Aari Work Cotton Kurti - Off White', brand: 'Deshi Couture', price: 1450, unit: 'piece', weight: 0.3, img: IMG.kurti, desc: 'Casual single cotton kurti with delicate thread embroidery.' },
      { cat: 'threepiece', title: 'Festive Organza Salwar Kameez Set - Lavender', brand: 'Zari House', price: 3450, unit: 'set', weight: 0.7, img: IMG.kurti, desc: '3-piece party wear with heavily embroidered organza orna.' },
      { cat: 'threepiece', title: 'Block Print Cotton Three-Piece - Mustard', brand: 'Tangail Heritage', price: 1750, unit: 'set', weight: 0.55, img: IMG.kurti, desc: 'Soft pure cotton kameez, salwar, and matching cotton orna.' },
      { cat: 'threepiece', title: 'Chikankari Ready-to-Wear Kurti - Rose Pink', brand: 'Deshi Couture', price: 1890, unit: 'piece', weight: 0.35, img: IMG.kurti, desc: 'Breathable summer cotton Chikankari kurti.' },
      { cat: 'threepiece', title: 'Karchupi Work Silk Three-Piece - Emerald', brand: 'Zari House', price: 4250, unit: 'set', weight: 0.75, img: IMG.kurti, desc: 'Hand-embellished Karchupi party wear suit.' },
      { cat: 'threepiece', title: 'Printed Linen Two-Piece Co-Ord Set', brand: 'Urban Deshi', price: 1650, unit: 'set', weight: 0.45, img: IMG.kurti, desc: 'Modern matching tunic and wide-leg palazzo set.' },
      { cat: 'threepiece', title: 'Jamdani Motif Cotton Kurti - Maroon', brand: 'Sonargaon Loom', price: 1950, unit: 'piece', weight: 0.35, img: IMG.kurti, desc: 'Heritage Jamdani weave single kurti.' },
      { cat: 'threepiece', title: 'Velvet Winter Three-Piece - Wine Red', brand: 'Deshi Couture', price: 3850, unit: 'set', weight: 0.9, img: IMG.kurti, desc: 'Plush micro-velvet kameez with embroidered shawl.' },
      { cat: 'threepiece', title: 'Tie-Dye Boutique Three-Piece - Sky', brand: 'Tangail Heritage', price: 1590, unit: 'set', weight: 0.5, img: IMG.kurti, desc: 'Artisanal hand tie-dye cotton three-piece.' },

      // borka_hijab (10)
      { cat: 'borka_hijab', title: 'Dubai Cherry Georgette Stone Borka - Black', brand: 'Poshak Hart', price: 2450, unit: 'set', weight: 0.65, img: IMG.hijab, desc: 'Original Dubai cherry fabric abaya borka with matching hijab.' },
      { cat: 'borka_hijab', title: 'Koti Style Two-Layer Abaya Set - Olive', brand: 'Poshak Hart', price: 2850, unit: 'set', weight: 0.7, img: IMG.hijab, desc: 'Modest inner gown with flowing kimono-style koti.' },
      { cat: 'borka_hijab', title: 'Embroidery Sleeve Zoom Fabric Borka - Navy', brand: 'Poshak Hart', price: 2150, unit: 'piece', weight: 0.6, img: IMG.hijab, desc: 'Breathable zoom fabric abaya with floral cuff embroidery.' },
      { cat: 'borka_hijab', title: 'Butterfly Kaftan Abaya - Dusty Mauve', brand: 'Modest BD', price: 2300, unit: 'piece', weight: 0.55, img: IMG.hijab, desc: 'Loose-fit graceful butterfly kaftan.' },
      { cat: 'borka_hijab', title: 'Premium Malai Silk Hijab (3-Pack Combo)', brand: 'Modest BD', price: 890, unit: 'pack', weight: 0.35, img: IMG.hijab, desc: 'Soft non-slip Malai silk hijabs in neutral tones.' },
      { cat: 'borka_hijab', title: 'Crinkle Cotton Summer Hijab - Beige', brand: 'Modest BD', price: 320, unit: 'piece', weight: 0.15, img: IMG.hijab, desc: 'No-iron breathable crinkle cotton hijab.' },
      { cat: 'borka_hijab', title: 'Long Khimar & Skirt Prayer Set - Ash', brand: 'Poshak Hart', price: 1850, unit: 'set', weight: 0.6, img: IMG.hijab, desc: 'Full-coverage modest khimar with elastic waist skirt.' },
      { cat: 'borka_hijab', title: 'Nida Fabric Minimalist Pleated Abaya', brand: 'Poshak Hart', price: 2650, unit: 'piece', weight: 0.6, img: IMG.hijab, desc: 'Korean Nida fabric with delicate front pleats.' },
      { cat: 'borka_hijab', title: 'Magnetic Hijab Pin & Underscarf Set', brand: 'Modest BD', price: 450, unit: 'set', weight: 0.1, img: IMG.hijab, desc: '4 snag-free magnetic pins with cotton ninja inner cap.' },
      { cat: 'borka_hijab', title: 'Formal Pearl-Trimmed Gown Borka - Emerald', brand: 'Poshak Hart', price: 2950, unit: 'piece', weight: 0.65, img: IMG.hijab, desc: 'Elegant pearl-embellished party abaya.' },

      // mens_shirts (10)
      { cat: 'mens_shirts', title: 'Oxford Button-Down Cotton Shirt - White', brand: 'Urban Deshi', price: 1290, unit: 'piece', weight: 0.3, img: IMG.shirt, desc: 'Tailored 100% cotton Oxford shirt for office and casual wear.' },
      { cat: 'mens_shirts', title: 'Export Quality Pique Polo T-Shirt - Navy', brand: 'Urban Deshi', price: 790, unit: 'piece', weight: 0.25, img: IMG.shirt, desc: '220 GSM combed cotton pique polo with rib collar.' },
      { cat: 'mens_shirts', title: 'Cuban Collar Printed Summer Shirt', brand: 'Dhaka Drip', price: 1150, unit: 'piece', weight: 0.25, img: IMG.shirt, desc: 'Relaxed fit viscose-cotton resort shirt.' },
      { cat: 'mens_shirts', title: 'Checkered Flannel Overshirt - Charcoal', brand: 'Urban Deshi', price: 1490, unit: 'piece', weight: 0.4, img: IMG.shirt, desc: 'Soft brushed cotton check shirt.' },
      { cat: 'mens_shirts', title: 'Heavyweight 240 GSM Oversized Drop-Shoulder Tee', brand: 'Dhaka Drip', price: 690, unit: 'piece', weight: 0.28, img: IMG.shirt, desc: 'Streetwear boxy fit pure cotton tee.' },
      { cat: 'mens_shirts', title: 'Formal Executive Dress Shirt - Ice Blue', brand: 'Nawab', price: 1550, unit: 'piece', weight: 0.3, img: IMG.shirt, desc: 'Wrinkle-resistant twill formal shirt.' },
      { cat: 'mens_shirts', title: 'Mandarin Collar Linen Casual Shirt - Olive', brand: 'Urban Deshi', price: 1350, unit: 'piece', weight: 0.28, img: IMG.shirt, desc: 'Breathable cotton-linen blend Chinese collar shirt.' },
      { cat: 'mens_shirts', title: 'Classic Solid Cotton Crewneck Tee (3-Pack)', brand: 'Dhaka Drip', price: 1190, unit: 'pack', weight: 0.6, img: IMG.shirt, desc: 'Black, White & Navy 180 GSM everyday t-shirts.' },
      { cat: 'mens_shirts', title: 'Denim Wash Chambray Casual Shirt', brand: 'Urban Deshi', price: 1450, unit: 'piece', weight: 0.35, img: IMG.shirt, desc: 'Soft enzyme-washed chambray shirt.' },
      { cat: 'mens_shirts', title: 'Striped Knit Polo Shirt - Cream', brand: 'Dhaka Drip', price: 1290, unit: 'piece', weight: 0.3, img: IMG.shirt, desc: 'Retro-inspired breathable knit polo.' },

      // denim (10)
      { cat: 'denim', title: 'Stretch Slim-Fit Dark Indigo Jeans', brand: 'Urban Deshi', price: 1650, unit: 'piece', weight: 0.55, img: IMG.denim, desc: 'Export-grade 98% cotton 2% elastane stretch denim.' },
      { cat: 'denim', title: 'Relaxed Baggy Fit Cargo Trousers - Olive', brand: 'Dhaka Drip', price: 1590, unit: 'piece', weight: 0.5, img: IMG.denim, desc: 'Multi-pocket utility cotton twill cargos.' },
      { cat: 'denim', title: 'Classic Khaki Stretch Chino Pants', brand: 'Urban Deshi', price: 1390, unit: 'piece', weight: 0.45, img: IMG.denim, desc: 'Smart-casual tapered khaki chinos.' },
      { cat: 'denim', title: 'Jet Black Skinny Stretch Jeans', brand: 'Dhaka Drip', price: 1550, unit: 'piece', weight: 0.55, img: IMG.denim, desc: 'Color-lock reactive-dyed black denim.' },
      { cat: 'denim', title: 'Light Wash Vintage Straight Jeans', brand: 'Urban Deshi', price: 1750, unit: 'piece', weight: 0.6, img: IMG.denim, desc: 'Stone-washed 90s straight cut denim.' },
      { cat: 'denim', title: 'Formal Pleated Office Trousers - Charcoal', brand: 'Nawab', price: 1690, unit: 'piece', weight: 0.4, img: IMG.denim, desc: 'Tailored comfort-waist formal pants.' },
      { cat: 'denim', title: 'Fleece Jogger Sweatpants - Heather Gray', brand: 'Dhaka Drip', price: 1050, unit: 'piece', weight: 0.45, img: IMG.denim, desc: 'Soft brushed fleece joggers for gym and travel.' },
      { cat: 'denim', title: 'Women’s High-Waist Wide-Leg Denim', brand: 'Deshi Couture', price: 1790, unit: 'piece', weight: 0.55, img: IMG.denim, desc: 'Flattering high-rise wide leg jeans.' },
      { cat: 'denim', title: 'Cotton Gabardine Casual Pants - Navy', brand: 'Urban Deshi', price: 1290, unit: 'piece', weight: 0.45, img: IMG.denim, desc: 'Everyday stretch gabardine pants.' },
      { cat: 'denim', title: 'Summer Cotton Twill Shorts (2-Pack)', brand: 'Dhaka Drip', price: 990, unit: 'pack', weight: 0.4, img: IMG.denim, desc: 'Knee-length breathable cotton shorts.' },

      // footwear (10)
      { cat: 'footwear', title: 'Genuine Leather Oxford Dress Shoes - Black', brand: 'Bhairab Craft', price: 2950, unit: 'pair', weight: 0.85, img: IMG.shoes, desc: 'Handcrafted full-grain Bangladeshi cowhide leather Oxfords.' },
      { cat: 'footwear', title: 'Suede Penny Loafers - Tan Brown', brand: 'Bhairab Craft', price: 2450, unit: 'pair', weight: 0.75, img: IMG.shoes, desc: 'Cushioned slip-on suede loafers for Panjabi and chinos.' },
      { cat: 'footwear', title: 'Urban Chunky White Sneakers', brand: 'Dhaka Drip', price: 2150, unit: 'pair', weight: 0.8, img: IMG.shoes, desc: 'Lightweight EVA sole everyday street sneakers.' },
      { cat: 'footwear', title: 'Traditional Leather Nagra Shoe - Maroon', brand: 'Bhairab Craft', price: 1850, unit: 'pair', weight: 0.65, img: IMG.shoes, desc: 'Classic Eid & wedding Nagra crafted in Old Dhaka.' },
      { cat: 'footwear', title: 'Breathable Mesh Running Shoes - Navy', brand: 'ActiveBD', price: 2290, unit: 'pair', weight: 0.7, img: IMG.shoes, desc: 'Shock-absorbing sports trainers for walking and running.' },
      { cat: 'footwear', title: 'Men’s Genuine Leather Slide Sandals', brand: 'Bhairab Craft', price: 1250, unit: 'pair', weight: 0.55, img: IMG.shoes, desc: 'Soft padded leather strap sandals.' },
      { cat: 'footwear', title: 'Women’s Embellished Block Heel Sandals', brand: 'Deshi Couture', price: 1690, unit: 'pair', weight: 0.6, img: IMG.shoes, desc: 'Comfortable 2-inch block heels for saree and festive wear.' },
      { cat: 'footwear', title: 'Chelsea Leather Boots - Dark Brown', brand: 'Bhairab Craft', price: 3650, unit: 'pair', weight: 1.0, img: IMG.shoes, desc: 'Classic elastic-gusset genuine leather boots.' },
      { cat: 'footwear', title: 'Women’s Cushioned Flat Kolhapuri Sandals', brand: 'Deshi Couture', price: 950, unit: 'pair', weight: 0.4, img: IMG.shoes, desc: 'Artisanal ethnic flats with memory foam sole.' },
      { cat: 'footwear', title: 'Canvas Low-Top Everyday Sneakers - Black', brand: 'Dhaka Drip', price: 1350, unit: 'pair', weight: 0.65, img: IMG.shoes, desc: 'Durable vulcanized rubber sole canvas shoes.' },

      // watches (10)
      { cat: 'watches', title: 'Minimalist Chronograph Leather Strap Watch', brand: 'TimeCraft BD', price: 2450, unit: 'piece', weight: 0.2, img: IMG.watch, desc: 'Japanese quartz movement with genuine leather strap.' },
      { cat: 'watches', title: 'Stainless Steel Mesh Dress Watch - Silver', brand: 'TimeCraft BD', price: 2850, unit: 'piece', weight: 0.22, img: IMG.watch, desc: 'Ultra-slim stainless steel Milanese strap watch.' },
      { cat: 'watches', title: 'Women’s Rose Gold Bracelet Watch', brand: 'Deshi Couture', price: 2250, unit: 'piece', weight: 0.18, img: IMG.watch, desc: 'Elegant mother-of-pearl dial wristwatch.' },
      { cat: 'watches', title: 'Polarized Wayfarer UV400 Sunglasses', brand: 'Dhaka Drip', price: 890, unit: 'piece', weight: 0.1, img: IMG.watch, desc: 'Anti-glare polarized lenses with hard case.' },
      { cat: 'watches', title: 'Classic Aviator Metal Frame Sunglasses', brand: 'Urban Deshi', price: 950, unit: 'piece', weight: 0.1, img: IMG.watch, desc: 'Lightweight UV400 protection aviators.' },
      { cat: 'watches', title: 'Reversible Genuine Leather Belt', brand: 'Bhairab Craft', price: 1150, unit: 'piece', weight: 0.25, img: IMG.watch, desc: 'Black & Brown 2-in-1 formal cowhide leather belt.' },
      { cat: 'watches', title: 'Luxury Cufflinks & Tie Pin Gift Box', brand: 'Nawab', price: 1290, unit: 'box', weight: 0.2, img: IMG.watch, desc: 'Brushed metal cufflinks, tie clip, and pocket square set.' },
      { cat: 'watches', title: 'Oxidized Silver Jhumka & Bangle Set', brand: 'Deshi Couture', price: 750, unit: 'set', weight: 0.15, img: IMG.watch, desc: 'Traditional handcrafted oxidized ethnic jewelry.' },
      { cat: 'watches', title: 'Digital Sports Water-Resistant Watch', brand: 'ActiveBD', price: 1450, unit: 'piece', weight: 0.18, img: IMG.watch, desc: '5ATM waterproof stopwatch & backlight sports watch.' },
      { cat: 'watches', title: 'Silk Jacquard Formal Necktie & Hanky', brand: 'Nawab', price: 850, unit: 'set', weight: 0.15, img: IMG.watch, desc: 'Micro-woven formal necktie in presentation box.' },

      // bags_wallets (10)
      { cat: 'bags_wallets', title: 'Structured Faux-Leather Tote Handbag - Black', brand: 'Poshak Hart', price: 1950, unit: 'piece', weight: 0.65, img: IMG.bag, desc: 'Spacious work & university tote bag with zip closure.' },
      { cat: 'bags_wallets', title: 'Quilted Crossbody Sling Bag - Cream', brand: 'Deshi Couture', price: 1450, unit: 'piece', weight: 0.4, img: IMG.bag, desc: 'Chain-strap quilted shoulder bag.' },
      { cat: 'bags_wallets', title: 'Full-Grain Leather Bi-Fold Men’s Wallet', brand: 'Bhairab Craft', price: 1050, unit: 'piece', weight: 0.15, img: IMG.bag, desc: 'RFID-blocking genuine Bangladeshi leather wallet.' },
      { cat: 'bags_wallets', title: 'Waterproof Laptop Backpack (15.6 inch)', brand: 'Urban Deshi', price: 2150, unit: 'piece', weight: 0.75, img: IMG.bag, desc: 'Padded USB-port commuter backpack.' },
      { cat: 'bags_wallets', title: 'Genuine Leather Executive Office Messenger Bag', brand: 'Bhairab Craft', price: 3850, unit: 'piece', weight: 1.1, img: IMG.bag, desc: 'Handcrafted vintage leather briefcase for laptops and files.' },
      { cat: 'bags_wallets', title: 'Bridal Embroidered Potli Clutch Bag', brand: 'Zari House', price: 1150, unit: 'piece', weight: 0.25, img: IMG.bag, desc: 'Pearl-handle festive potli pouch.' },
      { cat: 'bags_wallets', title: 'Canvas Weekender Travel Duffel Bag', brand: 'Urban Deshi', price: 2450, unit: 'piece', weight: 0.9, img: IMG.bag, desc: 'Cabin-size overnight travel bag.' },
      { cat: 'bags_wallets', title: 'Slim Leather Cardholder & Key Organizer', brand: 'Bhairab Craft', price: 690, unit: 'piece', weight: 0.1, img: IMG.bag, desc: 'Minimalist 6-slot genuine leather cardholder.' },
      { cat: 'bags_wallets', title: 'Women’s 3-in-1 Handbag, Sling & Pouch Combo', brand: 'Deshi Couture', price: 2290, unit: 'set', weight: 0.85, img: IMG.bag, desc: 'Coordinated everyday 3-piece bag set.' },
      { cat: 'bags_wallets', title: 'Anti-Theft Crossbody Chest Bag', brand: 'Dhaka Drip', price: 1190, unit: 'piece', weight: 0.35, img: IMG.bag, desc: 'Compact water-repellent travel sling.' },

      // attar_perfume (10)
      { cat: 'attar_perfume', title: 'Royal Oud Wood Concentrated Attar (12ml)', brand: 'Al-Haramain BD', price: 950, unit: 'bottle', weight: 0.1, img: IMG.perfume, desc: 'Long-lasting alcohol-free Arabian Oud oil.' },
      { cat: 'attar_perfume', title: 'Ameer Al Oud Luxury Attar (12ml)', brand: 'Al-Haramain BD', price: 780, unit: 'bottle', weight: 0.1, img: IMG.perfume, desc: 'Warm woody vanilla attar ideal for Jummah and Eid.' },
      { cat: 'attar_perfume', title: 'Kasturi Musk & Amber Attar (6ml)', brand: 'Sunnah Scents', price: 650, unit: 'bottle', weight: 0.08, img: IMG.perfume, desc: 'Rich classic musk blend with 12-hour projection.' },
      { cat: 'attar_perfume', title: 'Noir Extreme Eau De Parfum (100ml)', brand: 'Dhaka Scents', price: 2150, unit: 'bottle', weight: 0.35, img: IMG.perfume, desc: 'Sophisticated spicy amber EDP for men.' },
      { cat: 'attar_perfume', title: 'Floral Blossom Women’s EDP (100ml)', brand: 'Dhaka Scents', price: 1950, unit: 'bottle', weight: 0.35, img: IMG.perfume, desc: 'Fresh jasmine, rose, and white musk perfume.' },
      { cat: 'attar_perfume', title: 'White Oud & Bergamot Roll-On (12ml)', brand: 'Sunnah Scents', price: 590, unit: 'bottle', weight: 0.1, img: IMG.perfume, desc: 'Crisp modern citrus-oud daily attar.' },
      { cat: 'attar_perfume', title: 'Discovery 5-Piece Attar Gift Box (5x6ml)', brand: 'Al-Haramain BD', price: 1450, unit: 'box', weight: 0.25, img: IMG.perfume, desc: 'Royal Oud, Sultan, White Musk, Black Stone & Rose.' },
      { cat: 'attar_perfume', title: 'Blue Ocean Fresh EDP for Men (50ml)', brand: 'Dhaka Scents', price: 1350, unit: 'bottle', weight: 0.25, img: IMG.perfume, desc: 'Aquatic summer fragrance.' },
      { cat: 'attar_perfume', title: 'Bakhoor Oud Home Incense Tablets (40g)', brand: 'Sunnah Scents', price: 550, unit: 'jar', weight: 0.15, img: IMG.perfume, desc: 'Fragrant Arabian bakhoor chips for home ambiance.' },
      { cat: 'attar_perfume', title: 'Sandalwood & Saffron Attar (12ml)', brand: 'Al-Haramain BD', price: 890, unit: 'bottle', weight: 0.1, img: IMG.perfume, desc: 'Creamy Mysore sandalwood infused with saffron.' },
    ],
  },

  // 3. BD Gadgets & Mobile Accessories (10 categories x 10 products = 100)
  {
    presetKey: 'bd-gadgets',
    defaultSubdomain: 'bdgadgets',
    defaultThemeId: 'design-03',
    nicheLabel: 'Gadgets & Accessories BD',
    name: 'BD Gadgets Hub',
    primaryColor: '#0284c7',
    logo: IMG.earbuds,
    description:
      'Bangladesh’s favorite smart gadgets & mobile accessories store — TWS earbuds, AMOLED smartwatches, fast GaN chargers, power banks, and gaming gear with 7-day replacement.',
    banner: {
      title: 'Smart Gadgets & Tech Essentials',
      subtitle: 'Official TWS, AMOLED Watches & Fast Chargers',
      description:
        'Upgrade your daily tech with authentic Anker, Baseus, Amazfit, Xiaomi, and Haylou accessories delivered across Bangladesh.',
      buttonText: 'Shop Gadgets',
      buttonLink: '/products',
      showAnnouncement: true,
      announcementText:
        'Dhaka Same-Day Express Delivery • Official Brand Warranty & 7-Day Instant Replacement Guarantee!',
      isSliding: true,
      announcementBgColor: '#0f172a',
      announcementTextColor: '#ffffff',
      images: [
        { public_id: 'seed/gad-banner-1', secure_url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=1600&q=80' },
        { public_id: 'seed/gad-banner-2', secure_url: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=1600&q=80' },
        { public_id: 'seed/gad-banner-3', secure_url: 'https://images.unsplash.com/photo-1593693846848-45d4c34303ca?w=1600&q=80' },
      ],
    },
    footer: {
      socialLinks: {
        facebook: 'https://facebook.com/masheco',
        youtube: 'https://youtube.com/@masheco',
        tiktok: 'https://tiktok.com/@masheco',
      },
      contactInfo: {
        email: 'bdgadgets@masheco.com',
        phone: '+880 1900-334455',
        address: 'Level 5, Bashundhara City Shopping Complex, Dhaka-1215',
      },
      policies: {
        aboutUs: 'BD Gadgets Hub supplies 100% genuine mobile accessories, wearables, and desk setup tech across Bangladesh.',
        privacyPolicy: 'All customer data and warranty serial records are securely encrypted.',
        termsAndConditions: 'Includes official 6–12 month warranty on eligible electronic accessories.',
        returnPolicy: '7-day instant replacement for any manufacturing defect.',
      },
      copyrightText: '© 2026 BD Gadgets Hub. All rights reserved. Powered by MASH ECO.',
    },
    categories: [
      { id: 'tws', en: 'TWS & Earbuds', bn: 'ইয়ারবাডস', img: IMG.earbuds },
      { id: 'smartwatches', en: 'Smartwatches', bn: 'স্মার্টওয়াচ', img: IMG.smartwatch },
      { id: 'powerbanks', en: 'Power Banks & Chargers', bn: 'পাওয়ার ব্যাংক ও চার্জার', img: IMG.powerbank },
      { id: 'headphones', en: 'Neckbands & Headphones', bn: 'নেকব্যান্ড ও হেডফোন', img: IMG.headphone },
      { id: 'cases', en: 'Phone Cases & Protectors', bn: 'ফোন কেস ও গ্লাস', img: IMG.phonecase },
      { id: 'gaming', en: 'Gaming Accessories', bn: 'গেমিং এক্সেসরিজ', img: IMG.gaming },
      { id: 'deskgear', en: 'Laptop & Desk Gear', bn: 'ল্যাপটপ ও ডেস্ক গিয়ার', img: IMG.desk },
      { id: 'smarthome', en: 'Smart Home & Lights', bn: 'স্মার্ট হোম ও লাইট', img: IMG.smarthome },
      { id: 'cables', en: 'Cables & USB Hubs', bn: 'ক্যাবল ও হাব', img: IMG.cable },
      { id: 'speakers', en: 'Bluetooth Speakers', bn: 'ব্লুটুথ স্পিকার', img: IMG.speaker },
    ],
    products: [
      // tws (10)
      { cat: 'tws', title: 'Soundcore R50i NC ANC Earbuds', brand: 'Anker', price: 2450, unit: 'box', weight: 0.15, img: IMG.earbuds, desc: '42dB Active Noise Cancellation with 45h battery and big bass.' },
      { cat: 'tws', title: 'QCY HT05 MeloBuds ANC TWS', brand: 'QCY', price: 2290, unit: 'box', weight: 0.15, img: IMG.earbuds, desc: '6-mic ENC crystal call quality with 40dB hybrid ANC.' },
      { cat: 'tws', title: 'Redmi Buds 5 Global Edition', brand: 'Xiaomi', price: 3150, unit: 'box', weight: 0.15, img: IMG.earbuds, desc: '46dB ANC, dual-device pairing, and 40h total playback.' },
      { cat: 'tws', title: 'Baseus Bowie WM02 Compact TWS', brand: 'Baseus', price: 1490, unit: 'box', weight: 0.12, img: IMG.earbuds, desc: 'Ultra-compact bean earbuds with 60ms low-latency mode.' },
      { cat: 'tws', title: 'Oraimo FreePods 4 ANC', brand: 'Oraimo', price: 2350, unit: 'box', weight: 0.15, img: IMG.earbuds, desc: 'Deep HavyBass tuning with sliding charging case.' },
      { cat: 'tws', title: 'SoundPEATS Air4 Pro Adaptive ANC', brand: 'SoundPEATS', price: 4650, unit: 'box', weight: 0.16, img: IMG.earbuds, desc: 'Qualcomm aptX Lossless audio with multipoint connection.' },
      { cat: 'tws', title: 'Realme Buds T300 30dB ANC', brand: 'Realme', price: 2790, unit: 'box', weight: 0.15, img: IMG.earbuds, desc: '12.4mm dynamic bass driver with 360° spatial audio.' },
      { cat: 'tws', title: 'Haylou MoriPods ANC Wireless', brand: 'Haylou', price: 2190, unit: 'box', weight: 0.14, img: IMG.earbuds, desc: 'Lightweight stem earbuds with Bluetooth 5.2.' },
      { cat: 'tws', title: 'JBL Wave Beam True Wireless', brand: 'JBL', price: 4200, unit: 'box', weight: 0.18, img: IMG.earbuds, desc: 'IP54 dust & splash resistant with JBL Deep Bass.' },
      { cat: 'tws', title: 'Anker Soundcore Liberty 4 NC', brand: 'Anker', price: 7900, unit: 'box', weight: 0.2, img: IMG.earbuds, desc: 'Flagship 98.5% noise reduction with LDAC Hi-Res audio.' },

      // smartwatches (10)
      { cat: 'smartwatches', title: 'Amazfit GTR Mini AMOLED Watch', brand: 'Amazfit', price: 9800, unit: 'box', weight: 0.2, img: IMG.smartwatch, desc: '14-day battery, built-in 5-satellite GPS, and stainless steel bezel.' },
      { cat: 'smartwatches', title: 'Kieslect Kr2 Calling Smartwatch', brand: 'Kieslect', price: 5450, unit: 'box', weight: 0.2, img: IMG.smartwatch, desc: 'Dual-core 60fps AMOLED display with Bluetooth calling.' },
      { cat: 'smartwatches', title: 'Haylou Solar Plus RT3 AMOLED', brand: 'Haylou', price: 3850, unit: 'box', weight: 0.18, img: IMG.smartwatch, desc: '1.43-inch crisp AMOLED screen with rotating crown.' },
      { cat: 'smartwatches', title: 'Redmi Watch 4 HyperOS Edition', brand: 'Xiaomi', price: 8450, unit: 'box', weight: 0.22, img: IMG.smartwatch, desc: '1.97-inch aluminum alloy frame with 20-day battery.' },
      { cat: 'smartwatches', title: 'Colmi P71 Voice Calling Watch', brand: 'Colmi', price: 1850, unit: 'box', weight: 0.15, img: IMG.smartwatch, desc: 'Budget 1.9-inch HD calling watch with IP68 rating.' },
      { cat: 'smartwatches', title: 'HK9 Ultra 2 AMOLED Smart Watch', brand: 'HK', price: 3450, unit: 'box', weight: 0.22, img: IMG.smartwatch, desc: '49mm titanium-look AMOLED with compass and NFC.' },
      { cat: 'smartwatches', title: 'Mibro Watch GS Pro GPS Edition', brand: 'Mibro', price: 6900, unit: 'box', weight: 0.22, img: IMG.smartwatch, desc: '5ATM waterproof outdoor watch with altimeter & GPS.' },
      { cat: 'smartwatches', title: 'Oraimo Watch 2R Bluetooth Calling', brand: 'Oraimo', price: 2450, unit: 'box', weight: 0.16, img: IMG.smartwatch, desc: '120+ sport modes with 1-year official warranty.' },
      { cat: 'smartwatches', title: 'Amazfit Bip 5 Unity', brand: 'Amazfit', price: 5900, unit: 'box', weight: 0.18, img: IMG.smartwatch, desc: '1.91-inch ultra-large display with Alexa built-in.' },
      { cat: 'smartwatches', title: 'Kieslect Lady Watch Lora 2', brand: 'Kieslect', price: 5800, unit: 'box', weight: 0.18, img: IMG.smartwatch, desc: 'Compact aluminum alloy calling watch for women.' },

      // powerbanks (10)
      { cat: 'powerbanks', title: 'Baseus Bipow 20000mAh 20W PD Power Bank', brand: 'Baseus', price: 2150, unit: 'box', weight: 0.48, img: IMG.powerbank, desc: 'LED digital display fast charging power bank.' },
      { cat: 'powerbanks', title: 'Anker 325 PowerCore 20000mAh', brand: 'Anker', price: 3450, unit: 'box', weight: 0.45, img: IMG.powerbank, desc: 'Dual USB-A + USB-C PowerIQ fast charging.' },
      { cat: 'powerbanks', title: 'Xiaomi 10000mAh 22.5W Slim Power Bank', brand: 'Xiaomi', price: 1690, unit: 'box', weight: 0.25, img: IMG.powerbank, desc: 'Pocket-friendly aluminum body fast power bank.' },
      { cat: 'powerbanks', title: 'Ugreen Nexode 65W GaN 3-Port Charger', brand: 'Ugreen', price: 3250, unit: 'box', weight: 0.22, img: IMG.powerbank, desc: 'Charges MacBook, iPad, and phone simultaneously.' },
      { cat: 'powerbanks', title: 'Anker 20W Nano Type-C Fast Adapter', brand: 'Anker', price: 1290, unit: 'box', weight: 0.1, img: IMG.powerbank, desc: 'Ultra-compact iPhone 15 / 14 fast charger.' },
      { cat: 'powerbanks', title: 'Baseus GaN5 Pro 30W Mini Charger', brand: 'Baseus', price: 1450, unit: 'box', weight: 0.1, img: IMG.powerbank, desc: 'Compact 30W PD/QC4+ wall adapter.' },
      { cat: 'powerbanks', title: 'Joyroom 15W MagSafe Wireless Power Bank 10000mAh', brand: 'Joyroom', price: 2350, unit: 'box', weight: 0.26, img: IMG.powerbank, desc: 'Strong N52 magnet snap-on wireless charger with kickstand.' },
      { cat: 'powerbanks', title: 'Oraimo Traveler 4 20000mAh Power Bank', brand: 'Oraimo', price: 1750, unit: 'box', weight: 0.45, img: IMG.powerbank, desc: 'Reliable high-capacity backup with built-in SOS light.' },
      { cat: 'powerbanks', title: 'Baseus 65W 30000mAh Laptop Power Bank', brand: 'Baseus', price: 4850, unit: 'box', weight: 0.65, img: IMG.powerbank, desc: 'High-wattage PD power bank capable of charging laptops during load-shedding.' },
      { cat: 'powerbanks', title: 'Router Mini UPS 8800mAh DC Backup', brand: 'WGP', price: 1650, unit: 'box', weight: 0.35, img: IMG.powerbank, desc: '6–8 hours uninterrupted Wi-Fi router & ONU backup during power cuts.' },

      // headphones (10)
      { cat: 'headphones', title: 'OnePlus Bullets Wireless Z2 ANC Neckband', brand: 'OnePlus', price: 2450, unit: 'box', weight: 0.15, img: IMG.headphone, desc: '45dB ANC with 10-min fast charge for 20 hours playback.' },
      { cat: 'headphones', title: 'Realme Buds Wireless 3 Neckband', brand: 'Realme', price: 2290, unit: 'box', weight: 0.15, img: IMG.headphone, desc: '13.6mm dynamic bass driver with 30dB ANC.' },
      { cat: 'headphones', title: 'Anker Soundcore Life Q30 ANC Headphone', brand: 'Anker', price: 6900, unit: 'box', weight: 0.45, img: IMG.headphone, desc: 'Multi-mode hybrid ANC over-ear headphone with 40h battery.' },
      { cat: 'headphones', title: 'Baseus D02 Pro Wireless Over-Ear', brand: 'Baseus', price: 2350, unit: 'box', weight: 0.35, img: IMG.headphone, desc: 'Foldable 40-hour wireless & wired headphone.' },
      { cat: 'headphones', title: 'JBL Tune 510BT Wireless On-Ear', brand: 'JBL', price: 3850, unit: 'box', weight: 0.3, img: IMG.headphone, desc: 'Pure Bass sound with multipoint Bluetooth.' },
      { cat: 'headphones', title: 'Oraimo Shark 4 Magnetic Neckband', brand: 'Oraimo', price: 1350, unit: 'box', weight: 0.14, img: IMG.headphone, desc: '20-hour battery neckband with clear voice mic.' },
      { cat: 'headphones', title: 'Havit H2002D Gaming Headset', brand: 'Havit', price: 2150, unit: 'box', weight: 0.45, img: IMG.headphone, desc: '53mm drivers with detachable noise-canceling mic.' },
      { cat: 'headphones', title: 'Sony WH-CH520 Wireless Headphone', brand: 'Sony', price: 5400, unit: 'box', weight: 0.32, img: IMG.headphone, desc: '50-hour battery life with DSEE audio upscaling.' },
      { cat: 'headphones', title: 'Lenovo HE05X Sports Magnetic Neckband', brand: 'Lenovo', price: 690, unit: 'box', weight: 0.1, img: IMG.headphone, desc: 'IPX5 sweatproof lightweight workout neckband.' },
      { cat: 'headphones', title: 'Edifier W820NB Plus Hi-Res ANC', brand: 'Edifier', price: 5850, unit: 'box', weight: 0.42, img: IMG.headphone, desc: 'LDAC Hi-Res Wireless with 49h playback.' },

      // cases (10)
      { cat: 'cases', title: 'MagSafe Matte Armor Case for iPhone 15 Pro', brand: 'Nillkin', price: 850, unit: 'piece', weight: 0.08, img: IMG.phonecase, desc: 'Shockproof translucent matte back with strong magnetic ring.' },
      { cat: 'cases', title: 'Nillkin CamShield Pro Privacy Case', brand: 'Nillkin', price: 950, unit: 'piece', weight: 0.09, img: IMG.phonecase, desc: 'Sliding camera lens cover with textured grip.' },
      { cat: 'cases', title: '9D Edge-to-Edge Tempered Glass (2-Pack)', brand: 'Gorilla', price: 390, unit: 'pack', weight: 0.08, img: IMG.phonecase, desc: 'Oleophobic anti-fingerprint 9H screen protector.' },
      { cat: 'cases', title: 'Spigen Liquid Air Slim Case - Galaxy S24', brand: 'Spigen', price: 1450, unit: 'piece', weight: 0.08, img: IMG.phonecase, desc: 'Air Cushion military-grade drop protection.' },
      { cat: 'cases', title: 'Liquid Silicone Microfiber Case', brand: 'Baseus', price: 550, unit: 'piece', weight: 0.07, img: IMG.phonecase, desc: 'Soft-touch silicone with scratch-free suede lining.' },
      { cat: 'cases', title: 'Sapphire Camera Lens Protector Ring', brand: 'Nillkin', price: 450, unit: 'set', weight: 0.04, img: IMG.phonecase, desc: 'Individual metal-framed HD camera glass.' },
      { cat: 'cases', title: 'Anti-Spy Privacy Tempered Glass', brand: 'Gorilla', price: 490, unit: 'piece', weight: 0.05, img: IMG.phonecase, desc: '28° side-angle privacy filter glass.' },
      { cat: 'cases', title: 'Waterproof Transparent Phone Pouch IPX8', brand: 'Baseus', price: 450, unit: 'piece', weight: 0.08, img: IMG.phonecase, desc: 'Rain & travel waterproof pouch with lanyard.' },
      { cat: 'cases', title: 'Magnetic Car Dashboard Phone Mount', brand: 'Ugreen', price: 790, unit: 'piece', weight: 0.15, img: IMG.phonecase, desc: '360° rotatable strong magnet car holder.' },
      { cat: 'cases', title: 'Aluminum Foldable Desk Phone Stand', brand: 'Baseus', price: 650, unit: 'piece', weight: 0.18, img: IMG.phonecase, desc: 'Height-adjustable weighted metal desk stand.' },

      // gaming (10)
      { cat: 'gaming', title: 'Redragon K552 Kumara Mechanical Keyboard', brand: 'Redragon', price: 3250, unit: 'box', weight: 0.95, img: IMG.gaming, desc: 'Hot-swappable Outemu Blue/Red switches with RGB.' },
      { cat: 'gaming', title: 'Logitech G102 Lightsync Gaming Mouse', brand: 'Logitech', price: 1950, unit: 'box', weight: 0.2, img: IMG.gaming, desc: '8000 DPI precision sensor with 6 programmable buttons.' },
      { cat: 'gaming', title: 'Fantech WGP13 Wireless Gamepad', brand: 'Fantech', price: 2150, unit: 'box', weight: 0.35, img: IMG.gaming, desc: 'Dual vibration 2.4GHz controller for PC & PS3.' },
      { cat: 'gaming', title: 'XL Extended RGB Desk Mat (800x300mm)', brand: 'Havit', price: 890, unit: 'piece', weight: 0.45, img: IMG.gaming, desc: 'Micro-woven speed surface with stitched RGB edge.' },
      { cat: 'gaming', title: 'Mobile PUBG / Free Fire Finger Sleeves (4 Pair)', brand: 'Memo', price: 250, unit: 'pack', weight: 0.03, img: IMG.gaming, desc: 'Conductive silver-fiber anti-sweat gaming sleeves.' },
      { cat: 'gaming', title: 'Magnetic Phone Peltier Cooling Fan', brand: 'Memo', price: 1150, unit: 'box', weight: 0.18, img: IMG.gaming, desc: 'Instant semiconductor cooling for zero FPS drops.' },
      { cat: 'gaming', title: 'Attack Shark X3 Tri-Mode Wireless Mouse', brand: 'Attack Shark', price: 3450, unit: 'box', weight: 0.18, img: IMG.gaming, desc: '49g ultralight PAW3395 sensor gaming mouse.' },
      { cat: 'gaming', title: 'Fifine A6V USB RGB Condenser Mic', brand: 'Fifine', price: 3650, unit: 'box', weight: 0.5, img: IMG.gaming, desc: 'Tap-to-mute streaming & podcast microphone.' },
      { cat: 'gaming', title: 'Headphone Stand with Dual USB Hub', brand: 'Havit', price: 950, unit: 'box', weight: 0.3, img: IMG.gaming, desc: 'RGB desk headset holder.' },
      { cat: 'gaming', title: '4-in-1 Gaming Combo (KB + Mouse + Pad + Headset)', brand: 'Havit', price: 2950, unit: 'box', weight: 1.5, img: IMG.gaming, desc: 'Complete starter RGB PC gaming bundle.' },

      // deskgear (10)
      { cat: 'deskgear', title: 'Aluminum Foldable Laptop Riser Stand', brand: 'Ugreen', price: 1150, unit: 'box', weight: 0.35, img: IMG.desk, desc: '6-level ergonomic ventilation laptop stand.' },
      { cat: 'deskgear', title: 'Logitech M331 Silent Plus Wireless Mouse', brand: 'Logitech', price: 1450, unit: 'box', weight: 0.15, img: IMG.desk, desc: '90% noise reduction silent click mouse.' },
      { cat: 'deskgear', title: 'Monitor Light Bar Eye-Care Lamp', brand: 'Baseus', price: 2650, unit: 'box', weight: 0.5, img: IMG.desk, desc: 'Asymmetric optical screen bar with stepless dimmer.' },
      { cat: 'deskgear', title: '1080p Full HD Autofocus Webcam with Mic', brand: 'A4Tech', price: 1850, unit: 'box', weight: 0.2, img: IMG.desk, desc: 'Plug-and-play USB webcam for Zoom and classes.' },
      { cat: 'deskgear', title: '5-Button Laptop Cooling Pad Dual Fan', brand: 'Havit', price: 1290, unit: 'box', weight: 0.7, img: IMG.desk, desc: 'Quiet dual 140mm fans for 15.6"–17" laptops.' },
      { cat: 'deskgear', title: 'Multi-Device Bluetooth Keyboard K380 Style', brand: 'Rapoo', price: 1950, unit: 'box', weight: 0.45, img: IMG.desk, desc: 'Connects 3 devices simultaneously (PC, Tab, Phone).' },
      { cat: 'deskgear', title: 'Magnetic Cable Organizer Desk Clips (3-Pack)', brand: 'Baseus', price: 390, unit: 'pack', weight: 0.08, img: IMG.desk, desc: 'Keeps charging cables neat on your desk.' },
      { cat: 'deskgear', title: '15.6-inch Water-Resistant Laptop Sleeve', brand: 'WiWU', price: 1350, unit: 'piece', weight: 0.35, img: IMG.desk, desc: 'Faux-fur padded shockproof laptop sleeve.' },
      { cat: 'deskgear', title: 'Screen Cleaning Spray & Microfiber Kit', brand: 'Baseus', price: 350, unit: 'piece', weight: 0.12, img: IMG.desk, desc: 'Alcohol-free mist cleaner for laptops & phones.' },
      { cat: 'deskgear', title: 'XP-Pen Star G640 Graphic Drawing Tablet', brand: 'XP-Pen', price: 3450, unit: 'box', weight: 0.5, img: IMG.desk, desc: '8192 pressure levels pen tablet for online teaching & design.' },

      // smarthome (10)
      { cat: 'smarthome', title: 'TP-Link Tapo C200 Pan/Tilt Wi-Fi Camera', brand: 'TP-Link', price: 2950, unit: 'box', weight: 0.4, img: IMG.smarthome, desc: '360° 1080p night vision smart home security camera.' },
      { cat: 'smarthome', title: 'Xiaomi Smart LED Bulb 16M RGBW', brand: 'Xiaomi', price: 1150, unit: 'box', weight: 0.18, img: IMG.smarthome, desc: 'Wi-Fi app & voice-controlled smart bulb.' },
      { cat: 'smarthome', title: '16A Smart Wi-Fi Plug with Energy Monitor', brand: 'Sonoff', price: 950, unit: 'box', weight: 0.15, img: IMG.smarthome, desc: 'Schedule geyser/AC/lights from your phone.' },
      { cat: 'smarthome', title: 'Motion Sensor Rechargeable Wardrobe Light', brand: 'Baseus', price: 790, unit: 'piece', weight: 0.18, img: IMG.smarthome, desc: 'Magnetic auto-on LED bar for closets & stairs.' },
      { cat: 'smarthome', title: 'RGB Sunset Projection Atmosphere Lamp', brand: 'GlowTech', price: 650, unit: 'box', weight: 0.25, img: IMG.smarthome, desc: '16-color remote controlled studio mood lamp.' },
      { cat: 'smarthome', title: 'Mini Portable Rechargeable Desk Fan 4000mAh', brand: 'Jisulife', price: 1350, unit: 'box', weight: 0.35, img: IMG.smarthome, desc: 'Silent 4-speed USB-C desk fan for load-shedding.' },
      { cat: 'smarthome', title: 'Digital Temperature & Humidity Hygrometer', brand: 'Xiaomi', price: 690, unit: 'box', weight: 0.08, img: IMG.smarthome, desc: 'High-precision LCD room climate monitor.' },
      { cat: 'smarthome', title: '4-Socket Surge Protector Power Strip + 3 USB', brand: 'LDNIO', price: 1250, unit: 'box', weight: 0.45, img: IMG.smarthome, desc: '2-meter heavy duty fireproof extension strip.' },
      { cat: 'smarthome', title: 'Wireless Doorbell Waterproof 300m Range', brand: 'Kemei', price: 750, unit: 'box', weight: 0.2, img: IMG.smarthome, desc: '36 chimes plug-in home doorbell.' },
      { cat: 'smarthome', title: 'Touch Dimmer Rechargeable Study Table Lamp', brand: 'Baseus', price: 1550, unit: 'box', weight: 0.45, img: IMG.smarthome, desc: 'Flicker-free 3-color mode desk lamp.' },

      // cables (10)
      { cat: 'cables', title: 'Baseus 100W Type-C to Type-C Braided Cable (2m)', brand: 'Baseus', price: 650, unit: 'piece', weight: 0.08, img: IMG.cable, desc: 'Nylon braided PD 100W fast charge & data cable.' },
      { cat: 'cables', title: 'Ugreen 5-in-1 Type-C Hub (4K HDMI + 3xUSB + PD)', brand: 'Ugreen', price: 1950, unit: 'box', weight: 0.12, img: IMG.cable, desc: 'Aluminum alloy USB-C hub for MacBook & Windows.' },
      { cat: 'cables', title: 'Anker PowerLine III Flow USB-C to Lightning', brand: 'Anker', price: 1250, unit: 'box', weight: 0.07, img: IMG.cable, desc: 'MFi certified soft silicone iPhone fast cable.' },
      { cat: 'cables', title: 'Ugreen OTG USB-C to USB 3.0 Adapter', brand: 'Ugreen', price: 390, unit: 'piece', weight: 0.03, img: IMG.cable, desc: 'Connect pendrives & mouse directly to smartphone.' },
      { cat: 'cables', title: '3-in-1 Multi Charging Cable (Type-C/iOS/Micro)', brand: 'Baseus', price: 590, unit: 'piece', weight: 0.07, img: IMG.cable, desc: 'One cable for all devices at home or travel.' },
      { cat: 'cables', title: 'Type-C to 3.5mm Hi-Fi DAC Audio Adapter', brand: 'Ugreen', price: 790, unit: 'piece', weight: 0.04, img: IMG.cable, desc: 'Built-in DAC chip for Samsung, Pixel & iPhone 15.' },
      { cat: 'cables', title: 'Cat6 High-Speed Gigabit Ethernet Cable (5m)', brand: 'Vention', price: 450, unit: 'piece', weight: 0.2, img: IMG.cable, desc: 'Flat tangle-free LAN patch cord.' },
      { cat: 'cables', title: '4K 60Hz Braided HDMI 2.0 Cable (2m)', brand: 'Vention', price: 550, unit: 'piece', weight: 0.15, img: IMG.cable, desc: 'Gold-plated connector for TV, monitor & PS5.' },
      { cat: 'cables', title: 'USB 3.0 High-Speed Card Reader (SD/TF)', brand: 'Ugreen', price: 690, unit: 'piece', weight: 0.05, img: IMG.cable, desc: 'Dual slot 5Gbps memory card reader.' },
      { cat: 'cables', title: 'SanDisk Ultra 64GB USB 3.0 Flash Drive', brand: 'SanDisk', price: 750, unit: 'piece', weight: 0.04, img: IMG.cable, desc: '130MB/s fast data transfer pendrive.' },

      // speakers (10)
      { cat: 'speakers', title: 'JBL Go 4 Portable Waterproof Speaker', brand: 'JBL', price: 4250, unit: 'box', weight: 0.25, img: IMG.speaker, desc: 'IP67 waterproof & dustproof pocket speaker with Auracast.' },
      { cat: 'speakers', title: 'Anker Soundcore 2 12W Stereo Speaker', brand: 'Anker', price: 3650, unit: 'box', weight: 0.45, img: IMG.speaker, desc: '24-hour playtime with BassUp technology.' },
      { cat: 'speakers', title: 'Anker Soundcore Motion+ Hi-Res 30W', brand: 'Anker', price: 9800, unit: 'box', weight: 1.05, img: IMG.speaker, desc: 'Qualcomm aptX Hi-Res room-filling stereo speaker.' },
      { cat: 'speakers', title: 'Havit SK202 RGB PC Stereo Speakers', brand: 'Havit', price: 1150, unit: 'box', weight: 0.6, img: IMG.speaker, desc: 'USB-powered compact desktop speakers.' },
      { cat: 'speakers', title: 'Edifier R1280DBs Bookshelf Bluetooth Speakers', brand: 'Edifier', price: 12900, unit: 'box', weight: 4.5, img: IMG.speaker, desc: '42W RMS classic wooden studio bookshelf speakers.' },
      { cat: 'speakers', title: 'Microlab M-106BT 2.1 Subwoofer System', brand: 'Microlab', price: 3250, unit: 'box', weight: 2.8, img: IMG.speaker, desc: 'Deep bass wooden subwoofer with Bluetooth & FM.' },
      { cat: 'speakers', title: 'JBL Flip 6 Waterproof Party Speaker', brand: 'JBL', price: 10900, unit: 'box', weight: 0.65, img: IMG.speaker, desc: 'Bold 2-way speaker system for outdoor trips.' },
      { cat: 'speakers', title: 'Xiaomi Pocket Outdoor Speaker 5W', brand: 'Xiaomi', price: 1490, unit: 'box', weight: 0.2, img: IMG.speaker, desc: 'IP67 water resistant travel speaker.' },
      { cat: 'speakers', title: 'K12 Mini Karaoke Speaker with 2 Wireless Mics', brand: 'GlowTech', price: 1250, unit: 'box', weight: 0.45, img: IMG.speaker, desc: 'Fun family & kids portable karaoke box.' },
      { cat: 'speakers', title: 'Tribit XSound Go 16W Bluetooth 5.0', brand: 'Tribit', price: 3450, unit: 'box', weight: 0.4, img: IMG.speaker, desc: '24-hour crystal clear outdoor wireless speaker.' },
    ],
  },

  // 4. GlowBD Beauty, Skincare & Cosmetics (10 categories x 10 products = 100)
  {
    presetKey: 'bd-beauty',
    defaultSubdomain: 'glowbd',
    defaultThemeId: 'design-05',
    nicheLabel: 'Beauty & Skincare BD',
    name: 'GlowBD Beauty & Care',
    primaryColor: '#be185d',
    logo: IMG.serum,
    description:
      'Authentic Korean, Japanese & international skincare, haircare, and cosmetics in Bangladesh — 100% original barcode-verified products with fast delivery.',
    banner: {
      title: 'Authentic K-Beauty & Skincare',
      subtitle: '100% Original Serums, Sunscreens & Cosmetics',
      description:
        'Discover dermatologist-loved cleansers, niacinamide serums, non-greasy sunscreens, and bridal makeup essentials in Bangladesh.',
      buttonText: 'Shop Skincare',
      buttonLink: '/products',
      showAnnouncement: true,
      announcementText:
        '100% Authentic Barcode-Verified Skincare • Free Skin Care Guide & Express Delivery Across Bangladesh!',
      isSliding: true,
      announcementBgColor: '#831843',
      announcementTextColor: '#ffffff',
      images: [
        { public_id: 'seed/bty-banner-1', secure_url: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1600&q=80' },
        { public_id: 'seed/bty-banner-2', secure_url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=1600&q=80' },
        { public_id: 'seed/bty-banner-3', secure_url: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=1600&q=80' },
      ],
    },
    footer: {
      socialLinks: {
        facebook: 'https://facebook.com/masheco',
        youtube: 'https://youtube.com/@masheco',
        tiktok: 'https://tiktok.com/@masheco',
      },
      contactInfo: {
        email: 'glowbd@masheco.com',
        phone: '+880 1600-445566',
        address: 'Jamuna Future Park, Level 2, Kuril, Dhaka-1229',
      },
      policies: {
        aboutUs: 'GlowBD guarantees 100% authentic imported skincare and cosmetics directly from authorized distributors.',
        privacyPolicy: 'Your personal skincare profile and order records remain private.',
        termsAndConditions: 'Unopened sealed products can be returned within 7 days.',
        returnPolicy: '100% authenticity money-back guarantee on every product.',
      },
      copyrightText: '© 2026 GlowBD Beauty & Care. All rights reserved. Powered by MASH ECO.',
    },
    categories: [
      { id: 'cleansers', en: 'Face Wash & Cleansers', bn: 'ফেসওয়াশ ও ক্লিনজার', img: IMG.facewash },
      { id: 'serums', en: 'Serums & Vitamin C', bn: 'সিরাম ও ভিটামিন সি', img: IMG.serum },
      { id: 'moisturizers', en: 'Moisturizers & Creams', bn: 'ময়েশ্চারাইজার ও ক্রিম', img: IMG.cream },
      { id: 'sunscreen', en: 'Sunscreen & UV Care', bn: 'সানস্ক্রিন', img: IMG.sunscreen },
      { id: 'haircare', en: 'Hair Oil & Shampoo', bn: 'হেয়ার অয়েল ও শ্যাম্পু', img: IMG.haircare },
      { id: 'lipcare', en: 'Lipstick & Lip Care', bn: 'লিপস্টিক ও লিপ কেয়ার', img: IMG.lipstick },
      { id: 'makeup', en: 'Makeup & Foundations', bn: 'মেকআপ ও ফাউন্ডেশন', img: IMG.makeup },
      { id: 'bodycare', en: 'Body Lotion & Scrubs', bn: 'বডি লোশন ও স্ক্রাব', img: IMG.lotion },
      { id: 'perfume', en: 'Perfumes & Body Mist', bn: 'পারফিউম ও বডি মিস্ট', img: IMG.perfume },
      { id: 'giftsets', en: 'Bridal & Gift Sets', bn: 'ব্রাইডাল ও গিফট সেট', img: IMG.giftset },
    ],
    products: [
      // cleansers (10)
      { cat: 'cleansers', title: 'CeraVe Foaming Facial Cleanser (236ml)', brand: 'CeraVe', price: 1850, unit: 'bottle', weight: 0.28, img: IMG.facewash, desc: 'Ceramides + Niacinamide gentle cleanser for normal to oily skin.' },
      { cat: 'cleansers', title: 'COSRX Low pH Good Morning Gel Cleanser (150ml)', brand: 'COSRX', price: 980, unit: 'tube', weight: 0.18, img: IMG.facewash, desc: 'Mildly acidic tea-tree Korean gel cleanser.' },
      { cat: 'cleansers', title: 'Simple Refreshing Facial Wash (150ml)', brand: 'Simple', price: 590, unit: 'tube', weight: 0.18, img: IMG.facewash, desc: '100% soap-free cleanser for sensitive skin.' },
      { cat: 'cleansers', title: 'Garnier Micellar Cleansing Water Pink (400ml)', brand: 'Garnier', price: 780, unit: 'bottle', weight: 0.45, img: IMG.facewash, desc: 'All-in-1 gentle makeup remover & cleanser.' },
      { cat: 'cleansers', title: 'CeraVe SA Smoothing Cleanser (236ml)', brand: 'CeraVe', price: 2150, unit: 'bottle', weight: 0.28, img: IMG.facewash, desc: 'Salicylic acid exfoliating cleanser for bumpy skin.' },
      { cat: 'cleansers', title: 'Cetaphil Gentle Skin Cleanser (250ml)', brand: 'Cetaphil', price: 1350, unit: 'bottle', weight: 0.3, img: IMG.facewash, desc: 'Dermatologist-recommended hydrating non-foaming wash.' },
      { cat: 'cleansers', title: 'Neutrogena Oil-Free Acne Wash (175ml)', brand: 'Neutrogena', price: 1150, unit: 'bottle', weight: 0.2, img: IMG.facewash, desc: '2% Salicylic Acid breakout clearing cleanser.' },
      { cat: 'cleansers', title: 'The Face Shop Rice Water Bright Foam (150ml)', brand: 'The Face Shop', price: 950, unit: 'tube', weight: 0.18, img: IMG.facewash, desc: 'Brightening whipped cream foam cleanser.' },
      { cat: 'cleansers', title: 'Some By Mi AHA BHA PHA Miracle Foam (100ml)', brand: 'Some By Mi', price: 1090, unit: 'tube', weight: 0.14, img: IMG.facewash, desc: 'Acne-calming tea tree & centella foam.' },
      { cat: 'cleansers', title: 'Anua Heartleaf Pore Control Cleansing Oil (200ml)', brand: 'Anua', price: 1750, unit: 'bottle', weight: 0.25, img: IMG.facewash, desc: 'Lightweight oil cleanser that melts blackheads & sunscreen.' },

      // serums (10)
      { cat: 'serums', title: 'The Ordinary Niacinamide 10% + Zinc 1% (30ml)', brand: 'The Ordinary', price: 1150, unit: 'bottle', weight: 0.1, img: IMG.serum, desc: 'Oil control & pore-refining high-strength vitamin serum.' },
      { cat: 'serums', title: 'COSRX Advanced Snail 96 Mucin Essence (100ml)', brand: 'COSRX', price: 1450, unit: 'bottle', weight: 0.16, img: IMG.serum, desc: 'Deep hydration & skin barrier repair essence.' },
      { cat: 'serums', title: 'Beauty of Joseon Glow Serum Propolis (30ml)', brand: 'Beauty of Joseon', price: 1490, unit: 'bottle', weight: 0.1, img: IMG.serum, desc: '60% Propolis + 2% Niacinamide for glass-skin glow.' },
      { cat: 'serums', title: 'Garnier Vitamin C Booster Serum (30ml)', brand: 'Garnier', price: 790, unit: 'bottle', weight: 0.1, img: IMG.serum, desc: '30x Vitamin C dark spot brightening serum.' },
      { cat: 'serums', title: 'The Ordinary Hyaluronic Acid 2% + B5 (30ml)', brand: 'The Ordinary', price: 1250, unit: 'bottle', weight: 0.1, img: IMG.serum, desc: 'Multi-depth plumping hydration serum.' },
      { cat: 'serums', title: 'Axis-Y Dark Spot Correcting Glow Serum (50ml)', brand: 'Axis-Y', price: 1390, unit: 'tube', weight: 0.1, img: IMG.serum, desc: '5% Niacinamide + Squalane post-acne mark treatment.' },
      { cat: 'serums', title: 'Minimalist Salicylic Acid 2% Face Serum (30ml)', brand: 'Minimalist', price: 890, unit: 'bottle', weight: 0.1, img: IMG.serum, desc: 'Unclogs pores and reduces blackheads & active acne.' },
      { cat: 'serums', title: 'La Roche-Posay Pure Vitamin C10 Serum (30ml)', brand: 'La Roche-Posay', price: 3850, unit: 'bottle', weight: 0.12, img: IMG.serum, desc: 'Anti-oxidant brightening serum for sensitive skin.' },
      { cat: 'serums', title: 'SKIN1004 Madagascar Centella Ampoule (55ml)', brand: 'SKIN1004', price: 1550, unit: 'bottle', weight: 0.12, img: IMG.serum, desc: '100% pure Centella Asiatica soothing ampoule.' },
      { cat: 'serums', title: 'The Ordinary AHA 30% + BHA 2% Peeling Solution', brand: 'The Ordinary', price: 1350, unit: 'bottle', weight: 0.1, img: IMG.serum, desc: '10-minute weekly exfoliating facial.' },

      // moisturizers (10)
      { cat: 'moisturizers', title: 'CeraVe Moisturising Lotion (236ml)', brand: 'CeraVe', price: 1890, unit: 'bottle', weight: 0.28, img: IMG.cream, desc: 'Lightweight daily lotion with 3 essential ceramides.' },
      { cat: 'moisturizers', title: 'Simple Hydrating Light Moisturiser (125ml)', brand: 'Simple', price: 620, unit: 'bottle', weight: 0.16, img: IMG.cream, desc: '12-hour hydration without harsh chemicals or perfume.' },
      { cat: 'moisturizers', title: 'Neutrogena Hydro Boost Water Gel (50g)', brand: 'Neutrogena', price: 1450, unit: 'jar', weight: 0.15, img: IMG.cream, desc: 'Oil-free hyaluronic acid cooling water gel.' },
      { cat: 'moisturizers', title: 'COSRX Advanced Snail 92 All In One Cream (100g)', brand: 'COSRX', price: 1550, unit: 'jar', weight: 0.18, img: IMG.cream, desc: 'Soothing repair cream for bouncy hydrated skin.' },
      { cat: 'moisturizers', title: 'Pond’s Super Light Gel Oil-Free (147g)', brand: 'Ponds', price: 520, unit: 'jar', weight: 0.18, img: IMG.cream, desc: 'Hyaluronic acid + Vitamin E non-sticky summer gel.' },
      { cat: 'moisturizers', title: 'Beauty of Joseon Dynasty Cream (50ml)', brand: 'Beauty of Joseon', price: 1850, unit: 'jar', weight: 0.16, img: IMG.cream, desc: 'Rice bran & ginseng nourishing Korean cream.' },
      { cat: 'moisturizers', title: 'Cetaphil Moisturising Cream (100g)', brand: 'Cetaphil', price: 1290, unit: 'tube', weight: 0.14, img: IMG.cream, desc: 'Intense 48-hour hydration for dry & sensitive skin.' },
      { cat: 'moisturizers', title: 'Illiyoon Ceramide Ato Soothing Gel (175ml)', brand: 'Illiyoon', price: 1490, unit: 'tube', weight: 0.2, img: IMG.cream, desc: 'Cooling gel-cream for humid Bangladesh weather.' },
      { cat: 'moisturizers', title: 'Minimalist Sepicalm 3% Oat Moisturizer (50g)', brand: 'Minimalist', price: 650, unit: 'jar', weight: 0.12, img: IMG.cream, desc: 'Calming daily cream for redness & acne-prone skin.' },
      { cat: 'moisturizers', title: 'Olay Regenerist Micro-Sculpting Cream (50g)', brand: 'Olay', price: 2250, unit: 'jar', weight: 0.18, img: IMG.cream, desc: 'Peptide anti-aging plumping cream.' },

      // sunscreen (10)
      { cat: 'sunscreen', title: 'Beauty of Joseon Relief Sun Rice + Probiotics SPF50+', brand: 'Beauty of Joseon', price: 1450, unit: 'tube', weight: 0.08, img: IMG.sunscreen, desc: 'Zero white-cast lightweight Korean cream sunscreen.' },
      { cat: 'sunscreen', title: 'Biore UV Aqua Rich Watery Essence SPF50+ (70g)', brand: 'Biore', price: 1250, unit: 'tube', weight: 0.1, img: IMG.sunscreen, desc: 'Japanese watery gel sunscreen invisible on all skin tones.' },
      { cat: 'sunscreen', title: 'SKIN1004 Hyalu-Cica Water-Fit Sun Serum SPF50+', brand: 'SKIN1004', price: 1490, unit: 'tube', weight: 0.08, img: IMG.sunscreen, desc: 'Hydrating serum-like daily sun protection.' },
      { cat: 'sunscreen', title: 'La Roche-Posay Anthelios Invisible Fluid SPF50+', brand: 'La Roche-Posay', price: 2650, unit: 'bottle', weight: 0.09, img: IMG.sunscreen, desc: 'Water & sweat-resistant dermatological UV fluid.' },
      { cat: 'sunscreen', title: 'Missha All Around Safe Block Soft Finish SPF50+', brand: 'Missha', price: 1190, unit: 'bottle', weight: 0.1, img: IMG.sunscreen, desc: 'Velvety matte finish for oily Bangladeshi summers.' },
      { cat: 'sunscreen', title: '3W Clinic Intensive UV Sunblock Cream (70ml)', brand: '3W Clinic', price: 480, unit: 'tube', weight: 0.1, img: IMG.sunscreen, desc: 'Affordable moisturizing SPF50+ PA+++ daily sunblock.' },
      { cat: 'sunscreen', title: 'Aqualogica Glow+ Dewy Sunscreen SPF50+ (50g)', brand: 'Aqualogica', price: 790, unit: 'tube', weight: 0.08, img: IMG.sunscreen, desc: 'Papaya & Vitamin C water-lock lightweight sunscreen.' },
      { cat: 'sunscreen', title: 'Tocobo Cotton Soft Sun Stick SPF50+', brand: 'Tocobo', price: 1450, unit: 'piece', weight: 0.08, img: IMG.sunscreen, desc: 'Matte portable sun stick for easy reapplication over makeup.' },
      { cat: 'sunscreen', title: 'Isntree Hyaluronic Acid Watery Sun Gel (50ml)', brand: 'Isntree', price: 1550, unit: 'tube', weight: 0.08, img: IMG.sunscreen, desc: '8-layer hyaluronic cooling sun gel.' },
      { cat: 'sunscreen', title: 'Neutrogena Ultra Sheer Dry-Touch SPF50+ (88ml)', brand: 'Neutrogena', price: 1350, unit: 'tube', weight: 0.12, img: IMG.sunscreen, desc: 'Water-resistant non-comedogenic dry-touch sunblock.' },

      // haircare (10)
      { cat: 'haircare', title: 'Parachute Advansed Aloe Vera Hair Oil (250ml)', brand: 'Parachute', price: 320, unit: 'bottle', weight: 0.28, img: IMG.haircare, desc: 'Enriched coconut oil for soft, frizz-free hair.' },
      { cat: 'haircare', title: 'L’Oreal Paris Extraordinary Oil Serum (100ml)', brand: 'LOreal', price: 1150, unit: 'bottle', weight: 0.2, img: IMG.haircare, desc: '6 flower oils lightweight shine & heat protectant serum.' },
      { cat: 'haircare', title: 'Tresseme Keratin Smooth Shampoo (580ml)', brand: 'Tresemme', price: 850, unit: 'bottle', weight: 0.65, img: IMG.haircare, desc: 'Low-sulfate frizz control shampoo up to 72 hours.' },
      { cat: 'haircare', title: 'The Ordinary Multi-Peptide Hair Density Serum (60ml)', brand: 'The Ordinary', price: 2450, unit: 'bottle', weight: 0.12, img: IMG.haircare, desc: 'Concentrated scalp serum for thicker, fuller hair.' },
      { cat: 'haircare', title: 'Mielle Rosemary Mint Scalp & Hair Oil (59ml)', brand: 'Mielle', price: 1650, unit: 'bottle', weight: 0.12, img: IMG.haircare, desc: 'Biotin-infused rosemary oil for scalp nourishment.' },
      { cat: 'haircare', title: 'Fino Premium Touch Hair Mask (230g)', brand: 'Shiseido', price: 1450, unit: 'jar', weight: 0.28, img: IMG.haircare, desc: 'Japanese salon-grade deep repair hair mask.' },
      { cat: 'haircare', title: 'Mamaearth Onion Hair Fall Shampoo (250ml)', brand: 'Mamaearth', price: 690, unit: 'bottle', weight: 0.3, img: IMG.haircare, desc: 'Plant keratin & onion seed oil strengthening shampoo.' },
      { cat: 'haircare', title: 'Vatika Naturals Olive & Henna Hair Cream (140ml)', brand: 'Vatika', price: 340, unit: 'jar', weight: 0.18, img: IMG.haircare, desc: 'Nourishing leave-in styling hair cream.' },
      { cat: 'haircare', title: 'Nizoral Anti-Dandruff Ketoconazole Shampoo (100ml)', brand: 'Nizoral', price: 1250, unit: 'bottle', weight: 0.14, img: IMG.haircare, desc: 'Clinically proven stubborn dandruff control.' },
      { cat: 'haircare', title: 'Satin Silk Bonnet & Scrunchie Sleep Set', brand: 'GlowBD', price: 490, unit: 'set', weight: 0.1, img: IMG.haircare, desc: 'Prevents overnight hair breakage and frizz.' },

      // lipcare (10)
      { cat: 'lipcare', title: 'Maybelline SuperStay Matte Ink - 65 Seductress', brand: 'Maybelline', price: 950, unit: 'piece', weight: 0.05, img: IMG.lipstick, desc: '16-hour transfer-proof liquid matte lipstick.' },
      { cat: 'lipcare', title: 'MAC Matte Lipstick - Ruby Woo (Original)', brand: 'MAC', price: 2450, unit: 'piece', weight: 0.05, img: IMG.lipstick, desc: 'Iconic vivid blue-red retro matte lipstick.' },
      { cat: 'lipcare', title: 'Laneige Lip Sleeping Mask Berry (20g)', brand: 'Laneige', price: 1550, unit: 'jar', weight: 0.08, img: IMG.lipstick, desc: 'Overnight intense moisture vitamin C lip mask.' },
      { cat: 'lipcare', title: 'Rom&nd Juicy Lasting Tint - Figfig', brand: 'Romand', price: 1150, unit: 'piece', weight: 0.05, img: IMG.lipstick, desc: 'Viral Korean glossy-to-stain lip tint.' },
      { cat: 'lipcare', title: 'Vaseline Rosy Lips Therapy Tin (20g)', brand: 'Vaseline', price: 350, unit: 'piece', weight: 0.04, img: IMG.lipstick, desc: 'Rose-tinted petroleum jelly for soft rosy lips.' },
      { cat: 'lipcare', title: 'Maybelline Lifter Gloss Hyaluronic - Moon', brand: 'Maybelline', price: 1090, unit: 'piece', weight: 0.05, img: IMG.lipstick, desc: 'High-shine hydrating lip plumper gloss.' },
      { cat: 'lipcare', title: 'Focallure Velvet Mist Lip Clay - Rose Nude', brand: 'Focallure', price: 390, unit: 'piece', weight: 0.04, img: IMG.lipstick, desc: 'Weightless blurred-lip velvet clay.' },
      { cat: 'lipcare', title: 'Nivea Cherry Shine Lip Balm', brand: 'Nivea', price: 290, unit: 'piece', weight: 0.03, img: IMG.lipstick, desc: '24-hour moisture with subtle cherry tint.' },
      { cat: 'lipcare', title: 'NYX Soft Matte Lip Cream - Cannes', brand: 'NYX', price: 850, unit: 'piece', weight: 0.05, img: IMG.lipstick, desc: 'Velvety creamy everyday mauve nude.' },
      { cat: 'lipcare', title: 'Organic Beetroot & Honey Lip Scrub (30g)', brand: 'GlowBD', price: 320, unit: 'jar', weight: 0.06, img: IMG.lipstick, desc: 'Exfoliating sugar & beetroot lip brightening scrub.' },

      // makeup (10)
      { cat: 'makeup', title: 'Maybelline Fit Me Matte + Poreless Foundation', brand: 'Maybelline', price: 990, unit: 'bottle', weight: 0.12, img: IMG.makeup, desc: 'Natural matte finish tailored for South Asian skin tones.' },
      { cat: 'makeup', title: 'L.A. Girl Pro Conceal HD Concealer', brand: 'LA Girl', price: 520, unit: 'piece', weight: 0.04, img: IMG.makeup, desc: 'Crease-resistant full coverage brush-tip concealer.' },
      { cat: 'makeup', title: 'Maybelline Lash Sensational Sky High Mascara', brand: 'Maybelline', price: 1150, unit: 'piece', weight: 0.05, img: IMG.makeup, desc: 'Bamboo extract lengthening & volumizing waterproof mascara.' },
      { cat: 'makeup', title: 'Fit Me 12-Hour Oil Control Compact Powder', brand: 'Maybelline', price: 590, unit: 'piece', weight: 0.08, img: IMG.makeup, desc: 'SPF28 shine-control pressed powder.' },
      { cat: 'makeup', title: 'Huda Beauty Nude Obsessions Eyeshadow Palette', brand: 'Huda', price: 2950, unit: 'box', weight: 0.15, img: IMG.makeup, desc: '9 richly pigmented matte & shimmer shades.' },
      { cat: 'makeup', title: 'NYX Matte Finish Makeup Setting Spray (60ml)', brand: 'NYX', price: 1050, unit: 'bottle', weight: 0.1, img: IMG.makeup, desc: 'Long-lasting sweat-proof makeup lock spray.' },
      { cat: 'makeup', title: 'Real Techniques 5-Piece Everyday Brush Set', brand: 'Real Techniques', price: 1950, unit: 'set', weight: 0.2, img: IMG.makeup, desc: 'Ultra-plush synthetic foundation, blush & eye brushes.' },
      { cat: 'makeup', title: 'Rare Beauty Soft Pinch Liquid Blush - Joy', brand: 'Rare Beauty', price: 2850, unit: 'piece', weight: 0.06, img: IMG.makeup, desc: '1-dot weightless dewy liquid blush.' },
      { cat: 'makeup', title: 'Waterproof Liquid Gel Eyeliner Pen - Jet Black', brand: 'Focallure', price: 350, unit: 'piece', weight: 0.03, img: IMG.makeup, desc: 'Smudge-proof precision tip felt liner.' },
      { cat: 'makeup', title: 'Soft Latex-Free Makeup Blender Sponge (2-Pack)', brand: 'GlowBD', price: 420, unit: 'pack', weight: 0.05, img: IMG.makeup, desc: 'Teardrop wet/dry seamless foundation sponge.' },

      // bodycare (10)
      { cat: 'bodycare', title: 'Vaseline Healthy Bright Gluta-Hya Lotion (330ml)', brand: 'Vaseline', price: 690, unit: 'bottle', weight: 0.38, img: IMG.lotion, desc: '10x Glutathione + Hyaluron glowing serum lotion.' },
      { cat: 'bodycare', title: 'Nivea Body Milk Shea Smooth (400ml)', brand: 'Nivea', price: 650, unit: 'bottle', weight: 0.45, img: IMG.lotion, desc: '48-hour deep moisture for winter dry skin.' },
      { cat: 'bodycare', title: 'Dove Exfoliating Body Polish Crushed Macadamia', brand: 'Dove', price: 980, unit: 'jar', weight: 0.32, img: IMG.lotion, desc: '1/4 moisturizing cream whipped body scrub.' },
      { cat: 'bodycare', title: 'The Body Shop British Rose Shower Gel (250ml)', brand: 'The Body Shop', price: 1150, unit: 'bottle', weight: 0.28, img: IMG.lotion, desc: 'Soap-free fragrant organic rose petal shower gel.' },
      { cat: 'bodycare', title: 'Palmer’s Cocoa Butter Formula Lotion (250ml)', brand: 'Palmers', price: 890, unit: 'bottle', weight: 0.28, img: IMG.lotion, desc: 'Vitamin E stretch-mark & deep hydration lotion.' },
      { cat: 'bodycare', title: 'Aveeno Daily Moisturizing Body Wash (354ml)', brand: 'Aveeno', price: 1450, unit: 'bottle', weight: 0.4, img: IMG.lotion, desc: 'Colloidal oatmeal soothing body cleanser.' },
      { cat: 'bodycare', title: 'Nivea Pearl & Beauty Roll-On Deodorant (50ml)', brand: 'Nivea', price: 320, unit: 'bottle', weight: 0.12, img: IMG.lotion, desc: '48-hour alcohol-free fresh underarm care.' },
      { cat: 'bodycare', title: 'O’Keeffe’s Working Hands & Foot Repair Cream', brand: 'OKeeffes', price: 1150, unit: 'jar', weight: 0.12, img: IMG.lotion, desc: 'Instant relief for cracked heels & dry hands.' },
      { cat: 'bodycare', title: 'Coffee & Brown Sugar Cellulite Body Scrub (250g)', brand: 'GlowBD', price: 590, unit: 'jar', weight: 0.28, img: IMG.lotion, desc: 'Arabica coffee exfoliating smooth-skin scrub.' },
      { cat: 'bodycare', title: 'Aveeno Daily Moisturizing Lotion (354ml)', brand: 'Aveeno', price: 1650, unit: 'bottle', weight: 0.4, img: IMG.lotion, desc: 'Fragrance-free 24h dry skin barrier lotion.' },

      // perfume (10)
      { cat: 'perfume', title: 'Victoria’s Secret Bare Vanilla Body Mist (250ml)', brand: 'Victorias Secret', price: 2150, unit: 'bottle', weight: 0.3, img: IMG.perfume, desc: 'Whipped vanilla & soft cashmere iconic body mist.' },
      { cat: 'perfume', title: 'Bath & Body Works A Thousand Wishes Mist (236ml)', brand: 'BBW', price: 1950, unit: 'bottle', weight: 0.3, img: IMG.perfume, desc: 'Pink prosecco, crystal peonies & gilded amber.' },
      { cat: 'perfume', title: 'Lattafa Yara Pink Eau De Parfum (100ml)', brand: 'Lattafa', price: 2450, unit: 'bottle', weight: 0.35, img: IMG.perfume, desc: 'Viral creamy tropical orchid & vanilla Arabian EDP.' },
      { cat: 'perfume', title: 'Zara Red Vanilla Eau De Toilette (90ml)', brand: 'Zara', price: 2650, unit: 'bottle', weight: 0.32, img: IMG.perfume, desc: 'Warm, sophisticated floral-vanilla everyday scent.' },
      { cat: 'perfume', title: 'Fogger & Armaf Club de Nuit Woman (105ml)', brand: 'Armaf', price: 2850, unit: 'bottle', weight: 0.38, img: IMG.perfume, desc: 'Long-lasting citrus rose patchouli luxury EDP.' },
      { cat: 'perfume', title: 'Bath & Body Works Warm Vanilla Sugar Mist', brand: 'BBW', price: 1950, unit: 'bottle', weight: 0.3, img: IMG.perfume, desc: 'Cozy white orchid & sparkling sugar mist.' },
      { cat: 'perfume', title: 'Sol de Janeiro Brazilian Crush Cheirosa 62 (90ml)', brand: 'Sol de Janeiro', price: 3250, unit: 'bottle', weight: 0.16, img: IMG.perfume, desc: 'Pistachio & salted caramel summer body spray.' },
      { cat: 'perfume', title: 'Yardley London English Lavender Mist (150ml)', brand: 'Yardley', price: 690, unit: 'bottle', weight: 0.2, img: IMG.perfume, desc: 'Classic refreshing English lavender spray.' },
      { cat: 'perfume', title: 'Lattafa Khamrah Unisex Luxury EDP (100ml)', brand: 'Lattafa', price: 3150, unit: 'bottle', weight: 0.4, img: IMG.perfume, desc: 'Cinnamon, dates & praline beast-mode winter scent.' },
      { cat: 'perfume', title: 'Pocket Atomizer Perfume Refill Bottle (5ml)', brand: 'GlowBD', price: 290, unit: 'piece', weight: 0.04, img: IMG.perfume, desc: 'Travel-friendly bottom-fill perfume spray.' },

      // giftsets (10)
      { cat: 'giftsets', title: 'K-Beauty Glass Skin 4-Step Routine Box', brand: 'COSRX', price: 4850, unit: 'box', weight: 0.8, img: IMG.giftset, desc: 'Good Morning Cleanser + Snail Mucin + Snail Cream + BOJ Sunscreen.' },
      { cat: 'giftsets', title: 'Acne & Oil Control Beginner Kit (3 Items)', brand: 'Simple', price: 2250, unit: 'box', weight: 0.6, img: IMG.giftset, desc: 'Simple Face Wash + Ordinary Niacinamide + Simple Light Moisturizer.' },
      { cat: 'giftsets', title: 'Bridal Complete Makeup Vanity Box (8 Items)', brand: 'Maybelline', price: 6450, unit: 'box', weight: 1.2, img: IMG.giftset, desc: 'Foundation, Concealer, Compact, Mascara, 2 Lipsticks, Palette & Spray.' },
      { cat: 'giftsets', title: 'CeraVe Dry Skin Barrier Repair Trio', brand: 'CeraVe', price: 4950, unit: 'box', weight: 0.9, img: IMG.giftset, desc: 'Gentle Cleanser + Moisturising Lotion + Eye Repair.' },
      { cat: 'giftsets', title: 'Self-Care Spa & Body Mist Hamper', brand: 'BBW', price: 3450, unit: 'box', weight: 0.85, img: IMG.giftset, desc: 'Body Mist + Body Polish + Shea Lotion + Scented Candle.' },
      { cat: 'giftsets', title: 'Hair Growth & Repair Combo (3 Items)', brand: 'Mielle', price: 3750, unit: 'box', weight: 0.75, img: IMG.giftset, desc: 'Rosemary Scalp Oil + Fino Hair Mask + Satin Bonnet.' },
      { cat: 'giftsets', title: 'Daily Lip & Cheek Glow Duo', brand: 'Romand', price: 2150, unit: 'box', weight: 0.25, img: IMG.giftset, desc: 'Rom&nd Juicy Tint + Laneige Lip Sleeping Mask.' },
      { cat: 'giftsets', title: 'Summer Sun-Safe Travel Kit', brand: 'Biore', price: 2650, unit: 'box', weight: 0.5, img: IMG.giftset, desc: 'Biore UV Aqua Rich + Garnier Micellar + Hydro Boost Gel.' },
      { cat: 'giftsets', title: 'Men’s Grooming & Fragrance Gift Set', brand: 'Nivea', price: 2450, unit: 'box', weight: 0.7, img: IMG.giftset, desc: 'Charcoal Face Wash + Deodorant + Lattafa Perfume.' },
      { cat: 'giftsets', title: 'LED Hollywood Vanity Tabletop Mirror', brand: 'GlowBD', price: 1450, unit: 'box', weight: 0.65, img: IMG.giftset, desc: 'Touch-dimmable 3-tone LED makeup mirror.' },
    ],
  },

  // 5. GhorSajai Home, Kitchen & Kids Bazar (10 categories x 10 products = 100)
  {
    presetKey: 'bd-homekids',
    defaultSubdomain: 'ghorsajai',
    defaultThemeId: 'design-02',
    nicheLabel: 'Home, Kitchen & Kids BD',
    name: 'GhorSajai Home & Kids',
    primaryColor: '#0f766e',
    logo: IMG.kitchen,
    description:
      'Everyday Bangladeshi home, kitchen appliances, cotton bedsheets, Islamic essentials, and baby & kids care delivered to your door.',
    banner: {
      title: 'Smart Home, Kitchen & Kids Bazar',
      subtitle: 'Quality Living for Bangladeshi Families',
      description:
        'Shop non-stick cookware, electric kettles, 100% cotton Dhaka bedsheets, Turkish prayer mats, and baby essentials.',
      buttonText: 'Shop Home & Kids',
      buttonLink: '/products',
      showAnnouncement: true,
      announcementText:
        'Flat ৳60 Delivery Inside Dhaka • Cash on Delivery & 7-Day Easy Exchange Across Bangladesh!',
      isSliding: true,
      announcementBgColor: '#134e4a',
      announcementTextColor: '#ffffff',
      images: [
        { public_id: 'seed/hk-banner-1', secure_url: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=1600&q=80' },
        { public_id: 'seed/hk-banner-2', secure_url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=1600&q=80' },
        { public_id: 'seed/hk-banner-3', secure_url: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=1600&q=80' },
      ],
    },
    footer: {
      socialLinks: {
        facebook: 'https://facebook.com/masheco',
        youtube: 'https://youtube.com/@masheco',
        tiktok: 'https://tiktok.com/@masheco',
      },
      contactInfo: {
        email: 'ghorsajai@masheco.com',
        phone: '+880 1500-556677',
        address: 'Sector 7, Uttara, Dhaka-1230, Bangladesh',
      },
      policies: {
        aboutUs: 'GhorSajai curates durable kitchenware, home decor, Islamic gifts, and safe baby products for Bangladeshi households.',
        privacyPolicy: 'Your address and family order history are securely protected.',
        termsAndConditions: 'Inspect your parcel at delivery; 7-day replacement for transit damage.',
        returnPolicy: '7-day hassle-free return on unused products in original packaging.',
      },
      copyrightText: '© 2026 GhorSajai Home & Kids. All rights reserved. Powered by MASH ECO.',
    },
    categories: [
      { id: 'kitchen_app', en: 'Kitchen Appliances', bn: 'কিচেন অ্যাপ্লায়েন্স', img: IMG.kitchen },
      { id: 'cookware', en: 'Cookware & Utensils', bn: 'হাঁড়ি-পাতিল ও কুকওয়্যার', img: IMG.cookware },
      { id: 'bedding', en: 'Bedsheets & Comforters', bn: 'বেডশিট ও কমফোর্টার', img: IMG.bedding },
      { id: 'decor', en: 'Home Decor & Lamps', bn: 'হোম ডেকোর ও ল্যাম্প', img: IMG.decor },
      { id: 'organizer', en: 'Storage & Organizers', bn: 'স্টোরেজ ও অর্গানাইজার', img: IMG.organizer },
      { id: 'baby_care', en: 'Baby Diapers & Care', bn: 'বেবি ডায়াপার ও কেয়ার', img: IMG.baby },
      { id: 'kids_toys', en: 'Kids Toys & Learning', bn: 'বাচ্চাদের খেলনা ও শিক্ষা', img: IMG.toys },
      { id: 'islamic', en: 'Prayer Mats & Islamic', bn: 'জায়নামাজ ও ইসলামিক', img: IMG.prayer },
      { id: 'cleaning', en: 'Cleaning Essentials', bn: 'ক্লিনিং সামগ্রী', img: IMG.cleaning },
      { id: 'crockery', en: 'Dining & Crockery Sets', bn: 'ডাইনিং ও ক্রোকারিজ', img: IMG.crockery },
    ],
    products: [
      // kitchen_app (10)
      { cat: 'kitchen_app', title: 'Miyako 2.0L Stainless Steel Electric Kettle', brand: 'Miyako', price: 1250, unit: 'box', weight: 1.1, img: IMG.kitchen, desc: '1500W fast-boil auto-shutoff electric kettle.' },
      { cat: 'kitchen_app', title: '750W 3-in-1 Heavy Duty Mixer Grinder', brand: 'Walton', price: 3450, unit: 'box', weight: 3.5, img: IMG.kitchen, desc: '3 stainless steel jars for spices, chutney & smoothies.' },
      { cat: 'kitchen_app', title: '4.5L Digital Oil-Free Air Fryer', brand: 'Philips Style', price: 6850, unit: 'box', weight: 4.5, img: IMG.kitchen, desc: 'Crispy fries & chicken with 85% less oil.' },
      { cat: 'kitchen_app', title: '2.8L Non-Stick Electric Rice Cooker', brand: 'Miyako', price: 2450, unit: 'box', weight: 3.2, img: IMG.kitchen, desc: 'Keep-warm function with steamer tray.' },
      { cat: 'kitchen_app', title: '2-Slice Non-Stick Sandwich Maker', brand: 'Vision', price: 1450, unit: 'box', weight: 1.4, img: IMG.kitchen, desc: 'Quick crispy breakfast toastie maker.' },
      { cat: 'kitchen_app', title: 'Rechargeable Electric Garlic & Meat Chopper', brand: 'GhorSajai', price: 750, unit: 'box', weight: 0.4, img: IMG.kitchen, desc: 'USB-C 250ml mini food processor.' },
      { cat: 'kitchen_app', title: 'Portable USB Rechargeable Juice Blender', brand: 'Xiaomi', price: 1350, unit: 'box', weight: 0.55, img: IMG.kitchen, desc: '6-blade smoothie maker cup.' },
      { cat: 'kitchen_app', title: '2000W Infrared Touch Induction Cooker', brand: 'Vision', price: 3650, unit: 'box', weight: 2.6, img: IMG.kitchen, desc: 'Works with any flat-bottom cookware.' },
      { cat: 'kitchen_app', title: 'Digital Kitchen Food Weighing Scale (10kg)', brand: 'GhorSajai', price: 520, unit: 'box', weight: 0.35, img: IMG.kitchen, desc: '1g precision baking & cooking scale.' },
      { cat: 'kitchen_app', title: 'Handheld Electric Milk Frother & Egg Beater', brand: 'GhorSajai', price: 450, unit: 'box', weight: 0.2, img: IMG.kitchen, desc: 'USB rechargeable cappuccino frother.' },

      // cookware (10)
      { cat: 'cookware', title: 'Granite Non-Stick 7-Piece Cookware Set', brand: 'Kiam', price: 4850, unit: 'box', weight: 5.5, img: IMG.cookware, desc: 'Casserole, Frypan, Karai & Tawa with tempered glass lids.' },
      { cat: 'cookware', title: 'Heavy Cast Iron Tawa (Ruti Tawa 11-inch)', brand: 'Deshi Craft', price: 890, unit: 'piece', weight: 1.8, img: IMG.cookware, desc: 'Pre-seasoned pure iron tawa for soft rotis.' },
      { cat: 'cookware', title: '5-Liter Stainless Steel Pressure Cooker', brand: 'Kiam', price: 2450, unit: 'box', weight: 2.8, img: IMG.cookware, desc: 'Induction-compatible thick base pressure cooker.' },
      { cat: 'cookware', title: 'Non-Stick Deep Karai with Glass Lid (26cm)', brand: 'RFL', price: 1350, unit: 'piece', weight: 1.5, img: IMG.cookware, desc: 'PFOA-free 3-layer German coating.' },
      { cat: 'cookware', title: '12-Piece Silicone Cooking Spoon & Spatula Set', brand: 'GhorSajai', price: 950, unit: 'set', weight: 0.8, img: IMG.cookware, desc: 'Heat-resistant wooden handle kitchen utensils with holder.' },
      { cat: 'cookware', title: '3-Tier Stainless Steel Steamer & Momo Pot', brand: 'Kiam', price: 1850, unit: 'box', weight: 2.1, img: IMG.cookware, desc: 'Multi-purpose steamer for momos & pitha.' },
      { cat: 'cookware', title: 'Bamboo Chopping Board & Chef Knife Set', brand: 'GhorSajai', price: 790, unit: 'set', weight: 0.9, img: IMG.cookware, desc: 'Anti-bacterial heavy bamboo cutting board.' },
      { cat: 'cookware', title: 'Oil Dispenser Glass Bottle 500ml (2-Pack)', brand: 'GhorSajai', price: 590, unit: 'set', weight: 0.65, img: IMG.cookware, desc: 'Drip-free auto-flip spout oil bottles.' },
      { cat: 'cookware', title: 'Insulated Hotpot Casserole Set (3-Piece)', brand: 'RFL', price: 1650, unit: 'set', weight: 1.9, img: IMG.cookware, desc: 'Keeps roti, rice & curry hot for 6 hours.' },
      { cat: 'cookware', title: 'Multipurpose Vegetable Mandoline Slicer 12-in-1', brand: 'GhorSajai', price: 850, unit: 'box', weight: 0.8, img: IMG.cookware, desc: 'Fast onion, potato & salad dicer.' },

      // bedding (10)
      { cat: 'bedding', title: '100% Cotton King Size Bedsheet + 2 Pillow Covers', brand: 'Dhaka Loom', price: 1350, unit: 'set', weight: 1.2, img: IMG.bedding, desc: 'Breathable soft 250TC pure Bangladeshi cotton bedsheet.' },
      { cat: 'bedding', title: '4-Piece Microfiber Soft Comforter Set - King', brand: 'HomeTex', price: 3250, unit: 'set', weight: 3.2, img: IMG.bedding, desc: 'All-season lightweight AC comforter with bedsheet & pillowcases.' },
      { cat: 'bedding', title: 'Orthopedic Memory Foam Cervical Pillow', brand: 'HomeTex', price: 1450, unit: 'piece', weight: 1.1, img: IMG.bedding, desc: 'Neck-support ergonomic sleeping pillow.' },
      { cat: 'bedding', title: 'Waterproof Terry Cotton Mattress Protector (King)', brand: 'HomeTex', price: 1290, unit: 'piece', weight: 0.9, img: IMG.bedding, desc: 'Noiseless breathable spill-proof fitted cover.' },
      { cat: 'bedding', title: 'Traditional Hand-Stitched Nakshi Kantha (King)', brand: 'Jamalpur Craft', price: 2850, unit: 'piece', weight: 1.5, img: IMG.bedding, desc: 'Authentic Jamalpur artisan hand-embroidered cotton kantha.' },
      { cat: 'bedding', title: 'Foldable Pop-Up Mosquito Net (King Size)', brand: 'GhorSajai', price: 950, unit: 'piece', weight: 1.1, img: IMG.bedding, desc: 'Double-door zipper instant mosquito net.' },
      { cat: 'bedding', title: 'Hotel Quality Microfiber Pillows (Pair)', brand: 'HomeTex', price: 1150, unit: 'pair', weight: 1.6, img: IMG.bedding, desc: 'Plush washable siliconized fiber pillows.' },
      { cat: 'bedding', title: 'Jacquard Blackout Window Curtains (2 Panels)', brand: 'Dhaka Loom', price: 1850, unit: 'pair', weight: 1.4, img: IMG.bedding, desc: '7ft eyelet heat-blocking bedroom curtains.' },
      { cat: 'bedding', title: 'Anti-Slip Microfiber Bath Mat & Runner', brand: 'HomeTex', price: 550, unit: 'piece', weight: 0.45, img: IMG.bedding, desc: 'Super absorbent memory foam bathroom mat.' },
      { cat: 'bedding', title: 'Turkish Velvet Cushion Covers (5-Piece Set)', brand: 'Dhaka Loom', price: 890, unit: 'set', weight: 0.5, img: IMG.bedding, desc: '16x16 inch golden-piped sofa cushion covers.' },

      // decor (10)
      { cat: 'decor', title: '3D Moon Touch Night Lamp with Wooden Stand', brand: 'GhorSajai', price: 850, unit: 'box', weight: 0.4, img: IMG.decor, desc: '16-color remote + touch rechargeable moon lamp.' },
      { cat: 'decor', title: 'Islamic Calligraphy Wooden Wall Art (3-Panel)', brand: 'Artisan BD', price: 1450, unit: 'set', weight: 1.2, img: IMG.decor, desc: 'Laser-cut matte black MDF Ayatul Kursi / Bismillah frame.' },
      { cat: 'decor', title: 'Artificial Money Plant Creeper Vine (6-Pack)', brand: 'GhorSajai', price: 490, unit: 'pack', weight: 0.25, img: IMG.decor, desc: 'Washable realistic balcony & room greenery.' },
      { cat: 'decor', title: 'Nordic Ceramic Flower Vase Matte White', brand: 'Artisan BD', price: 790, unit: 'piece', weight: 0.65, img: IMG.decor, desc: 'Minimalist ribbed ceramic centerpiece vase.' },
      { cat: 'decor', title: 'Warm Fairy String Lights Copper Wire (10m)', brand: 'GlowTech', price: 320, unit: 'piece', weight: 0.1, img: IMG.decor, desc: 'USB + plug-in cozy bedroom LED string.' },
      { cat: 'decor', title: 'Silent Sweep Modern Wall Clock (12-inch)', brand: 'GhorSajai', price: 950, unit: 'box', weight: 0.75, img: IMG.decor, desc: 'Non-ticking rose-gold frame wall clock.' },
      { cat: 'decor', title: 'Aromatic Soy Wax Scented Candles (3-Jar Set)', brand: 'Artisan BD', price: 750, unit: 'set', weight: 0.55, img: IMG.decor, desc: 'Lavender, Vanilla & Jasmine relaxing candles.' },
      { cat: 'decor', title: '3-Tier Bamboo Corner Plant Stand', brand: 'Artisan BD', price: 1650, unit: 'box', weight: 2.2, img: IMG.decor, desc: 'Space-saving balcony indoor plant rack.' },
      { cat: 'decor', title: 'Bohemian Woven Macrame Wall Hanging', brand: 'Artisan BD', price: 690, unit: 'piece', weight: 0.35, img: IMG.decor, desc: 'Hand-knotted cotton rope wall tapestry.' },
      { cat: 'decor', title: 'Ultrasonic Mist Aroma Diffuser Humidifier', brand: 'GhorSajai', price: 1150, unit: 'box', weight: 0.4, img: IMG.decor, desc: '7-color LED wood-grain essential oil diffuser.' },

      // organizer (10)
      { cat: 'organizer', title: '6-Layer Non-Woven Foldable Shoe Rack', brand: 'RFL', price: 1150, unit: 'box', weight: 1.8, img: IMG.organizer, desc: 'Dustproof zippered 18-pair shoe cabinet.' },
      { cat: 'organizer', title: '360° Rotating Cosmetic & Skincare Organizer', brand: 'GhorSajai', price: 790, unit: 'box', weight: 0.85, img: IMG.organizer, desc: 'Adjustable height clear acrylic dressing table rack.' },
      { cat: 'organizer', title: '2-Tier Under-Sink Sliding Kitchen Rack', brand: 'GhorSajai', price: 1050, unit: 'box', weight: 1.2, img: IMG.organizer, desc: 'Pull-out basket organizer for bottles & detergents.' },
      { cat: 'organizer', title: 'Airtight Cereal & Spice Kitchen Containers (6-Pack)', brand: 'RFL', price: 1350, unit: 'set', weight: 1.4, img: IMG.organizer, desc: 'BPA-free stackable modular pantry jars.' },
      { cat: 'organizer', title: 'Wardrobe Shirt & Saree Storage Boxes (3-Pack)', brand: 'HomeTex', price: 890, unit: 'set', weight: 0.9, img: IMG.organizer, desc: 'Washable steel-frame linen closet organizers.' },
      { cat: 'organizer', title: 'Wall-Mounted Magnetic Knife & Spice Shelf', brand: 'GhorSajai', price: 950, unit: 'piece', weight: 0.75, img: IMG.organizer, desc: 'No-drill adhesive kitchen wall rack.' },
      { cat: 'organizer', title: 'Foldable Cotton Laundry Hamper Basket', brand: 'HomeTex', price: 650, unit: 'piece', weight: 0.5, img: IMG.organizer, desc: 'Waterproof inner lining tall clothes basket.' },
      { cat: 'organizer', title: '3-Tier Rolling Kitchen Utility Trolley Cart', brand: 'RFL', price: 1850, unit: 'box', weight: 2.5, img: IMG.organizer, desc: '360° lockable wheels vegetable & bathroom cart.' },
      { cat: 'organizer', title: 'Fridge Side Door Storage Bins (4-Pack)', brand: 'GhorSajai', price: 690, unit: 'set', weight: 0.6, img: IMG.organizer, desc: 'Clear pull-handle refrigerator organizer trays.' },
      { cat: 'organizer', title: 'Travel Packing Cubes 6-Piece Luggage Set', brand: 'HomeTex', price: 750, unit: 'set', weight: 0.4, img: IMG.organizer, desc: 'Mesh breathable suitcase organizer bags.' },

      // baby_care (10)
      { cat: 'baby_care', title: 'NeoCare Super Dry Pants Diaper (M - 48 Pcs)', brand: 'NeoCare', price: 980, unit: 'pack', weight: 1.3, img: IMG.baby, desc: '12-hour leak-lock soft cottony baby pants.' },
      { cat: 'baby_care', title: 'Johnson’s Baby Top-to-Toe Wash (500ml)', brand: 'Johnsons', price: 790, unit: 'bottle', weight: 0.55, img: IMG.baby, desc: 'No More Tears pH-balanced newborn bath wash.' },
      { cat: 'baby_care', title: 'Kodomo Baby Soft Wipes 80 Pcs (3-Pack)', brand: 'Kodomo', price: 480, unit: 'pack', weight: 0.9, img: IMG.baby, desc: 'Alcohol-free aloe vera gentle baby wipes.' },
      { cat: 'baby_care', title: 'BPA-Free Anti-Colic Baby Feeding Bottle (260ml)', brand: 'Philips Avent', price: 850, unit: 'piece', weight: 0.15, img: IMG.baby, desc: 'Natural latch soft silicone nipple bottle.' },
      { cat: 'baby_care', title: 'Foldable Ergonomic Baby Carrier Kangaroo Bag', brand: 'BabyCare BD', price: 1350, unit: 'box', weight: 0.6, img: IMG.baby, desc: 'Breathable 4-position padded baby carrier.' },
      { cat: 'baby_care', title: '100% Cotton Newborn Kantha & Swaddle (3-Pack)', brand: 'Deshi Baby', price: 750, unit: 'pack', weight: 0.45, img: IMG.baby, desc: 'Ultra-soft muslin cotton baby wraps.' },
      { cat: 'baby_care', title: 'Portable Waterproof Baby Diaper Changing Mat', brand: 'BabyCare BD', price: 450, unit: 'piece', weight: 0.25, img: IMG.baby, desc: 'Washable cushioned travel changing pad.' },
      { cat: 'baby_care', title: 'Johnson’s Baby Milk + Rice Lotion (500ml)', brand: 'Johnsons', price: 820, unit: 'bottle', weight: 0.55, img: IMG.baby, desc: '24-hour gentle moisture for baby skin.' },
      { cat: 'baby_care', title: 'Silicone Baby Fruit Nibbler & Bib Set', brand: 'BabyCare BD', price: 390, unit: 'set', weight: 0.15, img: IMG.baby, desc: 'Food-grade silicone weaning feeder + pocket bib.' },
      { cat: 'baby_care', title: 'Digital Non-Contact Forehead Baby Thermometer', brand: 'GhorSajai', price: 1150, unit: 'box', weight: 0.2, img: IMG.baby, desc: '1-second infrared fever alert thermometer.' },

      // kids_toys (10)
      { cat: 'kids_toys', title: '8.5-inch LCD Writing & Drawing Tablet Pad', brand: 'KidsJoy', price: 350, unit: 'box', weight: 0.2, img: IMG.toys, desc: 'Eye-safe erasable digital slate for kids.' },
      { cat: 'kids_toys', title: 'Magnetic Building Blocks Tile Set (42 Pcs)', brand: 'KidsJoy', price: 1450, unit: 'box', weight: 1.1, img: IMG.toys, desc: 'STEM creative 3D magnetic construction toys.' },
      { cat: 'kids_toys', title: 'Bangla & English Talking Flash Card Reader', brand: 'EduBD', price: 690, unit: 'box', weight: 0.35, img: IMG.toys, desc: '112 double-sided interactive learning cards.' },
      { cat: 'kids_toys', title: 'High-Speed Stunt 360° Remote Control Car', brand: 'KidsJoy', price: 1250, unit: 'box', weight: 0.65, img: IMG.toys, desc: 'Rechargeable double-sided flip RC car.' },
      { cat: 'kids_toys', title: 'Wooden Montessori Shape & Alphabet Puzzle', brand: 'EduBD', price: 590, unit: 'set', weight: 0.5, img: IMG.toys, desc: 'Non-toxic smooth wooden early learning board.' },
      { cat: 'kids_toys', title: 'Foldable Kids Princess / Space Play Tent', brand: 'KidsJoy', price: 1390, unit: 'box', weight: 1.2, img: IMG.toys, desc: 'Indoor/outdoor breathable mesh playhouse.' },
      { cat: 'kids_toys', title: '64-Piece Deluxe Art & Watercolor Drawing Box', brand: 'EduBD', price: 950, unit: 'box', weight: 0.85, img: IMG.toys, desc: 'Crayons, oil pastels, markers & color pencils.' },
      { cat: 'kids_toys', title: '3-Wheel LED Light Kids Kick Scooter', brand: 'KidsJoy', price: 2250, unit: 'box', weight: 2.3, img: IMG.toys, desc: 'Height-adjustable lean-to-steer foldable scooter.' },
      { cat: 'kids_toys', title: 'Soft Plush Teddy Bear Giant (3 Feet)', brand: 'KidsJoy', price: 1550, unit: 'piece', weight: 1.4, img: IMG.toys, desc: 'Washable ultra-soft gift teddy bear.' },
      { cat: 'kids_toys', title: 'Doctor & Kitchen Pretend Play Suitcase', brand: 'EduBD', price: 990, unit: 'box', weight: 0.75, img: IMG.toys, desc: 'Roleplay educational toy set with carry case.' },

      // islamic (10)
      { cat: 'islamic', title: 'Turkish Velvet Padded Prayer Mat (Jaynamaz)', brand: 'Sunnah Hub', price: 950, unit: 'piece', weight: 0.75, img: IMG.prayer, desc: 'Thick orthopedic memory-soft Turkish velvet jaynamaz.' },
      { cat: 'islamic', title: 'Digital LED Finger Tasbih Counter (5-Pack)', brand: 'Sunnah Hub', price: 390, unit: 'pack', weight: 0.12, img: IMG.prayer, desc: 'Resettable LCD zikr counter.' },
      { cat: 'islamic', title: '30-Para Color-Coded Tajweed Quran Gift Box', brand: 'Sunnah Hub', price: 1250, unit: 'box', weight: 1.3, img: IMG.prayer, desc: 'Velvet hardbound Madani script Quran.' },
      { cat: 'islamic', title: 'Wooden Folding Rehal (Quran Stand)', brand: 'Artisan BD', price: 650, unit: 'piece', weight: 0.7, img: IMG.prayer, desc: 'Hand-carved Sheesham wood book holder.' },
      { cat: 'islamic', title: 'Ramadan & Eid Luxury Islamic Gift Hamper', brand: 'Sunnah Hub', price: 2150, unit: 'box', weight: 1.5, img: IMG.prayer, desc: 'Turkish Jaynamaz + 99-Bead Tasbih + Royal Oud Attar + Tupi.' },
      { cat: 'islamic', title: 'Turkish Knit Cotton Tupi (3-Pack)', brand: 'Sunnah Hub', price: 450, unit: 'pack', weight: 0.15, img: IMG.prayer, desc: 'Breathable stretchable prayer caps.' },
      { cat: 'islamic', title: 'Ceramic Electric Bakhoor & Oud Burner', brand: 'Sunnah Hub', price: 1150, unit: 'box', weight: 0.55, img: IMG.prayer, desc: 'Safe smokeless incense burner.' },
      { cat: 'islamic', title: '99-Bead Natural Sandalwood Tasbih', brand: 'Sunnah Hub', price: 490, unit: 'piece', weight: 0.12, img: IMG.prayer, desc: 'Fragrant smooth 8mm wooden prayer beads.' },
      { cat: 'islamic', title: 'Travel Pocket Waterproof Jaynamaz with Compass', brand: 'Sunnah Hub', price: 420, unit: 'piece', weight: 0.15, img: IMG.prayer, desc: 'Weighted corners nylon pocket prayer mat.' },
      { cat: 'islamic', title: 'Kids Interactive Namaz Learning Prayer Mat', brand: 'EduBD', price: 1650, unit: 'box', weight: 0.85, img: IMG.prayer, desc: 'Touch-sensitive audio guide for Wudu & Salah.' },

      // cleaning (10)
      { cat: 'cleaning', title: '360° Spin Bucket Floor Mop + 2 Microfiber Heads', brand: 'RFL', price: 1350, unit: 'box', weight: 2.2, img: IMG.cleaning, desc: 'Stainless steel wringer spin mop set.' },
      { cat: 'cleaning', title: 'Extendable Ceiling Fan & AC Microfiber Duster', brand: 'GhorSajai', price: 450, unit: 'piece', weight: 0.35, img: IMG.cleaning, desc: '100-inch bendable telescopic cobweb cleaner.' },
      { cat: 'cleaning', title: '7-in-1 Handheld Electric Spin Scrubber', brand: 'GhorSajai', price: 1650, unit: 'box', weight: 0.9, img: IMG.cleaning, desc: 'Rechargeable bathroom tile & kitchen sink brush.' },
      { cat: 'cleaning', title: 'Magnetic Double-Sided Window Glass Cleaner', brand: 'GhorSajai', price: 790, unit: 'box', weight: 0.5, img: IMG.cleaning, desc: 'Clean outside apartment glass safely from inside.' },
      { cat: 'cleaning', title: 'Silicone Flexible Toilet Brush with Wall Holder', brand: 'RFL', price: 380, unit: 'piece', weight: 0.3, img: IMG.cleaning, desc: 'Hygienic quick-dry TPR bristles.' },
      { cat: 'cleaning', title: 'Reusable Lint Remover Roller for Clothes & Sofa', brand: 'GhorSajai', price: 320, unit: 'piece', weight: 0.18, img: IMG.cleaning, desc: 'Removes pet hair & dust effortlessly.' },
      { cat: 'cleaning', title: 'Kitchen Waterproof Oil-Proof Marble Sticker (5m)', brand: 'GhorSajai', price: 490, unit: 'roll', weight: 0.4, img: IMG.cleaning, desc: 'Self-adhesive heat-resistant countertop wallpaper.' },
      { cat: 'cleaning', title: 'Heavy-Duty Dishwashing Silicone Gloves', brand: 'RFL', price: 350, unit: 'pair', weight: 0.22, img: IMG.cleaning, desc: 'Built-in scrubber palm heat-resistant gloves.' },
      { cat: 'cleaning', title: 'Mini Rechargeable Car & Keyboard Vacuum', brand: 'Baseus', price: 1450, unit: 'box', weight: 0.55, img: IMG.cleaning, desc: 'High-suction cordless dust blower & vacuum.' },
      { cat: 'cleaning', title: 'Activated Charcoal Fridge & Shoe Deodorizer (4-Pack)', brand: 'GhorSajai', price: 450, unit: 'pack', weight: 0.3, img: IMG.cleaning, desc: 'Natural bamboo charcoal odor absorbers.' },

      // crockery (10)
      { cat: 'crockery', title: '24-Piece Melamine Unbreakable Dinner Set', brand: 'RFL', price: 2450, unit: 'box', weight: 3.8, img: IMG.crockery, desc: 'Floral matte finish family dining plates & bowls.' },
      { cat: 'crockery', title: 'Double-Wall Insulated Glass Coffee Mugs (Set of 2)', brand: 'GhorSajai', price: 790, unit: 'box', weight: 0.45, img: IMG.crockery, desc: '350ml borosilicate heat-resistant latte mugs.' },
      { cat: 'crockery', title: '24-Piece Golden Stainless Steel Cutlery Set', brand: 'GhorSajai', price: 1850, unit: 'box', weight: 1.4, img: IMG.crockery, desc: 'Spoon, fork, knife & teaspoon with gift stand.' },
      { cat: 'crockery', title: '1-Liter Vacuum Insulated Steel Water Flask', brand: 'Milton Style', price: 950, unit: 'box', weight: 0.5, img: IMG.crockery, desc: 'Keeps water ice-cold 24h & tea hot 12h.' },
      { cat: 'crockery', title: '3-Compartment Leakproof Steel Bento Lunch Box', brand: 'GhorSajai', price: 890, unit: 'box', weight: 0.55, img: IMG.crockery, desc: '304 food-grade stainless steel tiffin box.' },
      { cat: 'crockery', title: 'Ceramic Pasta & Soup Serving Bowls (Set of 4)', brand: 'Shinepukur Style', price: 1350, unit: 'box', weight: 1.8, img: IMG.crockery, desc: 'Microwave & dishwasher safe deep bowls.' },
      { cat: 'crockery', title: 'Borosilicate Glass Baking & Serving Dish (2-Pack)', brand: 'GhorSajai', price: 1150, unit: 'box', weight: 1.6, img: IMG.crockery, desc: 'Oven & microwave safe lasagna/pudding trays.' },
      { cat: 'crockery', title: '6-Piece Crystal Water & Juice Glass Set', brand: 'Shinepukur Style', price: 850, unit: 'box', weight: 1.5, img: IMG.crockery, desc: 'Heavy-base lead-free 320ml tumblers.' },
      { cat: 'crockery', title: 'Wooden Serving Tray Set (3 Nested Sizes)', brand: 'Artisan BD', price: 1250, unit: 'set', weight: 1.3, img: IMG.crockery, desc: 'Handcrafted teak-finish tea & snack trays.' },
      { cat: 'crockery', title: 'Glass French Press Coffee & Tea Maker (600ml)', brand: 'GhorSajai', price: 1050, unit: 'box', weight: 0.55, img: IMG.crockery, desc: 'Stainless steel mesh plunger brewer.' },
    ],
  },

  // 6. Sunnah & Royal Perfumes (Attar & Perfume BD) (10 categories x 10 products = 100)
  {
    presetKey: 'bd-perfume',
    defaultSubdomain: 'attarbd',
    defaultThemeId: 'design-05',
    nicheLabel: 'Attar & Perfume BD',
    name: 'Sunnah & Royal Perfumes',
    primaryColor: '#78350f',
    logo: IMG.attarBottle,
    description:
      'Bangladesh’s premier destination for authentic Arabian Oud attars, long-lasting French-inspired EDPs, Kasturi musk, Bakhoor incense, and luxury gift boxes.',
    banner: {
      title: 'Royal Arabian Attar & Luxury Perfumes',
      subtitle: 'Alcohol-Free Concentrated Oud, Musk & Designer Scents',
      description:
        'Experience 12–24 hour projection with pure Oud, Kasturi, White Musk, and imported Lattafa & Al-Haramain fragrances delivered across Bangladesh.',
      buttonText: 'Explore Scents',
      buttonLink: '/products',
      showAnnouncement: true,
      announcementText:
        'Eid & Jummah Special: Buy 2 Attar Combos & Get Free Pocket Atomizer • Cash on Delivery All BD!',
      isSliding: true,
      announcementBgColor: '#451a03',
      announcementTextColor: '#ffffff',
      images: [
        { public_id: 'seed/attar-b1', secure_url: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=1600&q=80' },
        { public_id: 'seed/attar-b2', secure_url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=1600&q=80' },
        { public_id: 'seed/attar-b3', secure_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1600&q=80' },
      ],
    },
    footer: {
      socialLinks: { facebook: 'https://facebook.com/masheco', youtube: 'https://youtube.com/@masheco', tiktok: 'https://tiktok.com/@masheco' },
      contactInfo: { email: 'attarbd@masheco.com', phone: '+880 1711-667788', address: 'Baitul Mukarram North Gate, Dhaka-1000, Bangladesh' },
      policies: {
        aboutUs: 'Sunnah & Royal Perfumes curates 100% pure alcohol-free attars, agarwood oils, and designer perfumes in Bangladesh.',
        privacyPolicy: 'Your personal order details and contact info remain strictly private.',
        termsAndConditions: 'Nationwide cash on delivery with 7-day replacement for transit leakage.',
        returnPolicy: 'Unopened sealed boxes can be exchanged or returned within 7 days.',
      },
      copyrightText: '© 2026 Sunnah & Royal Perfumes. All rights reserved. Powered by MASH ECO.',
    },
    categories: [
      { id: 'arabian_oud', en: 'Arabian Oud Attar', bn: 'এরাবিয়ান উদ আতর', img: IMG.attarBottle },
      { id: 'french_attar', en: 'Inspired Designer Attar', bn: 'ডিজাইনার আতর', img: IMG.perfume2 },
      { id: 'musk_amber', en: 'Kasturi Musk & Amber', bn: 'কস্তুরী মেশক ও আম্বর', img: IMG.attarBottle },
      { id: 'mens_edp', en: 'Men’s Luxury EDP', bn: 'পুরুষদের পারফিউম', img: IMG.perfume },
      { id: 'womens_edp', en: 'Women’s Floral EDP', bn: 'নারীদের পারফিউম', img: IMG.perfume3 },
      { id: 'bakhoor', en: 'Bakhoor & Burners', bn: 'বাখুর ও ধূপদানি', img: IMG.perfume3 },
      { id: 'pocket_rollon', en: 'Pocket Roll-Ons (6ml)', bn: 'পকেট রোল-অন', img: IMG.attarBottle },
      { id: 'gift_boxes', en: 'Luxury Attar Gift Boxes', bn: 'আতর গিফট বক্স', img: IMG.perfume2 },
      { id: 'body_mist', en: 'Fresh Body Mists', bn: 'বডি মিস্ট', img: IMG.perfume },
      { id: 'car_home', en: 'Car & Room Perfumes', bn: 'কার ও রুম স্প্রে', img: IMG.perfume3 },
    ],
    products: [
      // Each category gets 10 distinct items (100 total)
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'arabian_oud',
        title: ['Royal Kambodi Oud (12ml)', 'Sylheti Agarwood Pure Oud (6ml)', 'Ameer Al Oud Gold (12ml)', 'Oud Ispahan Concentrated (12ml)', 'Sultan Al Oud Reserve (12ml)', 'White Oud Fresh Blend (12ml)', 'Black Oud Intense (12ml)', 'Sheikh Al Shuyukh Attar (12ml)', 'Makkah Kiswah Special Oud (6ml)', 'Shahi Dehnal Oud (6ml)'][j]!,
        brand: ['Al-Haramain', 'Sunnah Scents', 'Swiss Arabian', 'Ajmal'][j % 4]!,
        price: [1250, 1850, 790, 950, 890, 690, 990, 1150, 1450, 2250][j]!,
        unit: 'bottle', weight: 0.1, img: j % 2 === 0 ? IMG.attarBottle : IMG.perfume,
        desc: 'Pure alcohol-free Arabian Oud oil with 16+ hours lasting power on clothes.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'french_attar',
        title: ['Sauvage Elixir Inspired Attar (12ml)', 'Creed Aventus Royal Attar (12ml)', 'Bleu de Chanel Inspired Oil (12ml)', 'Baccarat Rouge 540 Attar (12ml)', 'Acqua Di Gio Fresh Attar (12ml)', 'YSL Y Intense Attar (12ml)', 'Tom Ford Ombre Leather Attar (12ml)', 'Versace Eros Inspired Oil (12ml)', 'Dior Homme Intense Attar (12ml)', 'Paco Rabanne 1 Million Attar (12ml)'][j]!,
        brand: 'Dhaka Scents',
        price: [650, 790, 690, 850, 590, 650, 890, 620, 750, 650][j]!,
        unit: 'bottle', weight: 0.1, img: [IMG.perfume2, IMG.perfume3, IMG.perfume4, IMG.perfume5, IMG.perfume6, IMG.perfume][j % 6]!,
        desc: 'High-concentration French perfume oil (non-alcoholic) crafted for BD weather.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'musk_amber',
        title: ['Kasturi Black Musk (6ml)', 'White Tahara Musk (12ml)', 'Royal Ambergris Oil (6ml)', 'Jannatul Firdaus Classic (12ml)', 'Madinah Rose & Musk (12ml)', 'Sandalwood Mysore Musk (12ml)', 'Golden Saffron Musk (6ml)', 'Mukhallat Emirates (12ml)', 'Misk Rijali Smooth (12ml)', 'Sultan Amber Wood (12ml)'][j]!,
        brand: ['Sunnah Scents', 'Al-Haramain'][j % 2]!,
        price: [750, 590, 950, 450, 620, 890, 1050, 780, 690, 850][j]!,
        unit: 'bottle', weight: 0.08, img: [IMG.attarBottle, IMG.perfume2, IMG.perfume4][j % 3]!,
        desc: 'Traditional creamy musk and warm ambergris attar for Jummah & daily Sunnah.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'mens_edp',
        title: ['Armaf Club de Nuit Intense Man (105ml)', 'Lattafa Asad Black EDP (100ml)', 'Afnan 9PM Rebel EDP (100ml)', 'Rasasi Hawas Ice Men (100ml)', 'Lattafa Fakhar Black (100ml)', 'Ajmal Kuro Men EDP (90ml)', 'Al Rehab Silver Spray (50ml)', 'DavidOff Cool Water Style (100ml)', 'Lattafa Badee Al Oud Honor (100ml)', 'Wild Stone Edge Men EDP (100ml)'][j]!,
        brand: ['Armaf', 'Lattafa', 'Afnan', 'Rasasi', 'Ajmal'][j % 5]!,
        price: [3650, 2450, 3250, 3950, 2350, 2150, 1150, 2850, 2650, 850][j]!,
        unit: 'bottle', weight: 0.38, img: [IMG.perfume2, IMG.perfume5, IMG.perfume, IMG.perfume6][j % 4]!,
        desc: 'Long-lasting imported men’s Eau De Parfum with strong projection.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'womens_edp',
        title: ['Lattafa Yara Pink EDP (100ml)', 'Zara Red Vanilla Women (90ml)', 'Lattafa Nebras Vanilla Berry (100ml)', 'Armaf Club de Nuit Woman (105ml)', 'Afnan Modest Deux Pour Femme (100ml)', 'Zara Gardenia Floral EDP (90ml)', 'Ajmal Sacred Love Women (50ml)', 'Lattafa Eclaire Caramel (100ml)', 'Yardley English Rose EDT (125ml)', 'Rasasi Chastity Women (100ml)'][j]!,
        brand: ['Lattafa', 'Zara', 'Armaf', 'Ajmal', 'Rasasi'][j % 5]!,
        price: [2450, 2650, 3150, 2950, 3250, 2550, 1450, 3350, 1250, 1950][j]!,
        unit: 'bottle', weight: 0.35, img: [IMG.perfume3, IMG.perfume4, IMG.perfume6, IMG.perfume][j % 4]!,
        desc: 'Elegant, long-lasting women’s floral & gourmand fragrance.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'bakhoor',
        title: ['Bakhoor Al Khanjar Oud Chips (40g)', 'Electric Ceramic Bakhoor Burner', 'Nabeel Black Bakhoor Tablets (40g)', 'Charcoal Briquettes & Tong Pack (40 Pcs)', 'Oud Muattar Majlis Jar (50g)', 'USB Portable Mini Bakhoor Diffuser', 'Brass Traditional Mabkhara Burner', 'Bakhoor Ward Al Taif Rose (40g)', 'Sandalwood Dhoop & Oud Cones (50 Pcs)', 'Royal Bakhoor Starter Kit'][j]!,
        brand: 'Sunnah Scents',
        price: [590, 1150, 550, 290, 890, 1450, 950, 650, 390, 1650][j]!,
        unit: 'box', weight: 0.35, img: [IMG.attarBottle, IMG.tableLamp, IMG.attarBottle, IMG.attarBottle, IMG.perfume2, IMG.smarthome, IMG.tableLamp, IMG.perfume4, IMG.attarBottle, IMG.giftBox][j]!,
        desc: 'Aromatic Arabian home & mosque incense chips and burners.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'pocket_rollon',
        title: ['Al-Rehab Choco Musk Roll-On (6ml)', 'Al-Rehab Silver Roll-On (6ml)', 'Al-Rehab Sultan Roll-On (6ml)', 'Al-Rehab Soft Citrus Vanilla (6ml)', 'Al-Rehab Dalal Caramel (6ml)', 'Al-Rehab Sabaya Floral (6ml)', 'Al-Rehab Blanc Fresh (6ml)', 'Al-Rehab Lovely Musk (6ml)', 'Al-Rehab Lord Woody (6ml)', 'Al-Rehab 6-Pack Popular Combo'][j]!,
        brand: 'Al-Rehab',
        price: [250, 250, 250, 250, 250, 250, 250, 250, 250, 1350][j]!,
        unit: 'piece', weight: 0.05, img: [IMG.attarBottle, IMG.perfume5, IMG.perfume2, IMG.perfume4][j % 4]!,
        desc: 'Original Saudi pocket roll-on concentrated perfume oil.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'gift_boxes',
        title: ['5-in-1 Royal Attar Box (5x6ml)', 'Eid Mubarak Men’s Oud & Tupi Box', 'Couple His & Hers Perfume Duo Box', '10-Piece Discovery Attar Sample Kit', 'Wedding Groom Luxury Attar Hamper', 'Corporate Islamic Gift Box (Oud + Tasbih)', '3-Piece Arabian EDP Mini Set (3x30ml)', 'Jummah Sunnah Gift Box (Attar + Miswak)', 'Luxury Velvet Crystal Decanter Set', 'Premium Bakhoor & Oud Celebration Box'][j]!,
        brand: 'Sunnah Scents',
        price: [1450, 1950, 2850, 990, 3450, 1650, 2150, 890, 2250, 2450][j]!,
        unit: 'box', weight: 0.45, img: [IMG.giftBox, IMG.giftBox, IMG.perfume3, IMG.attarBottle, IMG.giftBox, IMG.quranGold, IMG.perfume2, IMG.giftBox, IMG.perfume4, IMG.giftBox][j]!,
        desc: 'Ready-to-gift velvet presentation box for Eid, weddings & birthdays.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'body_mist',
        title: ['Victoria’s Secret Velvet Petals Mist', 'BBW Into The Night Body Mist (236ml)', 'BBW Japanese Cherry Blossom Mist', 'Fogg Marco Men Body Spray (120ml)', 'Axe Dark Temptation Deodorant (150ml)', 'Nivea Fresh Active Men Spray (150ml)', 'Layer’r Wottagirl Mystic Island Mist', 'Armaf Club de Nuit Body Spray (200ml)', 'Lattafa Yara Perfumed Body Spray', 'Yardley Gentleman Classic Deo (150ml)'][j]!,
        brand: ['BBW', 'Victorias Secret', 'Fogg', 'Armaf', 'Nivea'][j % 5]!,
        price: [2150, 1950, 1950, 420, 450, 390, 380, 650, 590, 450][j]!,
        unit: 'bottle', weight: 0.25, img: [IMG.perfume4, IMG.perfume6, IMG.perfume5, IMG.perfume2][j % 4]!,
        desc: 'Refreshing all-day body mist & deodorant spray.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'car_home',
        title: ['Oud & Sandalwood Car Hanging Diffuser', 'Luxury Room Linen Spray - White Musk (250ml)', 'Reed Diffuser Set - Lavender & Vanilla', 'Car Dashboard Solar Perfume Spinner', 'Airwick Freshmatic Auto Room Refill', 'Anti-Tobacco Coffee Bean Car Air Freshener', 'Rose & Jasmine Prayer Room Mist (200ml)', 'Scented Wardrobe Sachet Bags (6-Pack)', 'Lemongrass Spa Essential Oil (30ml)', '5ml Refillable Travel Perfume Atomizer'][j]!,
        brand: 'Dhaka Scents',
        price: [450, 690, 890, 750, 650, 390, 550, 350, 420, 290][j]!,
        unit: 'piece', weight: 0.2, img: [IMG.attarBottle, IMG.perfume5, IMG.perfume4, IMG.perfume2, IMG.perfume6][j % 5]!,
        desc: 'Long-lasting aromatic freshener for cars, bedrooms & prayer spaces.'
      })),
    ],
  },

  // 7. PhoneBazar BD (Smartphones & Tablets BD) (10 categories x 10 products = 100)
  {
    presetKey: 'bd-mobile',
    defaultSubdomain: 'phonebazar',
    defaultThemeId: 'design-04',
    nicheLabel: 'Mobile & Smartphones BD',
    name: 'PhoneBazar BD',
    primaryColor: '#1d4ed8',
    logo: IMG.smartphone,
    description:
      'Bangladesh’s trusted smartphone & tablet shop — official iPhone, Samsung Galaxy, Xiaomi, Realme, Vivo, Pixel & OnePlus phones with 0% EMI and official warranty.',
    banner: {
      title: 'Official Smartphones & Flagship Deals',
      subtitle: 'iPhone, Samsung, Pixel, Xiaomi & OnePlus BD',
      description:
        '100% genuine sealed smartphones with official warranty, exchange facility, and express home delivery across all 64 districts.',
      buttonText: 'Browse Phones',
      buttonLink: '/products',
      showAnnouncement: true,
      announcementText:
        'Free Tempered Glass & Back Cover with Every Smartphone • Express Delivery Inside Dhaka in 3 Hours!',
      isSliding: true,
      announcementBgColor: '#1e3a8a',
      announcementTextColor: '#ffffff',
      images: [
        { public_id: 'seed/mob-b1', secure_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1600&q=80' },
        { public_id: 'seed/mob-b2', secure_url: 'https://images.unsplash.com/photo-1592890288564-76628a30a657?w=1600&q=80' },
        { public_id: 'seed/mob-b3', secure_url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=1600&q=80' },
      ],
    },
    footer: {
      socialLinks: { facebook: 'https://facebook.com/masheco', youtube: 'https://youtube.com/@masheco', tiktok: 'https://tiktok.com/@masheco' },
      contactInfo: { email: 'phonebazar@masheco.com', phone: '+880 1811-778899', address: 'Shop 42, Multiplan Center, New Elephant Road, Dhaka-1205' },
      policies: {
        aboutUs: 'PhoneBazar BD delivers 100% authentic official and global-variant smartphones across Bangladesh.',
        privacyPolicy: 'IMEI warranty logs and customer details are safely stored.',
        termsAndConditions: 'Includes 12-month official/service warranty and 7-day replacement guarantee.',
        returnPolicy: '7-day instant unit replacement for hardware defects.',
      },
      copyrightText: '© 2026 PhoneBazar BD. All rights reserved. Powered by MASH ECO.',
    },
    categories: [
      { id: 'apple_iphone', en: 'Apple iPhone', bn: 'অ্যাপল আইফোন', img: IMG.iphone },
      { id: 'samsung', en: 'Samsung Galaxy', bn: 'স্যামসাং গ্যালাক্সি', img: IMG.samsungPhone },
      { id: 'xiaomi_redmi', en: 'Xiaomi & Redmi', bn: 'শাওমি ও রেডমি', img: IMG.realmePhone },
      { id: 'pixel_oneplus', en: 'Google Pixel & OnePlus', bn: 'পিক্সেল ও ওয়ানপ্লাস', img: IMG.oppoPhone },
      { id: 'realme_vivo', en: 'Realme, Vivo & Oppo', bn: 'রিয়েলমি, ভিভো ও অপ্পো', img: IMG.vivoPhone },
      { id: 'budget_phones', en: 'Budget 5G & 4G Phones', bn: 'বাজেট স্মার্টফোন', img: IMG.smartphone },
      { id: 'tablets', en: 'iPad & Android Tablets', bn: 'ট্যাবলেট ও আইপ্যাড', img: IMG.ipad },
      { id: 'feature_phones', en: 'Button & Feature Phones', bn: 'বাটন ফোন', img: IMG.smartphone },
      { id: 'chargers_cables', en: 'Original Chargers & Cables', bn: 'অরিজিনাল চার্জার', img: IMG.charger },
      { id: 'protection', en: 'Cases & Screen Protectors', bn: 'কেস ও প্রোটেক্টর', img: IMG.phoneCase2 },
    ],
    products: [
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'apple_iphone',
        title: ['iPhone 16 Pro Max (256GB Desert Titanium)', 'iPhone 16 Pro (128GB Black Titanium)', 'iPhone 16 (128GB Ultramarine)', 'iPhone 15 Pro Max (256GB Natural Titanium)', 'iPhone 15 Pro (128GB Blue Titanium)', 'iPhone 15 (128GB Pink)', 'iPhone 14 Pro Max (256GB Deep Purple)', 'iPhone 13 (128GB Midnight Official)', 'iPhone 12 (128GB Pre-Owned Grade-A)', 'iPhone SE 3rd Gen (64GB 5G)'][j]!,
        brand: 'Apple',
        price: [158000, 134000, 102000, 136000, 114000, 86500, 108000, 74500, 48500, 42000][j]!,
        unit: 'box', weight: 0.45, img: [IMG.iphone, IMG.iphone, IMG.iphone, IMG.iphone, IMG.iphone, IMG.iphone, IMG.iphone, IMG.iphone, IMG.smartphone, IMG.iphone][j]!,
        desc: '100% genuine factory-unlocked iPhone with 1-year Apple warranty support.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'samsung',
        title: ['Galaxy S24 Ultra (12/256GB Titanium Gray)', 'Galaxy S24 Plus (12/256GB Cobalt Violet)', 'Galaxy S23 Ultra (12/256GB Green)', 'Galaxy Z Fold 5 (12/256GB)', 'Galaxy Z Flip 5 (8/256GB Mint)', 'Galaxy A55 5G (8/256GB Awesome Navy)', 'Galaxy A35 5G (8/128GB Awesome Lilac)', 'Galaxy A25 5G (8/128GB)', 'Galaxy A15 5G (6/128GB)', 'Galaxy M34 5G (8/128GB 6000mAh)'][j]!,
        brand: 'Samsung',
        price: [118000, 88000, 92000, 128000, 79000, 44500, 34500, 26500, 20500, 24500][j]!,
        unit: 'box', weight: 0.45, img: [IMG.samsungPhone, IMG.smartphone, IMG.samsungPhone][j % 3]!,
        desc: 'Super AMOLED 120Hz display Samsung Galaxy smartphone with warranty.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'xiaomi_redmi',
        title: ['Xiaomi 14 Ultra Leica Edition (16/512GB)', 'Xiaomi 14T Pro 5G (12/512GB)', 'Redmi Note 13 Pro+ 5G (12/256GB)', 'Redmi Note 13 Pro 5G (8/256GB)', 'Redmi Note 13 4G (8/256GB)', 'Poco X6 Pro 5G (12/512GB Dimensity 8300)', 'Poco F6 5G (12/256GB Snapdragon 8s Gen 3)', 'Redmi 13C (6/128GB)', 'Redmi A3 (4/128GB)', 'Xiaomi 13T (12/256GB)'][j]!,
        brand: 'Xiaomi',
        price: [108000, 68500, 41500, 33500, 21500, 36500, 43500, 13900, 10900, 46500][j]!,
        unit: 'box', weight: 0.45, img: [IMG.realmePhone, IMG.oppoPhone, IMG.vivoPhone, IMG.smartphone][j % 4]!,
        desc: 'Fast-charging HyperOS Xiaomi / Redmi / Poco smartphone.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'pixel_oneplus',
        title: ['Google Pixel 9 Pro XL (16/256GB)', 'Google Pixel 9 (12/128GB)', 'Google Pixel 8 Pro (12/128GB Obsidian)', 'Google Pixel 8 (8/128GB Hazel)', 'Google Pixel 7a (8/128GB Sea)', 'OnePlus 12 5G (16/512GB Flowy Emerald)', 'OnePlus 12R 5G (16/256GB)', 'OnePlus Nord 4 5G (12/256GB)', 'OnePlus Nord CE 4 (8/256GB)', 'OnePlus Nord CE 4 Lite (8/128GB)'][j]!,
        brand: j < 5 ? 'Google' : 'OnePlus',
        price: [118000, 82000, 74500, 56500, 38500, 84500, 54500, 42500, 32500, 24500][j]!,
        unit: 'box', weight: 0.45, img: [IMG.oppoPhone, IMG.samsungPhone, IMG.vivoPhone, IMG.smartphone][j % 4]!,
        desc: 'Clean flagship Android experience with flagship camera & Snapdragon power.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'realme_vivo',
        title: ['Realme GT 6T 5G (12/256GB)', 'Realme 12 Pro+ 5G Periscope (12/256GB)', 'Realme 12+ 5G (8/256GB)', 'Realme C67 (8/128GB)', 'Vivo V30 Pro 5G ZEISS (12/256GB)', 'Vivo V30 5G Aura Light (8/256GB)', 'Vivo Y28 (8/128GB 6000mAh)', 'Oppo Reno 12 Pro 5G (12/256GB)', 'Oppo F27 Pro+ 5G IP69 (8/256GB)', 'Oppo A3 Pro (8/128GB)'][j]!,
        brand: j < 4 ? 'Realme' : j < 7 ? 'Vivo' : 'Oppo',
        price: [42500, 44500, 31500, 18900, 56500, 43500, 19500, 54500, 38500, 22500][j]!,
        unit: 'box', weight: 0.45, img: [IMG.realmePhone, IMG.vivoPhone, IMG.oppoPhone][j % 3]!,
        desc: 'Official Bangladesh variant with portrait camera & SuperVOOC fast charge.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'budget_phones',
        title: ['Infinix Note 40 Pro (8/256GB MagCharge)', 'Infinix Hot 40 Pro (8/256GB)', 'Tecno Camon 30 (8/256GB)', 'Tecno Spark 20 Pro+ (8/256GB Curved)', 'itel P55 5G (6/128GB)', 'itel S24 (8/128GB 108MP)', 'Symphony Z70 (4/64GB)', 'Walton Orbit Y50 (4/64GB)', 'Motorola Moto G54 5G (8/128GB)', 'Honor X7b (8/256GB 6000mAh)'][j]!,
        brand: ['Infinix', 'Tecno', 'itel', 'Motorola', 'Honor'][j % 5]!,
        price: [26500, 17900, 24900, 21500, 13900, 13500, 9900, 9500, 18500, 20500][j]!,
        unit: 'box', weight: 0.42, img: [IMG.vivoPhone, IMG.realmePhone, IMG.oppoPhone, IMG.smartphone][j % 4]!,
        desc: 'Best value-for-money smartphone in Bangladesh with big battery.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'tablets',
        title: ['Apple iPad Air M2 11-inch (128GB Wi-Fi)', 'Apple iPad 10th Gen (64GB Wi-Fi)', 'Apple iPad Mini 6 (64GB)', 'Samsung Galaxy Tab S9 FE (6/128GB S-Pen)', 'Samsung Galaxy Tab A9+ 5G (8/128GB)', 'Xiaomi Pad 6 (8/256GB 144Hz)', 'Redmi Pad SE (8/128GB)', 'Honor Pad X9 (4/128GB 11.5")', 'Lenovo Tab M11 with Pen (8/128GB)', 'Kids Drawing & Study Tablet 7-inch'][j]!,
        brand: ['Apple', 'Samsung', 'Xiaomi', 'Honor', 'Lenovo'][j % 5]!,
        price: [72500, 44500, 56500, 46500, 29500, 34500, 20500, 22500, 23500, 9500][j]!,
        unit: 'box', weight: 0.65, img: [IMG.ipad, IMG.ipad, IMG.ipad, IMG.samsungTab, IMG.samsungTab, IMG.tablet, IMG.tablet, IMG.samsungTab, IMG.tablet, IMG.ipad][j]!,
        desc: 'Crisp display tablet ideal for students, freelancers & entertainment.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'feature_phones',
        title: ['Nokia 105 Classic Dual SIM', 'Nokia 110 4G with Camera', 'Nokia 3210 4G Retro Edition', 'Symphony D54i Long Battery', 'Walton Olvio L30 Dual SIM', 'itel Muzik 400 Big Speaker', 'itel Magic X Pro 4G', 'Nokia 150 (2023) MP3 & FM', 'Symphony B12 Senior Big Button', 'GeoPhone 4G Hotspot Button Phone'][j]!,
        brand: ['Nokia', 'Symphony', 'Walton', 'itel'][j % 4]!,
        price: [2450, 4250, 6950, 1450, 1350, 1550, 3450, 3850, 1750, 2950][j]!,
        unit: 'box', weight: 0.2, img: IMG.smartphone,
        desc: 'Long standby battery backup & crystal-clear network reception.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'chargers_cables',
        title: ['Apple Original 20W USB-C Power Adapter', 'Samsung 45W Super Fast Charger + 5A Cable', 'Anker 30W GaN Nano 3 Charger', 'Xiaomi 67W HyperCharge Adapter + Cable', 'OnePlus 80W SuperVOOC Fast Charger', 'Baseus 65W GaN 3-Port Laptop & Phone Charger', 'Anker MagGo 15W Qi2 Wireless Pad', 'Baseus 100W Braided Type-C Cable (2m)', 'Ugreen 20000mAh 100W PD Power Bank', 'Car 65W Dual Port Fast Charger'][j]!,
        brand: ['Apple', 'Samsung', 'Anker', 'Xiaomi', 'Baseus'][j % 5]!,
        price: [2150, 2450, 1650, 1850, 2150, 3250, 3450, 650, 4950, 950][j]!,
        unit: 'box', weight: 0.2, img: [IMG.charger, IMG.charger, IMG.charger, IMG.charger, IMG.charger, IMG.charger, IMG.magsafeBattery, IMG.cable, IMG.powerbank, IMG.charger][j]!,
        desc: '100% original surge-protected fast charger.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'protection',
        title: ['Spigen Ultra Hybrid MagFit iPhone 16 Pro', 'Nillkin Frosted Shield Pro Case', 'UAG Monarch Kevlar Shockproof Case', '9H Sapphire Camera Lens Protector', '9D Full Glue Edge Tempered Glass', 'Matte Anti-Fingerprint Gaming Glass', 'Liquid Silicone MagSafe Case (All Colors)', 'Hydrogel Self-Healing Back Film', 'Waterproof IPX8 Swimming Phone Pouch', 'MagSafe Card Wallet Leather Stand'][j]!,
        brand: ['Spigen', 'Nillkin', 'Gorilla', 'Baseus'][j % 4]!,
        price: [2250, 850, 3450, 450, 350, 390, 650, 290, 450, 950][j]!,
        unit: 'piece', weight: 0.08, img: [IMG.phoneCase2, IMG.phonecase][j % 2]!,
        desc: 'Military-grade drop protection for flagship phones.'
      })),
    ],
  },

  // 8. Nari Boutique BD (Women's Fashion BD) (10 categories x 10 products = 100)
  {
    presetKey: 'bd-women',
    defaultSubdomain: 'nariboutique',
    defaultThemeId: 'design-06',
    nicheLabel: 'Women’s Fashion BD',
    name: 'Nari Boutique BD',
    primaryColor: '#9d174d',
    logo: IMG.saree,
    description:
      'Exclusive Bangladeshi women’s fashion — Dhakai Jamdani & Tangail Sarees, Swiss Lawn Three-Piece, Modest Borka & Hijab, Handbags, Jewelry & Footwear.',
    banner: {
      title: 'Timeless Bangladeshi Women’s Couture',
      subtitle: 'Jamdani Sarees, Lawn Three-Piece & Modest Abayas',
      description:
        'Curated boutique wear, handloom sarees, and bridal accessories crafted for modern Bangladeshi women.',
      buttonText: 'Shop Women’s Wear',
      buttonLink: '/products',
      showAnnouncement: true,
      announcementText:
        'Festive Collection Live: 7-Day Easy Size Exchange & Cash on Delivery Across Bangladesh!',
      isSliding: true,
      announcementBgColor: '#831843',
      announcementTextColor: '#ffffff',
      images: [
        { public_id: 'seed/wm-b1', secure_url: 'https://images.unsplash.com/photo-1610030469668-8e9f641aaf27?w=1600&q=80' },
        { public_id: 'seed/wm-b2', secure_url: 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=1600&q=80' },
        { public_id: 'seed/wm-b3', secure_url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=1600&q=80' },
      ],
    },
    footer: {
      socialLinks: { facebook: 'https://facebook.com/masheco', youtube: 'https://youtube.com/@masheco', tiktok: 'https://tiktok.com/@masheco' },
      contactInfo: { email: 'nariboutique@masheco.com', phone: '+880 1722-889900', address: 'Pink City Shopping Complex, Gulshan-2, Dhaka' },
      policies: {
        aboutUs: 'Nari Boutique BD celebrates Bangladeshi handloom heritage and contemporary modest fashion.',
        privacyPolicy: 'Your measurements and order history are strictly protected.',
        termsAndConditions: 'Cash on delivery with doorstep parcel verification.',
        returnPolicy: '7-day easy exchange or refund for unworn garments.',
      },
      copyrightText: '© 2026 Nari Boutique BD. All rights reserved. Powered by MASH ECO.',
    },
    categories: [
      { id: 'jamdani_saree', en: 'Jamdani & Silk Sarees', bn: 'জামদানি ও সিল্ক শাড়ি', img: IMG.saree },
      { id: 'taant_saree', en: 'Tangail Cotton Sarees', bn: 'টাঙ্গাইল সুতি শাড়ি', img: IMG.saree },
      { id: 'lawn_suits', en: 'Lawn & Party Three-Piece', bn: 'লন ও পার্টি থ্রি-পিস', img: IMG.kurti },
      { id: 'kurtis', en: 'Single Kurtis & Tunics', bn: 'কুর্তি ও টিউনিক', img: IMG.kurti },
      { id: 'borka_abaya', en: 'Borka & Luxury Abaya', bn: 'বোরকা ও আবায়া', img: IMG.hijab },
      { id: 'hijab_scarf', en: 'Hijabs & Dupattas', bn: 'হিজাব ও ওড়না', img: IMG.hijab },
      { id: 'handbags', en: 'Handbags & Clutches', bn: 'হ্যান্ডব্যাগ ও পার্স', img: IMG.bag },
      { id: 'jewelry', en: 'Jhumka & Bridal Jewelry', bn: 'গয়না ও ঝুমকা', img: IMG.jewelry },
      { id: 'womens_shoes', en: 'Heels, Flats & Sandals', bn: 'হিল ও স্যান্ডেল', img: IMG.shoes },
      { id: 'womens_perfume', en: 'Women’s Perfumes', bn: 'পারফিউম ও মিস্ট', img: IMG.perfume },
    ],
    products: [
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'jamdani_saree',
        title: ['Dhakai 84-Count Half-Silk Jamdani - Emerald', 'Muslin White & Gold Zari Jamdani', 'Rajshahi Pure Silk Bridal Saree - Maroon', 'Mirpur Katan Banarasi - Crimson', 'Tussar Silk Handpainted Saree - Mustard', 'Organza Floral Zari Saree - Lavender', 'Shalu & Velvet Party Saree - Wine', 'Half-Silk Panna Hajar Jamdani - Teal', 'Katan Silk Reception Saree - Bottle Green', 'Georgette Sequin Saree - Midnight Black'][j]!,
        brand: ['Sonargaon Loom', 'Zari House', 'Padma Silk'][j % 3]!,
        price: [4950, 7500, 6200, 6800, 3950, 4200, 5400, 5200, 6500, 3650][j]!,
        unit: 'piece', weight: 0.6, img: IMG.saree,
        desc: 'Authentic handwoven Bangladeshi silk & Jamdani saree with matching blouse piece.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'taant_saree',
        title: ['Tangail Pure Cotton Taant - Boishakh Red', 'Sirajganj Handloom Check Saree - Indigo', 'Monipuri Temple Border Saree - Magenta', 'Block Print Soft Cotton Saree - Olive', 'Batik Hand-Dyed Cotton Saree - Yellow', 'Dhakai Cotton Saree with Pompom', 'Khadi Handloom Everyday Saree - Peach', 'Katan-Border Tangail Cotton - Sky Blue', 'Applique Work Cotton Saree - Cream', 'Tie-Dye Summer Cotton Saree - Coral'][j]!,
        brand: 'Tangail Heritage',
        price: [1650, 1350, 2250, 1450, 1550, 1750, 1890, 1950, 2150, 1490][j]!,
        unit: 'piece', weight: 0.5, img: IMG.saree,
        desc: 'Breathable 100% pure cotton handloom saree ideal for humid weather.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'lawn_suits',
        title: ['Pakistani Style Embroidered Swiss Lawn 3-Piece', 'Chikankari Cotton Salwar Kameez - Mint', 'Karchupi Work Silk Party Suit - Maroon', 'Organza Dupatta Festive 3-Piece - Rose', 'Block Print Pure Cotton 3-Piece - Mustard', 'Aari Work Summer Lawn Suit - Ice Blue', 'Velvet Winter Embroidered 3-Piece - Wine', 'Batik Boutique 3-Piece - Teal', 'Mirror Work Georgette Party Dress - Black', 'Jamdani Weave Cotton 3-Piece - Cream'][j]!,
        brand: 'Nari Couture',
        price: [2450, 2250, 4250, 3450, 1750, 2350, 3850, 1650, 3650, 2650][j]!,
        unit: 'set', weight: 0.65, img: IMG.kurti,
        desc: 'Complete 3-piece kameez, salwar, and matching dupatta set.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'kurtis',
        title: ['Aari Embroidered Cotton Kurti - White', 'Linen Two-Piece Co-Ord Tunic Set', 'Jamdani Motif Boutique Kurti - Maroon', 'Anarkali Flare Long Kurti - Navy', 'Printed Office Wear Cotton Kurti', 'Chikankari Pastel Pink Kurti', 'Denim-Friendly Short Tunic Top', 'Hand-Painted Floral Kurti - Beige', 'A-Line Striped Summer Kurti', 'Peplum Style Festive Kurti - Emerald'][j]!,
        brand: 'Nari Couture',
        price: [1450, 1850, 1950, 2150, 1150, 1690, 1250, 1550, 1290, 1790][j]!,
        unit: 'piece', weight: 0.35, img: IMG.kurti,
        desc: 'Tailored ready-to-wear breathable cotton & linen kurtis.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'borka_abaya',
        title: ['Dubai Cherry Georgette Stone Borka - Black', 'Koti Two-Layer Modest Abaya - Olive', 'Korean Nida Pleated Luxury Abaya', 'Butterfly Kaftan Abaya - Dusty Rose', 'Zoom Fabric Cuff Embroidery Borka - Navy', 'Belted Gown Style Abaya - Chocolate', 'Long Khimar & Skirt Prayer Set', 'Pearl-Trimmed Formal Abaya - Emerald', 'Front-Open Cardigan Abaya - Ash', 'Summer Linen Everyday Borka - Charcoal'][j]!,
        brand: 'Poshak Hart',
        price: [2450, 2850, 2650, 2300, 2150, 2550, 1850, 2950, 2400, 1950][j]!,
        unit: 'set', weight: 0.65, img: IMG.hijab,
        desc: 'Breathable modest couture borka and abaya crafted for full coverage.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'hijab_scarf',
        title: ['Malai Silk Hijab (3-Pack Neutral Combo)', 'Crinkle Cotton Summer Hijab (3-Pack)', 'Premium Georgette Hijab - Wine', 'Jersey Instant Slip-On Hijab - Black', 'Chiffon Party Hijab with Pearl Edge', 'Cotton Ninja Full-Coverage Inner Cap (2-Pack)', 'Magnetic No-Snag Hijab Pins (6 Pcs)', 'Printed Silk Square Scarf (90x90cm)', 'Phulkari Embroidered Cotton Orna', 'Net Zari Bridal Dupatta - Crimson'][j]!,
        brand: 'Modest BD',
        price: [890, 790, 450, 490, 650, 350, 390, 550, 750, 1250][j]!,
        unit: 'pack', weight: 0.25, img: IMG.hijab,
        desc: 'Soft, non-slip breathable hijabs and dupattas.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'handbags',
        title: ['Structured Office Tote Bag - Black', 'Quilted Chain Crossbody Bag - Cream', '3-in-1 Handbag, Sling & Pouch Set', 'Bridal Velvet Potli Clutch - Gold', 'Half-Moon Shoulder Bag - Tan', 'Mini Top-Handle Party Bag - Maroon', 'Canvas University Backpack - Sage', 'Jute & Leather Artisan Tote', 'Foldable Cosmetic Travel Organizer Bag', 'Pearl-Handle Evening Clutch'][j]!,
        brand: 'Nari Couture',
        price: [1950, 1450, 2290, 1150, 1350, 1550, 1650, 1250, 690, 1490][j]!,
        unit: 'piece', weight: 0.55, img: IMG.bag,
        desc: 'Chic vegan-leather & artisan handbags for office, university & parties.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'jewelry',
        title: ['Oxidized Silver Jhumka & Bangle Set', 'Kundan & Pearl Bridal Choker Set', 'Gold-Plated Bangladeshi Sitahar Set', 'Minimalist Rose-Gold Necklace & Studs', 'Velvet & Glass Churi Bangle Box (24 Pcs)', 'Meenakari Enamel Chandbali Earrings', 'Freshwater Pearl Drop Earrings', 'Adjustable Solitaire Crystal Ring', 'Anklet (Payel) Silver-Plated Pair', 'Bindi & Hair Gajra Floral Festive Set'][j]!,
        brand: 'Zari House',
        price: [750, 2450, 3250, 890, 650, 590, 790, 450, 550, 350][j]!,
        unit: 'set', weight: 0.15, img: IMG.jewelry,
        desc: 'Handcrafted traditional & modern jewelry for Eid, weddings & daily wear.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'womens_shoes',
        title: ['Embellished 2-Inch Block Heel Sandals', 'Cushioned Flat Kolhapuri Ethnic Sandals', 'Pointed-Toe Nude Office Pumps', 'Chunky White Platform Sneakers', 'Memory-Foam Everyday Slip-On Loafers', 'Bridal Golden Wedge Heels', 'Cross-Strap Tan Summer Flats', 'Velvet Winter Closed Ballet Flats', 'Breathable Mesh Walking Trainers', 'Strappy Party Stiletto Heels - Black'][j]!,
        brand: 'Nari Couture',
        price: [1690, 950, 1850, 2150, 1450, 2250, 1150, 1250, 1950, 2350][j]!,
        unit: 'pair', weight: 0.6, img: IMG.shoes,
        desc: 'Soft-cushioned heels, flats & sneakers designed for all-day comfort.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'womens_perfume',
        title: ['Lattafa Yara Pink EDP (100ml)', 'Zara Red Vanilla Women (90ml)', 'Victoria’s Secret Bare Vanilla Mist', 'BBW A Thousand Wishes Mist', 'Lattafa Nebras Sweet Berry (100ml)', 'Armaf Club de Nuit Woman (105ml)', 'Zara Orchid Fresh EDP (90ml)', 'Yardley English Lavender Mist', 'Sol de Janeiro Cheirosa 62 Mist', 'Rose & White Musk Roll-On Attar (12ml)'][j]!,
        brand: ['Lattafa', 'Zara', 'BBW', 'Armaf'][j % 4]!,
        price: [2450, 2650, 2150, 1950, 3150, 2950, 2450, 690, 3250, 590][j]!,
        unit: 'bottle', weight: 0.3, img: IMG.perfume,
        desc: '100% authentic floral, vanilla & sweet gourmand fragrances.'
      })),
    ],
  },

  // 9. Mardana Men's Wear BD (10 categories x 10 products = 100)
  {
    presetKey: 'bd-men',
    defaultSubdomain: 'mardanabd',
    defaultThemeId: 'design-03',
    nicheLabel: 'Men’s Fashion BD',
    name: 'Mardana Men’s Wear',
    primaryColor: '#1e293b',
    logo: IMG.blazer,
    description:
      'Complete Bangladeshi men’s wardrobe — Premium Egyptian Cotton Panjabi, Oxford Shirts, Stretch Denim, Genuine Leather Shoes, Blazers, Watches & Grooming.',
    banner: {
      title: 'Sharp Men’s Style & Heritage Craft',
      subtitle: 'Panjabi, Formal Shirts, Denim & Leather Shoes',
      description:
        'Tailored fits for Bangladeshi men — from Eid Panjabis and Mujib Coats to office shirts, stretch chinos, and Bhairab leather footwear.',
      buttonText: 'Shop Men’s Wear',
      buttonLink: '/products',
      showAnnouncement: true,
      announcementText:
        'Buy 2 Shirts & Save ৳300 • Free Size Exchange & Cash on Delivery Across Bangladesh!',
      isSliding: true,
      announcementBgColor: '#0f172a',
      announcementTextColor: '#ffffff',
      images: [
        { public_id: 'seed/men-b1', secure_url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1600&q=80' },
        { public_id: 'seed/men-b2', secure_url: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=1600&q=80' },
        { public_id: 'seed/men-b3', secure_url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1600&q=80' },
      ],
    },
    footer: {
      socialLinks: { facebook: 'https://facebook.com/masheco', youtube: 'https://youtube.com/@masheco', tiktok: 'https://tiktok.com/@masheco' },
      contactInfo: { email: 'mardanabd@masheco.com', phone: '+880 1911-990011', address: 'Bashundhara City, Level 3, Panthapath, Dhaka' },
      policies: {
        aboutUs: 'Mardana Men’s Wear delivers tailored smart-casual, ethnic, and formal menswear across Bangladesh.',
        privacyPolicy: 'Your measurements and order records are kept strictly confidential.',
        termsAndConditions: 'Nationwide cash on delivery with 7-day size exchange.',
        returnPolicy: 'Unworn items with original tags can be exchanged within 7 days.',
      },
      copyrightText: '© 2026 Mardana Men’s Wear. All rights reserved. Powered by MASH ECO.',
    },
    categories: [
      { id: 'eid_panjabi', en: 'Panjabi & Pajama Sets', bn: 'পাঞ্জাবি ও পায়জামা', img: IMG.panjabi },
      { id: 'shirts', en: 'Formal & Casual Shirts', bn: 'ফরমাল ও ক্যাজুয়াল শার্ট', img: IMG.shirt },
      { id: 'polos_tees', en: 'Polo & T-Shirts', bn: 'পোলো ও টি-শার্ট', img: IMG.shirt },
      { id: 'pants_denim', en: 'Denim, Chinos & Cargos', bn: 'ডেনিম ও চিনো প্যান্ট', img: IMG.denim },
      { id: 'blazers_koti', en: 'Blazers & Mujib Coats', bn: 'ব্লেজার ও কোটি', img: IMG.blazer },
      { id: 'leather_shoes', en: 'Leather Shoes & Sneakers', bn: 'জুতা ও লোফার', img: IMG.shoes },
      { id: 'mens_watches', en: 'Wristwatches', bn: 'হাতঘড়ি', img: IMG.watch },
      { id: 'belts_wallets', en: 'Leather Belts & Wallets', bn: 'বেল্ট ও ওয়ালেট', img: IMG.bag },
      { id: 'sunglasses', en: 'Sunglasses & Caps', bn: 'সানগ্লাস ও ক্যাপ', img: IMG.sunglasses },
      { id: 'grooming', en: 'Men’s Grooming & Perfumes', bn: 'গ্রুমিং ও পারফিউম', img: IMG.perfume },
    ],
    products: [
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'eid_panjabi',
        title: ['Egyptian Cotton Embroidered Panjabi - White', 'Kabloi Silk Festive Panjabi - Navy', 'Comilla Khadi Handloom Panjabi - Olive', 'Jet Black Slim-Fit Cotton Panjabi', 'Jacquard Semi-Long Panjabi - Maroon', 'Chikankari Work Eid Panjabi - Sky', 'Linen Summer Kurta - Beige', 'Sherwani Collar Cream Panjabi', 'Panjabi & Aligarh Pajama Combo', 'Katan Silk Groom Panjabi - Gold'][j]!,
        brand: ['Nawab', 'Deshi Loom'][j % 2]!,
        price: [2450, 3250, 1690, 1850, 2890, 2650, 1550, 2950, 2550, 4250][j]!,
        unit: 'piece', weight: 0.4, img: IMG.panjabi,
        desc: 'Tailored breathable Bangladeshi Panjabi with neat collar placket.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'shirts',
        title: ['Oxford Button-Down Shirt - White', 'Executive Twill Formal Shirt - Ice Blue', 'Cuban Collar Printed Resort Shirt', 'Checkered Brushed Flannel Overshirt', 'Mandarin Collar Linen Casual Shirt', 'Denim Wash Chambray Shirt', 'Non-Iron Poplin Office Shirt - Charcoal', 'Vertical Striped Slim Casual Shirt', 'Corduroy Winter Shirt - Rust', 'Micro-Dot Navy Formal Shirt'][j]!,
        brand: 'Urban Deshi',
        price: [1290, 1550, 1150, 1490, 1350, 1450, 1650, 1390, 1690, 1490][j]!,
        unit: 'piece', weight: 0.3, img: IMG.shirt,
        desc: 'Export-grade combed cotton tailored men’s shirt.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'polos_tees',
        title: ['220 GSM Pique Polo T-Shirt - Navy', '240 GSM Drop-Shoulder Oversized Tee', 'Solid Cotton Crewneck 3-Pack Combo', 'Retro Knit Collar Polo - Cream', 'Dry-Fit Sports Gym Compression Tee', 'Henley 3-Button Cotton T-Shirt', 'Tipped Collar Classic Polo - Black', 'Waffle Knit Textured Tee - Olive', 'Graphic Streetwear Back-Print Tee', 'Long-Sleeve Cotton Henley - Charcoal'][j]!,
        brand: 'Dhaka Drip',
        price: [790, 690, 1190, 1290, 650, 750, 850, 890, 750, 950][j]!,
        unit: 'piece', weight: 0.28, img: IMG.shirt,
        desc: 'Pre-shrunk soft combed cotton polo & t-shirt.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'pants_denim',
        title: ['Stretch Slim-Fit Dark Indigo Jeans', 'Multi-Pocket Twill Cargo Pants - Olive', 'Classic Khaki Stretch Chino Pants', 'Jet Black Reactive-Dyed Jeans', 'Light Wash 90s Straight Denim', 'Formal Pleated Office Trousers - Charcoal', 'Fleece Gym Jogger Sweatpants', 'Gabardine Casual Trousers - Navy', 'Summer Cotton Twill Shorts (2-Pack)', 'Relaxed Tapered Carpenter Jeans'][j]!,
        brand: 'Urban Deshi',
        price: [1650, 1590, 1390, 1550, 1750, 1690, 1050, 1290, 990, 1790][j]!,
        unit: 'piece', weight: 0.5, img: IMG.denim,
        desc: 'Comfort-stretch denim, chinos & cargos tailored for all-day wear.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'blazers_koti',
        title: ['Slim-Fit Navy Wool-Blend Blazer', 'Classic Black Mujib Coat (6-Button)', 'Charcoal 2-Piece Formal Suit Set', 'Tweed Textured Winter Blazer - Brown', 'Nehru Mandarin Collar Waistcoat - Maroon', 'Bomber Flight Jacket - Olive', 'Denim Sherpa Lined Winter Jacket', 'Waterproof Windbreaker Hooded Jacket', 'Puffer Quilted Sleeveless Vest', 'Linen Summer Casual Blazer - Beige'][j]!,
        brand: 'Nawab',
        price: [4850, 1650, 7950, 5200, 1850, 2450, 2850, 1950, 1550, 4250][j]!,
        unit: 'piece', weight: 0.9, img: IMG.blazer,
        desc: 'Sharp structured tailoring for meetings, weddings & winter.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'leather_shoes',
        title: ['Genuine Leather Oxford Dress Shoes', 'Suede Penny Loafers - Tan Brown', 'Old Dhaka Leather Nagra Shoe', 'Urban Chunky White Street Sneakers', 'Chelsea Leather Boots - Dark Brown', 'Breathable Mesh Running Trainers', 'Genuine Cowhide Leather Slide Sandals', 'Double Monk-Strap Formal Leather Shoes', 'Canvas Low-Top Sneakers - Black', 'Tassel Suede Driving Loafers - Navy'][j]!,
        brand: 'Bhairab Craft',
        price: [2950, 2450, 1850, 2150, 3650, 2290, 1250, 3250, 1350, 2550][j]!,
        unit: 'pair', weight: 0.85, img: IMG.shoes,
        desc: 'Handcrafted genuine Bangladeshi leather dress shoes & casual sneakers.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'mens_watches',
        title: ['Chronograph Leather Strap Watch', 'Stainless Steel Mesh Dress Watch', 'Skeleton Automatic Mechanical Watch', 'Digital 5ATM Waterproof Sports Watch', 'Minimalist Matte Black Dial Watch', 'Silver Jubilee Diver Style Watch', 'Brown Leather Vintage Pilot Watch', 'Rose-Gold Bezel Formal Watch', 'Dual-Time Army Nylon Strap Watch', 'Watch & Leather Bracelet Gift Set'][j]!,
        brand: 'TimeCraft BD',
        price: [2450, 2850, 4650, 1450, 1950, 3250, 2250, 2650, 1750, 2950][j]!,
        unit: 'box', weight: 0.2, img: IMG.watch,
        desc: 'Precision quartz & automatic wristwatches with warranty box.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'belts_wallets',
        title: ['Full-Grain Leather Bi-Fold Wallet', 'Reversible Black/Brown Leather Belt', 'RFID-Blocking Slim Cardholder', 'Auto-Lock Ratchet Formal Leather Belt', 'Leather Executive Office Messenger Bag', 'Anti-Theft Crossbody Chest Sling', 'Passport & Travel Document Leather Holder', 'Wallet, Belt & Keyring Gift Combo', 'Canvas Weekender Duffel Bag', 'Genuine Leather Long Checkbook Wallet'][j]!,
        brand: 'Bhairab Craft',
        price: [1050, 1150, 690, 1290, 3850, 1190, 950, 2150, 2450, 1350][j]!,
        unit: 'piece', weight: 0.3, img: IMG.bag,
        desc: '100% genuine cowhide leather accessories.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'sunglasses',
        title: ['Polarized Wayfarer UV400 Sunglasses', 'Classic Metal Aviator Sunglasses', 'Clubmaster Browline Retro Shades', 'Square Rimless Fashion Sunglasses', 'Night-Driving Anti-Glare Yellow Glasses', 'Blue-Light Blocking Computer Glasses', 'Cotton Twill Baseball Cap (2-Pack)', 'Wool Winter Beanie & Neck Warmer', 'Silk Jacquard Formal Tie & Cufflinks', 'Turkish Knit Prayer Cap Tupi (3-Pack)'][j]!,
        brand: 'Dhaka Drip',
        price: [890, 950, 1050, 1150, 690, 750, 650, 550, 1290, 450][j]!,
        unit: 'piece', weight: 0.12, img: IMG.sunglasses,
        desc: 'UV400 protection eyewear & classic men’s accessories.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'grooming',
        title: ['Kemei Rechargeable Beard & Hair Trimmer', 'Armaf Club de Nuit Intense Men EDP', 'Lattafa Asad Men Luxury Perfume', 'Nivea Men Charcoal Face Wash (100g)', 'Natural Argan & Jojoba Beard Oil (50ml)', 'Matte Clay Strong Hold Hair Wax (100g)', 'Gillette Mach3 Razor + 4 Cartridges', 'Royal Oud Concentrated Attar (12ml)', 'Nivea Men Deep Roll-On Deodorant', 'Complete Men’s Beard Grooming Kit'][j]!,
        brand: ['Kemei', 'Armaf', 'Nivea', 'Lattafa'][j % 4]!,
        price: [1450, 3650, 2450, 420, 490, 450, 890, 950, 340, 1350][j]!,
        unit: 'box', weight: 0.3, img: IMG.perfume,
        desc: 'Essential men’s grooming tools, beard care & signature scents.'
      })),
    ],
  },

  // 10. Boighor & Gift Bazar (Books, Stationery & Gifts BD) (10 categories x 10 products = 100)
  {
    presetKey: 'bd-books-gifts',
    defaultSubdomain: 'boighorbd',
    defaultThemeId: 'design-01',
    nicheLabel: 'Books, Stationery & Gifts BD',
    name: 'Boighor & Gift Bazar',
    primaryColor: '#4338ca',
    logo: IMG.book,
    description:
      'Online bookstore, stationery & curated gift shop in Bangladesh — Humayun Ahmed & Islamic books, BCS/University guides, office stationery, journals & gift hampers.',
    banner: {
      title: 'Books, Stationery & Thoughtful Gifts',
      subtitle: 'Bangla Literature, Islamic Books & Premium Journals',
      description:
        'Explore bestselling Bangladeshi novels, Seerah & Tafsir sets, BCS/Admission guides, fountain pens, and custom gift boxes delivered nationwide.',
      buttonText: 'Browse Books & Gifts',
      buttonLink: '/products',
      showAnnouncement: true,
      announcementText:
        'Flat ৳50 Book Shipping Across Bangladesh • Free Gift Wrapping on All Gift Hampers!',
      isSliding: true,
      announcementBgColor: '#312e81',
      announcementTextColor: '#ffffff',
      images: [
        { public_id: 'seed/bk-b1', secure_url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=1600&q=80' },
        { public_id: 'seed/bk-b2', secure_url: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=1600&q=80' },
        { public_id: 'seed/bk-b3', secure_url: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=1600&q=80' },
      ],
    },
    footer: {
      socialLinks: { facebook: 'https://facebook.com/masheco', youtube: 'https://youtube.com/@masheco', tiktok: 'https://tiktok.com/@masheco' },
      contactInfo: { email: 'boighorbd@masheco.com', phone: '+880 1611-001122', address: 'Banglabazar / Nilkhet Book Market, Dhaka-1100, Bangladesh' },
      policies: {
        aboutUs: 'Boighor & Gift Bazar brings authentic print books, study materials, art supplies, and curated gift boxes across Bangladesh.',
        privacyPolicy: 'Reader order records and gift recipient details are strictly protected.',
        termsAndConditions: 'Carefully bubble-wrapped book packaging with cash on delivery.',
        returnPolicy: 'Instant replacement for any printing defect or transit damage.',
      },
      copyrightText: '© 2026 Boighor & Gift Bazar. All rights reserved. Powered by MASH ECO.',
    },
    categories: [
      { id: 'islamic_books', en: 'Islamic & Seerah Books', bn: 'ইসলামিক ও সিরাত বই', img: IMG.quranGold },
      { id: 'bangla_novels', en: 'Bangla Literature & Novels', bn: 'বাংলা উপন্যাস ও সাহিত্য', img: IMG.book },
      { id: 'self_help', en: 'Self-Help & Business Books', bn: 'আত্ম-উন্নয়ন ও ব্যবসা', img: IMG.book },
      { id: 'academic_bcs', en: 'BCS, Job & Admission Guides', bn: 'বিসিএস ও ভর্তি গাইড', img: IMG.book },
      { id: 'kids_books', en: 'Kids Story & Coloring Books', bn: 'ছোটদের গল্পের বই', img: IMG.toys },
      { id: 'stationery', en: 'Notebooks, Pens & Planners', bn: 'নোটবুক ও কলম', img: IMG.stationery },
      { id: 'art_supplies', en: 'Art, Sketch & Craft Supplies', bn: 'আর্ট ও ক্রাফট সামগ্রী', img: IMG.stationery },
      { id: 'gift_hampers', en: 'Birthday & Couple Gift Boxes', bn: 'গিফট হ্যাম্পার বক্স', img: IMG.giftBox },
      { id: 'desk_lamps', en: 'Study Lamps & Desk Organizers', bn: 'স্টাডি ল্যাম্প ও ডেস্ক', img: IMG.tableLamp },
      { id: 'watches_pens', en: 'Executive Pens & Gift Watches', bn: 'গিফট পেন ও ঘড়ি', img: IMG.mensWatch2 },
    ],
    products: [
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'islamic_books',
        title: ['Ar-Raheequl Makhtum (Bangla Hardcover)', 'Tafsir Ibn Kathir Complete Set (Bangla)', 'Paradoxical Sajid 1 & 2 Combo', 'Bela Furabar Age - Arif Azad', 'Hisnul Muslim Pocket Dua Book', 'As-habey Rasuler Jibonkotha (4 Vol)', '30-Para Color-Coded Tajweed Quran', 'Sohih Bukhari Sharif Complete Bangla', 'Riyadus Salihin (Bangla Edition)', 'Islamer Itihas & Sabhyata'][j]!,
        brand: ['Maktabatul Asraf', 'Somokalin', 'Guardian Pub'][j % 3]!,
        price: [480, 4200, 520, 320, 140, 1150, 1250, 3600, 1450, 650][j]!,
        unit: 'piece', weight: 0.6, img: [IMG.quranGold, IMG.quranBlue, IMG.book, IMG.book, IMG.quranStand, IMG.book, IMG.quranGold, IMG.quranBlue, IMG.book, IMG.book][j]!,
        desc: 'Authentic offset-printed Bangla Islamic & Seerah edition.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'bangla_novels',
        title: ['Himu Samagra (Humayun Ahmed)', 'Misir Ali Samagra (Vol 1)', 'Jochona O Jononir Golpo', 'Pather Panchali (Bibhutibhushan)', 'Satkahan (Samaresh Majumdar)', 'Feluda Samagra (Satyajit Ray)', 'Shesher Kobita (Rabindranath)', 'Chokher Bali Classic Hardcover', 'Ma (Anisul Hoque)', 'Nondito Noroke & Shankhonil Karagar'][j]!,
        brand: ['Onno Prokash', 'Ananda', 'Kakoli'][j % 3]!,
        price: [850, 790, 950, 380, 720, 1450, 290, 340, 420, 460][j]!,
        unit: 'piece', weight: 0.6, img: IMG.book,
        desc: 'Classic timeless Bengali fiction on crisp cream paper.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'self_help',
        title: ['Atomic Habits (English Paperback)', 'Atomic Habits (Bangla Anubad)', 'Rich Dad Poor Dad (Bangla)', 'The Psychology of Money', 'Deep Work by Cal Newport', 'Zero to One by Peter Thiel', 'Think and Grow Rich', 'The Alchemist (Bangla & English)', 'Dopamine Detox Short Guide', '48 Laws of Power Hardcover'][j]!,
        brand: 'Boighor Press',
        price: [340, 290, 260, 320, 350, 280, 270, 250, 190, 550][j]!,
        unit: 'piece', weight: 0.4, img: IMG.book,
        desc: 'Bestselling personal growth, finance & startup books.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'academic_bcs',
        title: ['MP3 BCS Digest Complete Edition', 'Professor’s Job Solution (2026)', 'IELTS Cambridge 18 & 19 Combo', 'Saifur’s Vocabulary & Grammar Pack', 'BUET & Engineering Question Bank', 'Dhaka University Ka-Unit Admission Guide', 'Medical Admission Master Guide', 'English for Competitive Exams', 'Bank Job Math & Analytical Digest', 'SSC & HSC All-Board Test Papers'][j]!,
        brand: ['Professors', 'MP3', 'Joykoly'][j % 3]!,
        price: [680, 790, 540, 480, 590, 550, 620, 450, 580, 490][j]!,
        unit: 'piece', weight: 0.9, img: IMG.book,
        desc: 'Updated 2026 syllabus exam preparation & job solution book.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'kids_books',
        title: ['Thakumar Jhuli Illustrated Hardcover', '365 Bedtime Moral Stories for Kids', 'Magic Reusable Practice Copybook (4 Books)', 'Bangla Barnomala & Phonics Picture Book', 'Kids Giant Coloring & Sticker Bundle', 'Gopal Bhar & Birbal Comic Collection', 'My First Islamic Stories Box (5 Books)', 'Science Experiments Fun Book for Kids', '8.5-inch LCD Kids Writing Slate', 'Origami Paper & Craft Activity Kit'][j]!,
        brand: 'EduBD',
        price: [420, 590, 350, 240, 390, 320, 650, 440, 350, 490][j]!,
        unit: 'box', weight: 0.45, img: IMG.toys,
        desc: 'Colorful educational story & activity books for children.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'stationery',
        title: ['PU Leather Hardcover A5 Bullet Journal', '2026 Daily Productivity & Habit Planner', 'Matador Hi-School Gel Pens (Box of 24)', 'Pastel Aesthetic Highlighter Set (6 Pcs)', 'Casio FX-991EX Scientific Calculator', 'Sticky Notes & Page Tabs Mega Pack', 'Spiral A4 Grid & Ruled Notebooks (3-Pack)', 'Wooden Desktop Pen & Phone Holder', 'Magnetic Whiteboard + 4 Markers (18x24")', 'Metal Mesh 5-Slot File & Paper Tray'][j]!,
        brand: ['Matador', 'Casio', 'Boighor'][j % 3]!,
        price: [450, 590, 320, 280, 1850, 240, 490, 550, 950, 790][j]!,
        unit: 'set', weight: 0.4, img: IMG.stationery,
        desc: 'Aesthetic office, university & exam stationery essentials.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'art_supplies',
        title: ['64-Piece Deluxe Watercolor & Pastel Box', 'A4 Heavyweight 300GSM Sketchbook (2-Pack)', '24-Color Acrylic Paint & Brush Set', 'Faber-Castell 36 Classic Color Pencils', 'Calligraphy Bamboo Pen & Black Ink Set', 'Stretched Cotton Painting Canvas (3-Pack)', 'Graphite Shading Pencils 12-Piece Tin', 'Tabletop Wooden Adjustable Easel Stand', 'Hot Glue Gun + 10 Glue Sticks', 'Scrapbook Journaling Washi Tape & Stickers'][j]!,
        brand: 'Faber-Castell',
        price: [950, 490, 790, 850, 550, 690, 450, 1150, 420, 350][j]!,
        unit: 'box', weight: 0.65, img: IMG.stationery,
        desc: 'Artist-grade sketching, painting & calligraphy supplies.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'gift_hampers',
        title: ['Birthday Surprise Chocolate & Mug Box', 'Book Lover’s Cozy Hamper (Book + Mug + Candle)', 'Anniversary Eternal Rose & Photo Frame Box', 'Men’s Wallet, Watch & Pen Executive Box', 'Islamic Gift Hamper (Quran + Jaynamaz + Attar)', 'Graduation Celebration Bouquet & Journal Box', 'Personalized Wooden Nameplate & Keychain', '3D Crystal LED Rotating Photo Lamp', 'Scented Soy Candle & Flower Gift Box', 'Premium Ferrero & Diary Corporate Gift'][j]!,
        brand: 'Boighor Gifts',
        price: [1250, 1450, 1650, 2250, 2150, 1350, 790, 950, 890, 1850][j]!,
        unit: 'box', weight: 0.85, img: [IMG.giftBox, IMG.giftBox, IMG.giftBox, IMG.mensWatch2, IMG.quranGold, IMG.giftBox, IMG.giftBox, IMG.tableLamp, IMG.giftBox, IMG.giftBox][j]!,
        desc: 'Curated ribbon-wrapped gift hamper with complimentary greeting card.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'desk_lamps',
        title: ['Rechargeable Touch Eye-Care Study Lamp', 'Wooden Islamic Calligraphy Wall Frame', '3D Moon Night Lamp with Remote', 'Acrylic LED Neon "Read" Desk Sign', 'Metal Foldable Book & Tablet Reading Stand', 'Monitor Light Bar Screen Lamp', 'Mini Hourglass Sand Timer (15 Min)', 'Desktop Perpetual Wooden Calendar', 'Nordic Ceramic Pen & Plant Vase', 'Silent Non-Ticking Study Table Clock'][j]!,
        brand: 'Boighor',
        price: [1350, 1150, 850, 950, 790, 2450, 450, 590, 550, 750][j]!,
        unit: 'box', weight: 0.45, img: [IMG.tableLamp, IMG.decor, IMG.tableLamp, IMG.tableLamp, IMG.desk, IMG.tableLamp, IMG.decor, IMG.stationery, IMG.decor, IMG.watch][j]!,
        desc: 'Cozy lighting & ergonomic study desk accessories.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'watches_pens',
        title: ['Parker Jotter Stainless Steel Pen Box', 'Luxury Matte Black Fountain Pen + Ink', 'Minimalist Leather Strap Gift Watch', 'Engraved Wooden Ballpoint Pen & Case', 'Stainless Steel Mesh Watch for Him', 'Rose Gold Bracelet Watch for Her', 'Digital LED Desk Alarm Clock with Temp', 'Executive Brass Card Holder & Pen Set', 'Leather-Bound A5 Diary + Metal Pen Combo', 'Classic Pocket Compass & Keychain Gift'][j]!,
        brand: ['Parker', 'TimeCraft BD'][j % 2]!,
        price: [1450, 950, 2250, 690, 2650, 2250, 890, 1150, 990, 550][j]!,
        unit: 'box', weight: 0.25, img: [IMG.stationery, IMG.stationery, IMG.mensWatch3, IMG.stationery, IMG.mensWatch2, IMG.watch, IMG.smartwatch, IMG.stationery, IMG.book, IMG.mensWatch3][j]!,
        desc: 'Timeless executive pens & gift watches in presentation boxes.'
      })),
    ],
  },

  // 11. ShwapnoBazar Super Shop (Supermarket & Daily Grocery BD) (10 categories x 10 products = 100)
  {
    presetKey: 'bd-supermarket',
    defaultSubdomain: 'superbazar',
    defaultThemeId: 'design-02',
    nicheLabel: 'Supermarket & Grocery BD',
    name: 'ShwapnoBazar Super Shop',
    primaryColor: '#0d9488',
    logo: IMG.supermarket,
    description:
      'Complete Bangladeshi online supermarket & daily grocery store — rice, edible oil, dairy, snacks, beverages, frozen foods, toiletries & household essentials.',
    banner: {
      title: 'Fresh Monthly Bazar & Supermarket',
      subtitle: 'Rice, Oil, Dairy, Snacks & Home Essentials',
      description:
        'Order your entire monthly grocery list at wholesale supermarket prices with 2-hour express delivery inside Dhaka.',
      buttonText: 'Shop Supermarket',
      buttonLink: '/products',
      showAnnouncement: true,
      announcementText:
        'Monthly Grocery Savings: Up to 15% OFF on Combo Packs • Same-Day Express Delivery in Dhaka!',
      isSliding: true,
      announcementBgColor: '#115e59',
      announcementTextColor: '#ffffff',
      images: [
        { public_id: 'seed/sup-b1', secure_url: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=1600&q=80' },
        { public_id: 'seed/sup-b2', secure_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1600&q=80' },
        { public_id: 'seed/sup-b3', secure_url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=1600&q=80' },
      ],
    },
    footer: {
      socialLinks: { facebook: 'https://facebook.com/masheco', youtube: 'https://youtube.com/@masheco', tiktok: 'https://tiktok.com/@masheco' },
      contactInfo: { email: 'superbazar@masheco.com', phone: '+880 1755-102030', address: 'Mirpur-10 Circle, Dhaka-1216, Bangladesh' },
      policies: {
        aboutUs: 'ShwapnoBazar Super Shop brings daily groceries, pantry staples, and supermarket essentials to Bangladeshi homes.',
        privacyPolicy: 'Your address and recurring grocery orders are securely saved.',
        termsAndConditions: 'Expiry-checked fresh stock with doorstep verification.',
        returnPolicy: 'Instant doorstep return for damaged or short-expiry items.',
      },
      copyrightText: '© 2026 ShwapnoBazar Super Shop. All rights reserved. Powered by MASH ECO.',
    },
    categories: [
      { id: 'rice_atta', en: 'Rice, Flour & Lentils', bn: 'চাল, আটা ও ডাল', img: IMG.rice },
      { id: 'cooking_oil', en: 'Cooking Oil & Spices', bn: 'তেল ও মসলা', img: IMG.oil },
      { id: 'dairy_eggs', en: 'Dairy, Milk & Eggs', bn: 'দুধ, ডিম ও ডেইরি', img: IMG.dairy },
      { id: 'beverages', en: 'Tea, Coffee & Drinks', bn: 'চা, কফি ও পানীয়', img: IMG.tea },
      { id: 'snacks', en: 'Biscuits, Noodles & Snacks', bn: 'বিস্কুট, নুডলস ও স্ন্যাকস', img: IMG.groceryCombo },
      { id: 'bakery_jam', en: 'Bread, Jam & Breakfast', bn: 'ব্রেকফাস্ট ও জ্যাম', img: IMG.honey },
      { id: 'frozen', en: 'Frozen Foods & Nuggets', bn: 'ফ্রোজেন ফুডস', img: IMG.supermarket },
      { id: 'laundry', en: 'Laundry & Dishwashing', bn: 'ডিটারজেন্ট ও ডিশওয়াশ', img: IMG.cleaning },
      { id: 'toiletries', en: 'Bath, Soap & Oral Care', bn: 'সাবান ও টয়লেট্রিজ', img: IMG.facewash },
      { id: 'household', en: 'Tissue, Foil & Household', bn: 'টিস্যু ও হাউসহোল্ড', img: IMG.organizer },
    ],
    products: [
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'rice_atta',
        title: ['Teer Miniket Rice (5kg Pack)', 'ACI Pure Chinigura Polao Rice (1kg)', 'Bashundhara Atta (2kg Pack)', 'Teer Maida Refined Flour (2kg)', 'Pran Deshi Masoor Dal (1kg)', 'ACI Pure Suji Semolina (500g)', 'Fresh Chhola Boot (1kg)', 'Aarong Nazirshail Rice (5kg)', 'Kheshari Dal Cleaned (1kg)', 'Radhuni Puffed Rice Muri (500g)'][j]!,
        brand: ['Teer', 'ACI Pure', 'Bashundhara', 'Pran', 'Aarong'][j % 5]!,
        price: [430, 165, 130, 145, 155, 65, 120, 460, 135, 75][j]!,
        unit: 'pack', weight: 2, img: IMG.rice,
        desc: 'Hygienically packed Bangladeshi daily kitchen staple.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'cooking_oil',
        title: ['Rupchanda Fortified Soybean Oil (5L)', 'Fresh Refined Soybean Oil (2L)', 'Radhuni Pure Mustard Oil (500ml)', 'ACI Pure Salt Vacuum Evaporated (1kg)', 'Radhuni Turmeric Powder (200g)', 'Radhuni Red Chili Powder (200g)', 'Pran Cumin Powder (100g)', 'Maggi Magic Masala (12-Pack)', 'Radhuni Kacchi Biriyani Masala', 'Fresh Refined White Sugar (1kg)'][j]!,
        brand: ['Rupchanda', 'Fresh', 'Radhuni', 'ACI', 'Pran'][j % 5]!,
        price: [890, 360, 185, 42, 115, 135, 140, 120, 75, 145][j]!,
        unit: 'pack', weight: 1, img: [IMG.cookingOil, IMG.cookingOil, IMG.oil, IMG.spices, IMG.spices, IMG.spices, IMG.spices, IMG.spices, IMG.spices, IMG.rice][j]!,
        desc: 'Essential cooking oil, salt, sugar & ready spice mixes.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'dairy_eggs',
        title: ['Aarong Dairy UHT Full Cream Milk (1L)', 'Dano Full Cream Milk Powder (1kg)', 'Marks Gold Milk Powder (500g)', 'Fresh Farm Brown Eggs (12 Pcs)', 'Aarong Pure Cow Ghee (200g)', 'Aarong Sour Yogurt Doi (500g)', 'Pran Mozzarella Cheese Block (200g)', 'Anchor Salted Butter (200g)', 'Milk Vita Pasteurized Milk (1L)', 'Danish Condensed Milk (397g)'][j]!,
        brand: ['Aarong', 'Dano', 'Marks', 'Pran', 'Milk Vita'][j % 5]!,
        price: [105, 890, 440, 165, 360, 140, 290, 350, 95, 125][j]!,
        unit: 'pack', weight: 0.8, img: [IMG.milkCarton, IMG.dairy, IMG.dairy, IMG.eggs, IMG.ghee, IMG.dairy, IMG.dairy, IMG.ghee, IMG.milkCarton, IMG.dairy][j]!,
        desc: 'Fresh dairy, milk powder & farm eggs delivered chilled.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'beverages',
        title: ['Ispahani Mirzapore Best Leaf Tea (400g)', 'Taaza Black Tea Jar (400g)', 'Nescafe Classic Instant Coffee (100g)', 'Horlicks Health & Nutrition Jar (500g)', 'Tang Orange Instant Drink (750g)', 'Pran Frooto Mango Juice (1L)', 'Coca-Cola Family Bottle (2.25L)', 'Ovaltine Malt Chocolate (400g)', 'Rooh Afza Sharbat Bottle (750ml)', 'Aquafina Mineral Water (1.5L x 6)'][j]!,
        brand: ['Ispahani', 'Nescafe', 'Horlicks', 'Tang', 'Pran'][j % 5]!,
        price: [265, 245, 420, 460, 520, 110, 140, 490, 320, 180][j]!,
        unit: 'pack', weight: 0.7, img: [IMG.tea, IMG.tea, IMG.coffeeJar, IMG.proteinPowder, IMG.coffeeJar, IMG.tea, IMG.groceryCombo, IMG.proteinPowder, IMG.tea, IMG.waterBottle][j]!,
        desc: 'Popular Bangladeshi tea, coffee, malted drinks & refreshments.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'snacks',
        title: ['Olympic Energy Plus Biscuits (6-Pack)', 'Maggi 2-Minute Masala Noodles (8-Pack)', 'Mr. Noodles Chicken Cup (4-Pack)', 'Pran Potata Spicy Biscuits (4-Pack)', 'Bombay Sweets Chanachur (300g)', 'Lays Classic Salted Chips (3-Pack)', 'Ruchi Jhalmuri Mix (200g)', 'Cadbury Dairy Milk Silk (150g)', 'Cocola Champion Noodles (8-Pack)', 'Pran Peanut Bar & Chikki Box'][j]!,
        brand: ['Olympic', 'Maggi', 'Pran', 'Bombay Sweets', 'Ruchi'][j % 5]!,
        price: [150, 195, 160, 120, 95, 210, 85, 290, 180, 140][j]!,
        unit: 'pack', weight: 0.5, img: IMG.groceryCombo,
        desc: 'Everyday tea-time snacks, biscuits, noodles & chocolates.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'bakery_jam',
        title: ['Kellogg’s Corn Flakes Original (475g)', 'Quaker Wholegrain Oats (1kg)', 'Kissan Mixed Fruit Jam (500g)', 'Nutella Hazelnut Cocoa Spread (350g)', 'Skippy Creamy Peanut Butter (340g)', 'Coopers Whole Wheat Brown Bread', 'Pran Toast Biscuits Family Pack', 'Dabur Pure Honey Squeeze (400g)', 'Milo Activ-Go Chocolate Cereal', 'Kishwan Dry Cake Family Pack'][j]!,
        brand: ['Kelloggs', 'Quaker', 'Nutella', 'Pran', 'Coopers'][j % 5]!,
        price: [460, 420, 290, 690, 520, 110, 140, 380, 450, 180][j]!,
        unit: 'pack', weight: 0.5, img: IMG.honey,
        desc: 'Quick morning breakfast spreads, cereals & bakery items.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'frozen',
        title: ['Kazi Farms Chicken Nuggets (300g)', 'Golden Harvest Frozen Paratha (20 Pcs)', 'Kazi Farms Chicken Sausages (340g)', 'CP Chicken Popcorn Spicy (300g)', 'Golden Harvest Singara (12 Pcs)', 'Kazi Farms Chicken Strips (300g)', 'Aftab Frozen Dal Puri (12 Pcs)', 'Igloo Vanilla Ice Cream Tub (1 Liter)', 'Kazi Farms Chicken Burger Patty (6 Pcs)', 'Green Peas Frozen Pack (500g)'][j]!,
        brand: ['Kazi Farms', 'Golden Harvest', 'CP', 'Aftab', 'Igloo'][j % 5]!,
        price: [290, 260, 310, 330, 180, 320, 160, 350, 340, 190][j]!,
        unit: 'pack', weight: 0.5, img: IMG.supermarket,
        desc: 'Ready-to-fry halal frozen snacks & ice cream.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'laundry',
        title: ['Surf Excel Easy Wash Detergent (1kg)', 'Wheel Clean & Fresh Powder (1kg)', 'Vim Dishwash Liquid Lemon (500ml)', 'Harpic Power Plus Toilet Cleaner (750ml)', 'Lizol Disinfectant Floor Cleaner (1L)', 'Comfort After Wash Fabric Conditioner', 'Savlon Antiseptic Disinfectant (500ml)', 'Mr. Brasso Glass & Surface Cleaner (500ml)', 'Trix Dishwashing Gel (500ml)', 'Aerosol Mosquito & Insect Spray (475ml)'][j]!,
        brand: ['Surf Excel', 'Vim', 'Harpic', 'Savlon', 'Lizol'][j % 5]!,
        price: [220, 145, 165, 185, 290, 240, 210, 195, 155, 360][j]!,
        unit: 'pack', weight: 0.8, img: IMG.cleaning,
        desc: 'Home laundry, dishwashing & floor hygiene essentials.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'toiletries',
        title: ['Dettol Original Bath Soap (4-Pack)', 'Lux Velvet Glow Soap (4-Pack)', 'Lifebuoy Total Handwash Refill (750ml)', 'Sunsilk Black Shine Shampoo (340ml)', 'Pepsodent Germicheck Toothpaste (200g)', 'CloseUp Red Hot Toothpaste (150g)', 'Colgate ZigZag Toothbrush (3-Pack)', 'Dove Beauty Cream Bar (4-Pack)', 'Parachute Coconut Hair Oil (200ml)', 'Veet Hair Removal Cream (50g)'][j]!,
        brand: ['Dettol', 'Lux', 'Lifebuoy', 'Sunsilk', 'Pepsodent'][j % 5]!,
        price: [240, 250, 230, 390, 155, 145, 160, 480, 220, 230][j]!,
        unit: 'pack', weight: 0.4, img: [IMG.handSoap, IMG.bodyWash, IMG.handSoap, IMG.haircare, IMG.facewash, IMG.facewash, IMG.facewash, IMG.bodyWash, IMG.haircare, IMG.cream][j]!,
        desc: 'Daily family bath, hair & dental care products.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'household',
        title: ['Bashundhara Facial Tissue Box (3-Pack)', 'Bashundhara Toilet Tissue (6-Roll Pack)', 'Kitchen Paper Towel Absorbent (2-Roll)', 'Heavy-Duty Aluminum Foil Roll (15m)', 'Food-Grade Cling Wrap Roll (30m)', 'Biodegradable Garbage Trash Bags (30 Pcs)', 'Zip-Lock Freezer Storage Bags (20 Pcs)', 'Duracell AA Alkaline Batteries (4-Pack)', 'Good Knight Gold Flash Liquid Refill', 'Scotch-Brite Scrub Sponge (4-Pack)'][j]!,
        brand: ['Bashundhara', 'Duracell', 'Good Knight'][j % 3]!,
        price: [195, 210, 175, 160, 140, 150, 180, 260, 125, 145][j]!,
        unit: 'pack', weight: 0.5, img: [IMG.tissueBox, IMG.tissueBox, IMG.tissueBox, IMG.organizer, IMG.organizer, IMG.organizer, IMG.lunchBox, IMG.magsafeBattery, IMG.cleaning, IMG.cleaning][j]!,
        desc: 'Everyday paper tissue, kitchen foil & household utilities.'
      })),
    ],
  },

  // 12. Sheba Pharmacy BD (Online Medicine & Healthcare BD) (10 categories x 10 products = 100)
  {
    presetKey: 'bd-medicine',
    defaultSubdomain: 'shebapharma',
    defaultThemeId: 'design-04',
    nicheLabel: 'Medicine & Pharmacy BD',
    name: 'Sheba Pharmacy BD',
    primaryColor: '#0369a1',
    logo: IMG.medicine,
    description:
      'Licensed Bangladeshi online pharmacy & healthcare store — authentic Square, Beximco, Incepta OTC medicines, vitamins, diabetic monitors, surgical & baby care.',
    banner: {
      title: 'Trusted Online Pharmacy & Healthcare',
      subtitle: '100% Genuine Medicines, Vitamins & Medical Devices',
      description:
        'Order authentic Square, Beximco, Incepta & Renata healthcare products, glucometers, and supplements with discreet doorstep delivery.',
      buttonText: 'Shop Healthcare',
      buttonLink: '/products',
      showAnnouncement: true,
      announcementText:
        '100% DGDA-Approved Genuine Medicines • Temperature-Controlled Delivery Across Bangladesh!',
      isSliding: true,
      announcementBgColor: '#0c4a6e',
      announcementTextColor: '#ffffff',
      images: [
        { public_id: 'seed/med-b1', secure_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=1600&q=80' },
        { public_id: 'seed/med-b2', secure_url: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1600&q=80' },
        { public_id: 'seed/med-b3', secure_url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=1600&q=80' },
      ],
    },
    footer: {
      socialLinks: { facebook: 'https://facebook.com/masheco', youtube: 'https://youtube.com/@masheco', tiktok: 'https://tiktok.com/@masheco' },
      contactInfo: { email: 'shebapharma@masheco.com', phone: '+880 1766-203040', address: 'Green Road, Panthapath, Dhaka-1205, Bangladesh' },
      policies: {
        aboutUs: 'Sheba Pharmacy BD supplies temperature-controlled authentic medicines, medical devices, and wellness supplements.',
        privacyPolicy: 'All patient prescriptions and health orders are strictly confidential.',
        termsAndConditions: 'All OTC & healthcare items come with verified batch & expiry dates.',
        returnPolicy: 'Unopened sealed medicines & devices can be returned within 7 days.',
      },
      copyrightText: '© 2026 Sheba Pharmacy BD. All rights reserved. Powered by MASH ECO.',
    },
    categories: [
      { id: 'pain_fever', en: 'Fever, Pain & Headache', bn: 'জ্বর ও ব্যথানাশক', img: IMG.pills },
      { id: 'cold_allergy', en: 'Cold, Cough & Allergy', bn: 'সর্দি, কাশি ও অ্যালার্জি', img: IMG.medicine },
      { id: 'gastric', en: 'Gastric & Digestive Care', bn: 'গ্যাস্ট্রিক ও হজম', img: IMG.pills },
      { id: 'vitamins', en: 'Vitamins & Supplements', bn: 'ভিটামিন ও সাপ্লিমেন্ট', img: IMG.medicine },
      { id: 'diabetes_bp', en: 'Diabetes & BP Care', bn: 'ডায়াবেটিস ও প্রেশার কেয়ার', img: IMG.bpMonitor },
      { id: 'devices', en: 'BP, Glucose & Nebulizers', bn: 'মেডিকেল ডিভাইস', img: IMG.stethoscope },
      { id: 'first_aid', en: 'First Aid & Surgical', bn: 'ফার্স্ট এইড ও সার্জিক্যাল', img: IMG.firstAid },
      { id: 'baby_health', en: 'Mother & Baby Health', bn: 'মা ও শিশু স্বাস্থ্য', img: IMG.baby },
      { id: 'derma_care', en: 'Derma & Skin Care', bn: 'ত্বক ও ডার্মা কেয়ার', img: IMG.cream },
      { id: 'herbal_ors', en: 'ORS, Saline & Herbal', bn: 'স্যালাইন ও হার্বাল', img: IMG.herbal },
    ],
    products: [
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'pain_fever',
        title: ['Napa 500mg Paracetamol (50 Tabs Box)', 'Napa Extra Paracetamol + Caffeine (20 Tabs)', 'Ace Plus Pain & Fever (30 Tabs)', 'Tufnil 200mg Migraine Relief (10 Tabs)', 'Moov Fast Pain Relief Spray (80g)', 'Voligel Diclofenac Pain Gel (50g)', 'Hot Water Bag Electric Rechargeable', 'Ice Pack Gel Compress for Swelling', 'Tiger Balm Red Muscle Ointment (21g)', 'Napa Drop Pediatric Fever (15ml)'][j]!,
        brand: ['Beximco', 'Square', 'Eskayef'][j % 3]!,
        price: [60, 50, 90, 120, 290, 145, 380, 240, 220, 35][j]!,
        unit: 'box', weight: 0.1, img: [IMG.pills, IMG.pills, IMG.medicine, IMG.pills, IMG.lotion, IMG.cream, IMG.firstAid, IMG.firstAid, IMG.cream, IMG.medicine][j]!,
        desc: 'Authentic pharmacy-grade fever, headache & muscle pain relief.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'cold_allergy',
        title: ['Fexo 120mg Non-Drowsy Allergy (20 Tabs)', 'Monas 10mg Montelukast (10 Tabs)', 'Adryl Cough Syrup (100ml)', 'Basok Herbal Cough Syrup (100ml)', 'Strepsils Honey & Lemon Lozenges (24 Pcs)', 'Vicks VapoRub Cold Balm (50g)', 'Afrin Nasal Decongestant Drops', 'Otrivin Adult Nasal Spray (10ml)', 'Steam Vaporizer Facial & Cold Inhaler', 'Histacin Chlorpheniramine (30 Tabs)'][j]!,
        brand: ['Square', 'ACME', 'Beximco', 'Incepta'][j % 4]!,
        price: [180, 175, 110, 95, 220, 210, 120, 180, 490, 30][j]!,
        unit: 'box', weight: 0.15, img: [IMG.pills, IMG.pills, IMG.medicine, IMG.medicine, IMG.pills, IMG.medicine, IMG.lotion, IMG.lotion, IMG.medicalDevice, IMG.pills][j]!,
        desc: 'Fast relief for seasonal cold, cough, sinus & allergies.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'gastric',
        title: ['Sergel 20mg Esomeprazole (30 Caps)', 'Seclo 20mg Omeprazole (30 Caps)', 'Maxpro 20mg Gastric Relief (30 Tabs)', 'Entacyd Plus Antacid Syrup (200ml)', 'Gaviscon Peppermint Liquid (200ml)', 'Eno Fruit Salt Lemon Sachet (6-Pack)', 'Isabgol Husk Digestive Fiber (200g)', 'Progut Probiotic Gut Capsules (10 Caps)', 'Pudin Hara Herbal Digestion Pearls', 'ORSaline-N Rehydration Salt (20 Pack)'][j]!,
        brand: ['Healthcare', 'Square', 'Renata', 'SMC'][j % 4]!,
        price: [210, 180, 210, 110, 340, 120, 290, 250, 160, 120][j]!,
        unit: 'box', weight: 0.15, img: IMG.medicine,
        desc: 'Trusted acidity, heartburn & digestive wellness medicines.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'vitamins',
        title: ['Ceevit 250mg Vitamin C Chewable (30 Tabs)', 'Calbo-D Calcium + Vit D3 (30 Tabs)', 'Neuro-B Vitamin B1+B6+B12 (30 Tabs)', 'D-Rise 20000 IU Vitamin D3 (10 Caps)', 'Centrum Adults Multivitamin (30 Tabs)', 'Seven Seas Cod Liver Oil (100 Caps)', 'Zinc-B Syrup Immunity Booster (100ml)', 'Omega-3 Fish Oil 1000mg (60 Softgels)', 'Biotin 10000mcg Hair & Nail (60 Tabs)', 'E-Cap 400IU Vitamin E (30 Caps)'][j]!,
        brand: ['Square', 'Beximco', 'Renata', 'Centrum'][j % 4]!,
        price: [60, 240, 270, 200, 1150, 890, 95, 950, 850, 210][j]!,
        unit: 'box', weight: 0.15, img: [IMG.pills, IMG.pills, IMG.pills, IMG.pills, IMG.medicine, IMG.medicine, IMG.medicine, IMG.pills, IMG.pills, IMG.pills][j]!,
        desc: 'Essential daily vitamins, minerals & immunity supplements.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'diabetes_bp',
        title: ['Accu-Chek Active Test Strips (50 Pcs)', 'Bionime GM550 Blood Glucose Strips (50)', 'Sugar Free Gold Low-Cal Sweetener (500)', 'Stevia Natural Zero-Calorie Drops (30ml)', 'Sterile Blood Lancet Needles (100 Pcs)', 'Comet 500mg Metformin (30 Tabs)', 'Diabetic Compression Cotton Socks (Pair)', 'Pill Organizer 7-Day Morning/Night Box', 'Insulin Travel Cooling Pouch Case', 'Low-GI Diabetic Care Nutrition Powder (400g)'][j]!,
        brand: ['Roche', 'Bionime', 'Square', 'Ensure'][j % 4]!,
        price: [1150, 1250, 480, 390, 180, 120, 350, 240, 690, 1350][j]!,
        unit: 'box', weight: 0.25, img: [IMG.bpMonitor, IMG.bpMonitor, IMG.herbal, IMG.herbal, IMG.medicalDevice, IMG.pills, IMG.medicine, IMG.pills, IMG.firstAid, IMG.proteinPowder][j]!,
        desc: 'Complete blood sugar & blood pressure management supplies.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'devices',
        title: ['Omron HEM-7120 Digital BP Monitor', 'Accu-Chek Active Glucometer Kit + 10 Strips', 'Rossmax Fingertip Pulse Oximeter', 'Omron NE-C28 Compressor Nebulizer', 'Digital Infrared Non-Contact Thermometer', 'Rossmax Aneroid Stethoscope & BP Set', 'Digital Weighing Bathroom Scale (180kg)', 'Adjustable Elbow Crutch / Walking Stick', 'Orthopedic Lumbar Back Support Belt', 'Knee Cap Hinged Orthopedic Brace'][j]!,
        brand: ['Omron', 'Roche', 'Rossmax', 'Sheba'][j % 4]!,
        price: [3450, 1650, 1450, 3850, 1150, 1950, 1250, 850, 790, 650][j]!,
        unit: 'box', weight: 0.65, img: [IMG.bpMonitor, IMG.medicalDevice, IMG.medicalDevice, IMG.medicalDevice, IMG.medicalDevice, IMG.stethoscope, IMG.medicalDevice, IMG.medicalDevice, IMG.firstAid, IMG.firstAid][j]!,
        desc: 'Clinically accurate home diagnostic & orthopedic medical devices.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'first_aid',
        title: ['Complete Home & Car First Aid Kit (32 Pcs)', 'Hexisol Hand Rub Sanitizer (250ml)', 'Savlon Antiseptic Cream (60g)', 'Povisep Povidone-Iodine Solution (100ml)', 'Hansaplast Washproof Bandages (50 Pcs)', 'Sterile Cotton Roll & Gauze Bandage Pack', 'KN95 Protective Face Masks (10-Pack)', 'Nitrile Powder-Free Exam Gloves (100 Pcs)', 'Micropore Surgical Paper Tape (2-Roll)', 'Digital Flexible Tip Fever Thermometer'][j]!,
        brand: ['ACI', 'Hansaplast', 'Jayson', 'Sheba'][j % 4]!,
        price: [790, 180, 125, 110, 190, 150, 290, 650, 140, 220][j]!,
        unit: 'box', weight: 0.3, img: [IMG.firstAid, IMG.handSoap, IMG.cream, IMG.medicine, IMG.firstAid, IMG.firstAid, IMG.medicalDevice, IMG.medicalDevice, IMG.firstAid, IMG.medicalDevice][j]!,
        desc: 'Essential wound dressing, sanitizers & emergency first-aid kit.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'baby_health',
        title: ['Lactogen 1 Infant Formula Tin (400g)', 'Cerelac Wheat & Milk Stage 1 (400g)', 'Gripe Water Colic Relief (150ml)', 'Sudocrem Diaper Rash Antiseptic Cream (125g)', 'Meril Baby Olive Oil (200ml)', 'Nasal Aspirator Mucus Cleaner for Infants', 'PediaSure Complete Nutrition Vanilla (400g)', 'Pregnacare Max Prenatal Vitamins (56 Tabs)', 'Digital Baby Weight & Height Scale', 'Sterilized Baby Medicine Dropper & Spoon'][j]!,
        brand: ['Nestle', 'Sudocrem', 'Meril', 'Abbott'][j % 4]!,
        price: [890, 540, 140, 790, 290, 250, 1250, 1850, 2950, 150][j]!,
        unit: 'box', weight: 0.45, img: IMG.baby,
        desc: 'Pediatric nutrition, rash care & maternity essentials.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'derma_care',
        title: ['AcneAid Bar Oil Control Cleanser (100g)', 'Clindamycin + Nicotinamide Acne Gel', 'Ketoconazole 2% Anti-Dandruff Shampoo', 'Calamine Soothing Anti-Itch Lotion (100ml)', 'Permethrin / Scabex Skin Cream (30g)', 'Urea 10% Cracked Heel Repair Cream', 'La Roche-Posay Cicaplast Baume B5 (40ml)', 'CeraVe Hydrating Facial Cleanser (236ml)', 'Eucerin Sun Fluid Pigment Control SPF50+', 'Moov / Boroline Antiseptic Skin Cream'][j]!,
        brand: ['Stiefel', 'Square', 'CeraVe', 'Eucerin'][j % 4]!,
        price: [420, 160, 280, 145, 95, 290, 1850, 1850, 2450, 120][j]!,
        unit: 'pack', weight: 0.2, img: IMG.cream,
        desc: 'Dermatologist-prescribed cleansers, acne gels & barrier creams.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'herbal_ors',
        title: ['SMC Tasty Saline Lemon & Orange (20 Pack)', 'Hamdard Safi Natural Blood Purifier (200ml)', 'Hamdard Sualin Throat Tablets (60 Tabs)', 'Dabur Chyawanprash Immunity Paste (500g)', 'Pure Isabgol Husk Constipation Relief (200g)', 'Hamdard Rooh Afza Energy Syrup (750ml)', 'Organic Tulsi & Ginger Cough Drops', 'Electrolyte Sports Hydration Sachets (10)', 'Neem & Aloe Vera Detox Capsules (60)', 'Khejurer Gur & Black Seed Tonic (250g)'][j]!,
        brand: ['SMC', 'Hamdard', 'Dabur', 'Herbal BD'][j % 4]!,
        price: [140, 220, 180, 390, 290, 320, 150, 260, 380, 350][j]!,
        unit: 'pack', weight: 0.35, img: IMG.herbal,
        desc: 'Traditional Bangladeshi Unani, herbal tonics & oral rehydration.'
      })),
    ],
  },

  // 13. CircuitLab BD (Electronics Parts, Robotics & IoT BD) (10 categories x 10 products = 100)
  {
    presetKey: 'bd-robotics-parts',
    defaultSubdomain: 'circuitlab',
    defaultThemeId: 'design-03',
    nicheLabel: 'Electronics Parts & Circuit BD',
    name: 'CircuitLab BD',
    primaryColor: '#0f172a',
    logo: IMG.circuit,
    description:
      'Bangladesh’s #1 electronics components, robotics & DIY circuit shop — Arduino, ESP32, Raspberry Pi, sensors, motor drivers, ICs, Li-Po batteries & soldering tools.',
    banner: {
      title: 'Robotics, IoT & Electronics Components',
      subtitle: 'Arduino, ESP32, Sensors, Motors & Soldering Tools',
      description:
        'Everything for BUET, KUET, RUET, SUST & hobbyist engineering projects — genuine boards, sensors, PCBs & tools delivered across Bangladesh.',
      buttonText: 'Browse Components',
      buttonLink: '/products',
      showAnnouncement: true,
      announcementText:
        'University Project Bulk Discount Available • Same-Day Dispatch from Elephant Road & Nawabpur!',
      isSliding: true,
      announcementBgColor: '#020617',
      announcementTextColor: '#ffffff',
      images: [
        { public_id: 'seed/cir-b1', secure_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1600&q=80' },
        { public_id: 'seed/cir-b2', secure_url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1600&q=80' },
        { public_id: 'seed/cir-b3', secure_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=1600&q=80' },
      ],
    },
    footer: {
      socialLinks: { facebook: 'https://facebook.com/masheco', youtube: 'https://youtube.com/@masheco', tiktok: 'https://tiktok.com/@masheco' },
      contactInfo: { email: 'circuitlab@masheco.com', phone: '+880 1833-304050', address: 'Nawabpur / Elephant Road Tech Hub, Dhaka-1205' },
      policies: {
        aboutUs: 'CircuitLab BD supplies tested microcontrollers, sensors, ICs, and lab tools to students and engineers across Bangladesh.',
        privacyPolicy: 'Project BOMs and customer order details remain private.',
        termsAndConditions: 'Every board & sensor is tested before dispatch.',
        returnPolicy: '7-day replacement for any DOA (Dead on Arrival) component.',
      },
      copyrightText: '© 2026 CircuitLab BD. All rights reserved. Powered by MASH ECO.',
    },
    categories: [
      { id: 'microcontrollers', en: 'Arduino & Microcontrollers', bn: 'আর্ডুইনো ও কন্ট্রোলার', img: IMG.arduino },
      { id: 'iot_wireless', en: 'ESP32, Wi-Fi & GSM Modules', bn: 'ইএসপি৩২ ও আইওটি মডিউল', img: IMG.circuitPcb },
      { id: 'sensors', en: 'Sensors & Transducers', bn: 'সেন্সর মডিউল', img: IMG.circuitMacro },
      { id: 'motors_drivers', en: 'Motors, Servos & Drivers', bn: 'মোটর ও ড্রাইভার', img: IMG.circuit },
      { id: 'ics_passive', en: 'ICs, Resistors & Transistors', bn: 'আইসি, রেজিস্টর ও ক্যাপাসিটর', img: IMG.circuitPcb },
      { id: 'soldering_tools', en: 'Soldering & Multimeters', bn: 'সোল্ডারিং ও মাল্টিমিটার', img: IMG.soldering },
      { id: 'power_bms', en: 'Buck, Boost & BMS Modules', bn: 'পাওয়ার সাপ্লাই ও বিএমএস', img: IMG.circuitMacro },
      { id: 'batteries', en: 'Li-Po, 18650 & Chargers', bn: 'ব্যাটারি ও চার্জার', img: IMG.magsafeBattery },
      { id: 'displays_pcb', en: 'Displays, PCBs & Jumpers', bn: 'ডিসপ্লে ও পিসিবি', img: IMG.circuitPcb },
      { id: 'robotics_kits', en: 'DIY Robotics & Project Kits', bn: 'রোবটিক্স প্রজেক্ট কিট', img: IMG.roboticsLab },
    ],
    products: [
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'microcontrollers',
        title: ['Arduino Uno R3 ATmega328P + USB Cable', 'Arduino Mega 2560 R3 CH340', 'Arduino Nano V3.0 Type-C', 'Raspberry Pi 5 (8GB RAM)', 'Raspberry Pi Pico W RP2040 Wi-Fi', 'STM32F103C8T6 Blue Pill ARM Board', 'ATmega328P-PU Standalone IC + Socket', 'PIC16F877A 8-Bit Microcontroller', 'ATtiny85 Digispark Mini USB Board', 'Arduino Pro Mini 5V 16MHz'][j]!,
        brand: ['Arduino', 'Raspberry Pi', 'ST', 'Microchip'][j % 4]!,
        price: [480, 1250, 360, 9800, 890, 320, 240, 280, 290, 260][j]!,
        unit: 'piece', weight: 0.1, img: [IMG.arduino, IMG.arduino, IMG.circuitPcb, IMG.circuitMacro, IMG.circuitPcb, IMG.circuit, IMG.circuitMacro, IMG.circuit, IMG.arduino, IMG.circuitPcb][j]!,
        desc: 'Tested genuine microcontroller development board for robotics & IoT.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'iot_wireless',
        title: ['ESP32 DevKit V1 30-Pin Wi-Fi + BLE', 'ESP32-CAM Wi-Fi + OV2640 Camera Board', 'NodeMCU ESP8266 CP2102 Wi-Fi', 'HC-05 Bluetooth Serial Module', 'SIM800L GSM/GPRS Mini Module', 'SIM900A Dual-Band GSM/SMS Shield', 'NEO-6M GPS Satellite Module + Antenna', 'NRF24L01+ PA+LNA Long Range RF (1km)', 'RC522 RFID 13.56MHz Reader + Tag', '433MHz RF Wireless Transmitter & Receiver'][j]!,
        brand: ['Espressif', 'AI-Thinker', 'SIMCom', 'Nordic'][j % 4]!,
        price: [450, 750, 340, 380, 460, 950, 490, 320, 190, 120][j]!,
        unit: 'piece', weight: 0.08, img: [IMG.circuitPcb, IMG.circuitMacro, IMG.arduino, IMG.circuit][j % 4]!,
        desc: 'Wireless IoT, GSM, GPS & Bluetooth communication module.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'sensors',
        title: ['HC-SR04 Ultrasonic Distance Sensor', 'DHT22 Digital Temp & Humidity Sensor', 'MPU-6050 6-Axis Gyro + Accelerometer', 'MQ-2 Flammable Gas & Smoke Sensor', 'IR Obstacle Avoidance Sensor (5-Pack)', 'PIR HC-SR501 Motion Detector', 'Soil Moisture Capacitive Corrosion-Free', 'ACS712 30A AC/DC Current Sensor', 'Load Cell 5kg + HX711 Weight Amplifier', 'MAX30102 Heart Rate & SpO2 Sensor'][j]!,
        brand: 'CircuitLab',
        price: [95, 290, 210, 145, 220, 110, 130, 180, 240, 260][j]!,
        unit: 'piece', weight: 0.05, img: [IMG.circuitMacro, IMG.circuitPcb, IMG.circuit, IMG.arduino][j % 4]!,
        desc: 'Calibrated sensor module ready for Arduino & ESP32.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'motors_drivers',
        title: ['L298N Dual H-Bridge Motor Driver', 'BTS7960 43A High-Current Motor Driver', 'SG90 Micro Servo Motor (9g Metal Gear)', 'MG996R High-Torque 11kg Metal Servo', 'NEMA 17 Stepper Motor + A4988 Driver', 'BO Gear Motor 150RPM + Rubber Wheel (4-Pack)', 'N20 Micro Metal Gear Motor 600RPM', '12V 775 High-Speed DC Motor', 'Brushless 2212 1000KV Drone Motor + 30A ESC', '5V Stepper Motor 28BYJ-48 + ULN2003'][j]!,
        brand: 'CircuitLab',
        price: [185, 650, 210, 390, 1250, 480, 320, 490, 1150, 220][j]!,
        unit: 'piece', weight: 0.2, img: [IMG.circuit, IMG.roboticsLab, IMG.circuitPcb, IMG.circuitMacro][j % 4]!,
        desc: 'High-torque robotics motors, servos & H-bridge drivers.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'ics_passive',
        title: ['600-Piece 1/4W Resistor Assortment Kit', 'NE555 Timer IC (10-Piece Pack)', 'L7805 5V Voltage Regulator (10 Pcs)', '120-Piece Electrolytic Capacitor Kit', 'IRFZ44N N-Channel Power MOSFET (5 Pcs)', 'PC817 Optocoupler Isolation IC (10 Pcs)', '1N4007 & 1N5819 Diode Combo (50 Pcs)', '5mm RGB & Diffused LED 200-Piece Kit', '5V 4-Channel Optocoupler Relay Module', '10K Potentiometer + Tactile Switch Kit'][j]!,
        brand: 'CircuitLab',
        price: [220, 120, 150, 240, 180, 110, 95, 190, 260, 160][j]!,
        unit: 'pack', weight: 0.12, img: [IMG.circuitPcb, IMG.circuitMacro, IMG.circuit, IMG.arduino][j % 4]!,
        desc: 'Essential discrete electronic components & lab assortments.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'soldering_tools',
        title: ['60W Adjustable Temperature Soldering Iron Kit', 'UNI-T UT33D+ Digital Multimeter', 'Mechanic 63/37 Rosin Core Solder Wire (100g)', 'Desoldering Pump Vacuum Solder Sucker', 'Helping Hand Magnifier with Alligator Clips', '858D Hot Air SMD Rework Station', '12V/24V Portable USB-C TS101 Style Iron', 'Precision Anti-Static Tweezers (6-Piece)', 'Wire Stripper & Dupont Crimping Plier', 'No-Clean Soldering Flux Paste & Wick'][j]!,
        brand: ['UNI-T', 'Mechanic', 'CircuitLab'][j % 3]!,
        price: [690, 1150, 380, 180, 450, 3450, 2250, 350, 650, 190][j]!,
        unit: 'box', weight: 0.45, img: [IMG.soldering, IMG.roboticsLab, IMG.soldering, IMG.circuitPcb][j % 4]!,
        desc: 'Precision soldering, SMD rework & diagnostic lab tools.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'power_bms',
        title: ['LM2596 DC-DC Step-Down Buck Converter', 'XL6009 DC-DC Step-Up Boost Module', 'XL4015 5A CC/CV Buck Charger Module', '3S 12.6V 20A Lithium BMS Protection Board', '4S 16.8V 40A Balance BMS Board', 'TP4056 Type-C 1A Lithium Charger (5-Pack)', '12V 5A Industrial SMPS Power Adapter', 'MB102 Breadboard 3.3V/5V Power Supply', '5V to 12V Router Mini UPS Boost Cable', 'AC-DC 220V to 5V 2A Isolated Module'][j]!,
        brand: 'CircuitLab',
        price: [110, 125, 220, 180, 290, 190, 490, 95, 160, 145][j]!,
        unit: 'piece', weight: 0.1, img: [IMG.circuitMacro, IMG.circuitPcb, IMG.charger, IMG.circuit][j % 4]!,
        desc: 'Efficient DC-DC power converters, BMS & regulated adapters.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'batteries',
        title: ['18650 3.7V 2600mAh Li-Ion Cell (2-Pack)', '3S 11.1V 2200mAh 35C Li-Po Drone Battery', 'IMAX B6 80W Balance Li-Po Charger', '9V Heavy Duty Battery + Snap Clip (4-Pack)', '4-Slot 18650 Series Battery Holder', '4V 4Ah Rechargeable Lead-Acid UPS Battery', '6V Solar Panel 5W Polycrystalline Mini', 'CR2032 3V Lithium Coin Cell (5-Pack)', 'XT60 & T-Plug High-Current Connectors (5 Pair)', 'Li-Ion Spot Welder Mini Portable DIY Kit'][j]!,
        brand: 'CircuitLab',
        price: [480, 1650, 2450, 220, 140, 490, 380, 120, 240, 1450][j]!,
        unit: 'piece', weight: 0.35, img: [IMG.magsafeBattery, IMG.powerbank, IMG.charger, IMG.magsafeBattery][j % 4]!,
        desc: 'High-discharge robotics batteries & smart balance chargers.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'displays_pcb',
        title: ['0.96-inch I2C OLED Display (Blue/White)', '16x2 Green LCD + I2C Backpack Module', '2.4-inch ILI9341 TFT Touch Display', '830-Point Solderless Breadboard', '120-Piece Jumper Wires (M-M / M-F / F-F)', 'Double-Sided Prototyping Veroboard (5-Pack)', 'MAX7219 8x32 Dot Matrix LED Display', 'Copper Clad Single-Sided PCB Sheet (3-Pack)', 'Ferric Chloride PCB Etching Powder (200g)', 'Screw Terminal Block 2-Pin & 3-Pin (20 Pcs)'][j]!,
        brand: 'CircuitLab',
        price: [260, 220, 690, 140, 195, 220, 340, 260, 150, 140][j]!,
        unit: 'piece', weight: 0.15, img: [IMG.circuitPcb, IMG.arduino, IMG.circuitMacro, IMG.circuit][j % 4]!,
        desc: 'OLED/TFT displays, breadboards & PCB prototyping supplies.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'robotics_kits',
        title: ['Arduino 4WD Obstacle Avoiding Robot Kit', 'Line Follower Robot (LFR) 5-Sensor Chassis', 'IoT Smart Home 4-Relay ESP8266 Kit', '4-DOF Acrylic Robotic Arm + 4 Servos', 'Automatic Plant Watering Soil Pump Kit', 'Arduino Beginner Ultimate 37-Sensor Box', 'Soccer Bot High-Speed Competition Chassis', '2WD Smart Car Acrylic Chassis + Motors', 'DIY Solar Tracker Dual-Axis STEM Kit', 'RFID Smart Door Lock Project Bundle'][j]!,
        brand: 'CircuitLab',
        price: [1850, 2450, 1250, 1650, 790, 2250, 2950, 650, 1450, 1150][j]!,
        unit: 'box', weight: 0.85, img: [IMG.roboticsLab, IMG.arduino, IMG.circuitPcb, IMG.circuitMacro][j % 4]!,
        desc: 'Complete engineering project kit with chassis, sensors & code guide.'
      })),
    ],
  },

  // 14. KhelaGhor Sports & Gym BD (10 categories x 10 products = 100)
  {
    presetKey: 'bd-sports-fitness',
    defaultSubdomain: 'khelaghor',
    defaultThemeId: 'design-01',
    nicheLabel: 'Sports & Fitness BD',
    name: 'KhelaGhor Sports & Gym',
    primaryColor: '#c2410c',
    logo: IMG.sports,
    description:
      'Bangladesh’s complete sports & home fitness store — Cricket bats, footballs, turf boots, badminton rackets, adjustable dumbbells, yoga mats & cycling gear.',
    banner: {
      title: 'Cricket, Football & Home Gym Gear',
      subtitle: 'Match-Grade Sports Equipment Across Bangladesh',
      description:
        'Gear up with Kashmir Willow cricket bats, FIFA-grade footballs, turf boots, Yonex rackets, and home workout dumbbells.',
      buttonText: 'Shop Sports Gear',
      buttonLink: '/products',
      showAnnouncement: true,
      announcementText:
        'Free Cricket Grip & Ball with Every Bat • Cash on Delivery Across All 64 Districts!',
      isSliding: true,
      announcementBgColor: '#7c2d12',
      announcementTextColor: '#ffffff',
      images: [
        { public_id: 'seed/spt-b1', secure_url: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=1600&q=80' },
        { public_id: 'seed/spt-b2', secure_url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1600&q=80' },
        { public_id: 'seed/spt-b3', secure_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1600&q=80' },
      ],
    },
    footer: {
      socialLinks: { facebook: 'https://facebook.com/masheco', youtube: 'https://youtube.com/@masheco', tiktok: 'https://tiktok.com/@masheco' },
      contactInfo: { email: 'khelaghor@masheco.com', phone: '+880 1922-405060', address: 'Moulana Bhasani Stadium Market, Gulistan, Dhaka-1000' },
      policies: {
        aboutUs: 'KhelaGhor equips athletes, turf players, and fitness enthusiasts across Bangladesh with durable sports gear.',
        privacyPolicy: 'Your personal order details are securely protected.',
        termsAndConditions: '7-day size exchange on all turf boots, jerseys & gloves.',
        returnPolicy: '7-day easy return on unused equipment with original packaging.',
      },
      copyrightText: '© 2026 KhelaGhor Sports & Gym. All rights reserved. Powered by MASH ECO.',
    },
    categories: [
      { id: 'cricket', en: 'Cricket Bats & Tape Tennis', bn: 'ক্রিকেট ব্যাট ও বল', img: IMG.cricketBat },
      { id: 'football', en: 'Football & Turf Boots', bn: 'ফুটবল ও টার্ফ বুট', img: IMG.football },
      { id: 'badminton', en: 'Badminton & Table Tennis', bn: 'ব্যাডমিন্টন ও ইনডোর', img: IMG.badminton },
      { id: 'dumbbells', en: 'Dumbbells & Home Gym', bn: 'ডাম্বেল ও জিম', img: IMG.dumbbell },
      { id: 'yoga_bands', en: 'Yoga Mats & Resistance Bands', bn: 'ইয়োগা ম্যাট ও ব্যান্ড', img: IMG.fitness },
      { id: 'cycling', en: 'Cycling Helmets & Lights', bn: 'সাইক্লিং এক্সেসরিজ', img: IMG.cyclingHelmet },
      { id: 'jerseys', en: 'Sports Jerseys & Tracksuits', bn: 'জার্সি ও ট্র্যাকস্যুট', img: IMG.shirt },
      { id: 'gym_acc', en: 'Gym Gloves, Belts & Shakers', bn: 'জিম গ্লাভস ও শেকার', img: IMG.waterBottle },
      { id: 'swimming', en: 'Swimming & Outdoor Gear', bn: 'সুইমিং ও আউটডোর', img: IMG.campingTent },
      { id: 'kids_sports', en: 'Kids Skating & Sports', bn: 'বাচ্চাদের খেলাধুলা', img: IMG.skateboard },
    ],
    products: [
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'cricket',
        title: ['CA Plus Kashmir Willow Tape Tennis Bat', 'SS Master 5000 Hard-Ball Cricket Bat', 'BD Tigers Tape Tennis Hard Bat', 'Cosco Light Weight Tennis Balls (6-Pack)', 'SG Club Leather Match Cricket Ball', 'DSC Batting Pads & Gloves Combo', 'SG Abdominal Guard & Thigh Pad Set', 'Wooden Stumps & Bails Complete Set', 'Heavy-Duty Cricket Kit Duffle Bag', 'Octopus Non-Slip Cricket Bat Grip (3-Pack)'][j]!,
        brand: ['CA', 'SS', 'SG', 'DSC', 'Cosco'][j % 5]!,
        price: [1650, 4850, 1250, 690, 550, 2650, 750, 890, 1850, 250][j]!,
        unit: 'piece', weight: 1.2, img: [IMG.cricketBat, IMG.cricketBat, IMG.cricketBatAction, IMG.cricketBall, IMG.cricketBall, IMG.cricketHelmet, IMG.cricketHelmet, IMG.cricketWicket, IMG.bag, IMG.cricketBat][j]!,
        desc: 'Match-ready cricket bat & protective gear for turf & leather ball.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'football',
        title: ['Adidas Al Rihla Style Match Football (Size 5)', 'Nivia Storm Turf Grass Football', 'Predator Astro-Turf Football Boots', 'Mercurial Speed Cleat Football Boots', 'Goalkeeper Padded Latex Grip Gloves', 'Shin Guard + Compression Calf Sleeves', 'Sports Ball Air Pump + 3 Needles', 'Futsal Indoor Low-Bounce Ball', 'Portable Foldable Pop-Up Goal Post', '10-Piece Agility Speed Training Cones'][j]!,
        brand: ['Nivia', 'KhelaGhor', 'Adidas Style'][j % 3]!,
        price: [1450, 950, 2450, 2650, 990, 450, 290, 1150, 1950, 490][j]!,
        unit: 'piece', weight: 0.55, img: j === 2 || j === 3 ? IMG.shoes : IMG.football,
        desc: 'Durable astro-turf boots, match footballs & training gear.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'badminton',
        title: ['Yonex Astrox Smash Carbon Racket', 'Yonex Mavis 350 Nylon Shuttlecock (6-Pack)', 'Feather Tournament Shuttlecock Tube (12)', 'Portable Badminton Net + Pole Set', 'Carrom Board Full-Size Tournament (32")', 'Stag 2-Player Table Tennis Bat + 6 Balls', 'Magnetic Folding Wooden Chess Board', '2-in-1 Racquet Kit Bag Waterproof', 'Towel & PU Non-Slip Racket Overgrip (5)', 'Ludo & Uno Family Board Game Combo'][j]!,
        brand: ['Yonex', 'Stag', 'KhelaGhor'][j % 3]!,
        price: [2850, 1150, 1350, 950, 2250, 890, 650, 750, 290, 450][j]!,
        unit: 'piece', weight: 0.45, img: [IMG.badminton, IMG.shuttlecock, IMG.shuttlecock, IMG.badminton, IMG.chessBoard, IMG.tennisRacket, IMG.chessBoard, IMG.bag, IMG.badminton, IMG.chessBoard][j]!,
        desc: 'Winter badminton & indoor family sports gear.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'dumbbells',
        title: ['20kg Adjustable PVC Dumbbell & Barbell Set', 'Hex Rubber Coated Dumbbell Pair (5kg x 2)', 'Heavy-Duty Doorway Pull-Up Chin Bar', '4-Wheel AB Roller with Knee Pad', 'Push-Up Bar Stand Non-Slip Pair', 'Cast Iron Kettlebell (8kg)', 'Adjustable Hand Gripper (10–60kg Counter)', 'Weighted Skipping Jump Rope Ball Bearing', 'Multi-Angle Foldable Weight Bench', 'Twister Waist Slimming Disc Board'][j]!,
        brand: 'IronFit BD',
        price: [2250, 2450, 1150, 690, 450, 1650, 390, 420, 6850, 550][j]!,
        unit: 'box', weight: 4.5, img: [IMG.dumbbell, IMG.dumbbell, IMG.fitness, IMG.dumbbell, IMG.dumbbell, IMG.dumbbell, IMG.dumbbell, IMG.fitness, IMG.fitness, IMG.fitness][j]!,
        desc: 'Build muscle & stay fit at home with durable gym weights.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'yoga_bands',
        title: ['10mm Extra-Thick NBR Non-Slip Yoga Mat', '5-Level Fabric Booty & Leg Resistance Bands', '11-Piece Tube Resistance Band Home Gym', 'EVA High-Density Foam Muscle Roller', '65cm Anti-Burst Gym Yoga Balance Ball', '6mm TPE Eco Dual-Color Yoga Mat + Bag', 'Ankle & Wrist Adjustable Weights (2kg Pair)', 'Figure-8 Chest & Shoulder Expander', 'Acupressure Foot & Back Massage Mat', 'Foldable Gymnastics Exercise Mat'][j]!,
        brand: 'IronFit BD',
        price: [890, 650, 950, 790, 990, 1250, 690, 350, 750, 2450][j]!,
        unit: 'piece', weight: 0.9, img: [IMG.fitness, IMG.dumbbell, IMG.fitness, IMG.fitness, IMG.fitness, IMG.fitness, IMG.dumbbell, IMG.fitness, IMG.fitness, IMG.fitness][j]!,
        desc: 'Non-slip mats & progressive resistance bands for home workouts.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'cycling',
        title: ['Aerodynamic Vent MTB Cycling Helmet', 'USB Rechargeable 800-Lumen Bike Headlight + Tail', '4-Digit Heavy Steel Cable Bicycle Lock', 'Gel Padded Breathable Cycling Gloves', 'Waterproof Phone Frame Bag for Bicycle', 'Alloy Bottle Cage + 750ml Sports Bottle', 'High-Pressure Floor Bike Pump with Gauge', 'Loud Electric Horn & Anti-Theft Alarm', 'Soft Gel Comfort Bicycle Seat Cover', '360° Bar-End Convex Rearview Mirror (Pair)'][j]!,
        brand: 'RiderBD',
        price: [1450, 690, 490, 450, 590, 450, 850, 550, 390, 350][j]!,
        unit: 'piece', weight: 0.35, img: [IMG.cyclingHelmet, IMG.cyclingHelmet, IMG.sports, IMG.sports, IMG.sports, IMG.waterBottle, IMG.sports, IMG.sports, IMG.sports, IMG.sports][j]!,
        desc: 'Safety helmets, bright lights & touring gear for BD cyclists.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'jerseys',
        title: ['Bangladesh Cricket Official Fan Jersey 2026', 'Dry-Fit Football Jersey & Shorts Set', 'Men’s Compression Base Layer T-Shirt', 'Breathable Gym Stringer Tank Top (2-Pack)', 'Slim-Fit Poly-Spandex Tracksuit Set', 'Quick-Dry Running Shorts with Zip Pocket', 'Windproof Marathon & Cycling Windbreaker', 'Cotton-Fleece Gym Hoodie - Charcoal', 'Anti-Blister Cushioned Sports Socks (4 Pair)', 'Sweat-Absorbent Headband & Wristbands'][j]!,
        brand: 'ActiveBD',
        price: [650, 790, 550, 690, 1650, 590, 1250, 1350, 450, 250][j]!,
        unit: 'piece', weight: 0.3, img: IMG.shirt,
        desc: 'Moisture-wicking athletic apparel for cricket, turf & gym.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'gym_acc',
        title: ['Padded Wrist-Wrap Leather Gym Gloves', '600ml BPA-Free Protein Shaker with Whisk Ball', 'Weightlifting Heavy Duty Nylon Lever Belt', '2.2-Liter Motivational Time-Marked Jug', 'Lifting Wrist Straps Cotton Pair', '3-Compartment Gym Duffle Bag with Shoe Pocket', 'Knee Sleeves 7mm Neoprene Squat Support', 'Liquid Chalk Grip Enhancer (200ml)', 'Microfiber Quick-Dry Gym Cooling Towel', 'Digital Stop-Watch & Interval Timer'][j]!,
        brand: 'IronFit BD',
        price: [590, 450, 1350, 650, 390, 1450, 950, 490, 350, 450][j]!,
        unit: 'piece', weight: 0.35, img: [IMG.fitness, IMG.waterBottle, IMG.fitness, IMG.waterBottle, IMG.fitness, IMG.bag, IMG.fitness, IMG.proteinPowder, IMG.fitness, IMG.smartwatch][j]!,
        desc: 'Essential gym lifting support & hydration accessories.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'swimming',
        title: ['Anti-Fog UV Protection Swimming Goggles + Earplugs', 'Waterproof Silicone Swimming Cap', 'Men’s Quick-Dry Knee-Length Swim Shorts', '2-Person Waterproof Camping Dome Tent', 'Rechargeable Solar Camping Lantern + Powerbank', 'Stainless Steel 1L Vacuum Sports Flask', 'Foldable Aluminum Picnic & Camping Chair', 'Inflatable Neck Travel & Camping Pillow', '40L Waterproof Trekking Hiking Backpack', 'Survival Multi-Tool Compass & Whistle'][j]!,
        brand: 'RiderBD',
        price: [550, 290, 650, 3450, 890, 950, 1350, 390, 2250, 450][j]!,
        unit: 'piece', weight: 0.5, img: [IMG.volleyball, IMG.volleyball, IMG.shirt, IMG.campingTent, IMG.campingTent, IMG.waterBottle, IMG.campingTent, IMG.bedding, IMG.bag, IMG.campingTent][j]!,
        desc: 'Swimming pool essentials & Cox’s Bazar / Bandarban camping gear.'
      })),
      ...Array.from({ length: 10 }, (_, j) => ({
        cat: 'kids_sports',
        title: ['Adjustable 4-Wheel Inline Roller Skates + Helmet', 'Kids 3-Wheel LED Kick Scooter', 'Adjustable Height Kids Basketball Hoop Stand', 'Kids Plastic Cricket Bat, Stumps & Ball Set', '21-inch Maple Wood Beginner Skateboard', 'Kids Boxing Punching Bag & Gloves Set', 'Soft Foam Indoor Safe Football', 'Kids Swimming Arm Floaties & Ring Set', 'Foldable Mini Table-Top Foosball Game', 'Kids Rainbow Jump Rope + Hula Hoop'][j]!,
        brand: 'KidsJoy',
        price: [2450, 2250, 1650, 690, 1850, 1450, 450, 550, 1950, 490][j]!,
        unit: 'box', weight: 1.5, img: [IMG.skateboard, IMG.skateboard, IMG.basketball, IMG.cricketWicket, IMG.skateboard, IMG.dumbbell, IMG.football, IMG.volleyball, IMG.chessBoard, IMG.toys][j]!,
        desc: 'Active outdoor & indoor sports toys for growing kids.'
      })),
    ],
  },
];
