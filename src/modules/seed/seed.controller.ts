import { Request, Response } from "express";
import { Category } from "../category/category.model";
import { Product } from "../product/product.model";
import { Types } from "mongoose";
import ApiResponse from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { getIO } from "../../socket";

const emitSeedProgress = (payload: {
  jobId: string;
  scope: "showcase_single" | "showcase_all";
  presetKey?: string;
  storeName?: string;
  completedStores?: number;
  totalStores?: number;
  percent: number;
  stage: string;
  status: "running" | "done" | "error";
  error?: string;
}) => {
  try {
    getIO().emit("seed_progress", payload);
  } catch {
    // Ignore if socket server is not yet initialized
  }
};

const img = (url: string) => ({
  public_id: "seed/placeholder",
  secure_url: url,
});
const vid = () => ["https://www.youtube.com/watch?v=dQw4w9WgXcQ"];
const dim = () => ({ length: 15, width: 10, height: 5 });

import { abstractCategories, abstractProducts } from "./seed.data";

function generateSeedData(lang: "en" | "bn") {
  const categories = abstractCategories.map((c) => ({
    _tempId: c.id,
    name: c[lang],
    description:
      lang === "en"
        ? `Top quality ${c.en} products.`
        : `সেরা মানের ${c.bn} পণ্য।`,
    image: img(c.img),
    status: "ACTIVE",
  }));

  const productsFn = async (
    catMap: Record<string, Types.ObjectId>,
    tenantId: Types.ObjectId,
  ) => {
    // Variables for seeding quantities - change these to adjust seed amounts
    // const PRODUCTS_PER_CATEGORY = 1000;
    const PRODUCTS_PER_CATEGORY = 60;
    const MAX_TOTAL_PRODUCTS = 50000;
    const BATCH_SIZE = 5000;

    const prodsByCat: Record<string, (typeof abstractProducts)[0][]> = {};
    for (const p of abstractProducts) {
      if (!prodsByCat[p.cat]) prodsByCat[p.cat] = [];
      prodsByCat[p.cat]!.push(p);
    }

    let batch: any[] = [];
    let totalCount = 0;

    for (const category of abstractCategories) {
      const catId = category.id;
      let templates = prodsByCat[catId];

      // Fallback to all templates if this specific category has no templates defined
      if (!templates || templates.length === 0) {
        templates = abstractProducts;
      }

      for (let i = 0; i < PRODUCTS_PER_CATEGORY; i++) {
        if (totalCount >= MAX_TOTAL_PRODUCTS) break;

        const p = templates[i % templates.length];
        const p2 = templates[(i + 1) % templates.length];
        const p3 = templates[(i + 2) % templates.length];

        if (!p) continue;

        const data = (p as any)[lang];

        const randomModel = Math.floor(Math.random() * 9000) + 1000;
        const categoryBnName =
          abstractCategories.find((c) => c.id === p.cat)?.bn || "পণ্য";
        const newTitle =
          lang === "en"
            ? `${data.title} - M${randomModel}`
            : `${p.brand} ${categoryBnName} - মডেল M${randomModel}`;
        const priceVariance = Math.random() * 0.2 + 0.9;
        const originalPrice = Math.floor(p.price * priceVariance);
        const discountedPrice = Math.floor(originalPrice * 0.9);

        const shortDescEn = `${data.desc}. This premium product offers unparalleled performance and reliability. Designed to meet your everyday needs with excellence.`;
        const shortDescBn = `${data.desc}. এই প্রিমিয়াম পণ্যটি অতুলনীয় পারফরম্যান্স এবং নির্ভরযোগ্যতা প্রদান করে। এটি আপনার দৈনন্দিন চাহিদা মেটানোর জন্য চমৎকারভাবে ডিজাইন করা হয়েছে।`;

        const descEn = `<h3>${newTitle}</h3><p>${data.desc}</p><p>Experience the ultimate in quality with this premium product by <strong>${p.brand}</strong>. Designed with meticulous attention to detail and built to last, it stands out in both performance and aesthetics.</p><ul><li>Constructed from high-quality, durable materials</li><li>Optimized for maximum efficiency and longevity</li><li>Backed by our comprehensive satisfaction guarantee</li></ul><p>Upgrade your lifestyle today with the ${newTitle}.</p>`;
        const descBn = `<h3>${newTitle}</h3><p>${data.desc}</p><p><strong>${p.brand}</strong> এর এই প্রিমিয়াম পণ্যের মাধ্যমে সেরা মানের অভিজ্ঞতা উপভোগ করুন। অত্যন্ত নিখুঁতভাবে ডিজাইন করা এবং দীর্ঘস্থায়ী হওয়ার জন্য তৈরি করা এই পণ্যটি পারফরম্যান্স এবং সৌন্দর্যের দিক থেকে অনন্য।</p><ul><li>উন্নত মানের, টেকসই উপকরণ দিয়ে তৈরি</li><li>সর্বোচ্চ দক্ষতা এবং দীর্ঘস্থায়িত্বের জন্য তৈরি</li><li>আমাদের ১০০% সন্তুষ্টি গ্যারান্টি দ্বারা সমর্থিত</li></ul><p>আজই ${newTitle} এর মাধ্যমে আপনার জীবনযাত্রাকে আপগ্রেড করুন।</p>`;

        if (catMap[catId]) {
          batch.push({
            title: newTitle,
            shortDescription: lang === "en" ? shortDescEn : shortDescBn,
            description: lang === "en" ? descEn : descBn,
            images: [
              img(p.img),
              img(p2 ? p2.img : p.img),
              img(p3 ? p3.img : p.img),
            ],
            videos: vid(),
            originalPrice,
            discountedPrice,
            saveAmount: originalPrice - discountedPrice,
            badgeText:
              i % 5 === 0
                ? lang === "en"
                  ? "Best Seller"
                  : "বেস্ট সেলার"
                : lang === "en"
                  ? "New Arrival"
                  : "নতুন আগমন",
            brand: p.brand,
            stock: 50 + Math.floor(Math.random() * 100),
            salesCount: Math.floor(Math.random() * 500),
            isAuthentic: true,
            features:
              lang === "en"
                ? [
                    "Premium Quality Construction",
                    "100% Authentic Brand",
                    "1 Year Extended Warranty",
                    "Eco-friendly Packaging",
                  ]
                : [
                    "প্রিমিয়াম কোয়ালিটি নির্মাণ",
                    "১০০% আসল ব্র্যান্ড",
                    "১ বছরের বর্ধিত ওয়ারেন্টি",
                    "পরিবেশ বান্ধব প্যাকেজিং",
                  ],
            specifications: [
              {
                group: lang === "en" ? "General" : "সাধারণ",
                entries: [
                  {
                    name: lang === "en" ? "Brand" : "ব্র্যান্ড",
                    value: p.brand,
                  },
                  {
                    name: lang === "en" ? "Model" : "মডেল",
                    value: `M${randomModel}`,
                  },
                  {
                    name: lang === "en" ? "Warranty" : "ওয়ারেন্টি",
                    value: lang === "en" ? "1 Year" : "১ বছর",
                  },
                  {
                    name: lang === "en" ? "Condition" : "অবস্থা",
                    value: lang === "en" ? "Brand New" : "সম্পূর্ণ নতুন",
                  },
                  {
                    name: lang === "en" ? "Weight" : "ওজন",
                    value: `${(Math.random() * 2 + 0.1).toFixed(2)} kg`,
                  },
                  {
                    name: lang === "en" ? "Origin" : "উৎস",
                    value: lang === "en" ? "Imported" : "আমদানিকৃত",
                  },
                  {
                    name: lang === "en" ? "Material" : "উপাদান",
                    value: lang === "en" ? "Premium Grade" : "প্রিমিয়াম গ্রেড",
                  },
                ],
              },
            ],
            weight: 0.5,
            dimensions: dim(),
            condition: "New",
            status: "ACTIVE",
            sku: `SKU-${catId.toUpperCase()}-${totalCount}-${randomModel}`,
            unit: lang === "en" ? "piece" : "পিস",
            categoryId: catMap[catId],
            tenantId,
          });
        }

        totalCount++;

        // Batch insert to prevent OOM
        if (batch.length >= BATCH_SIZE) {
          await Product.insertMany(batch);
          batch = []; // Free memory
        }
      }
      if (totalCount >= MAX_TOTAL_PRODUCTS) break;
    }

    // Insert any remaining items in the last batch
    if (batch.length > 0) {
      await Product.insertMany(batch);
      batch = [];
    }

    return totalCount;
  };

  return { categories, productsFn };
}

const SEED_DATA = {
  en: generateSeedData("en"),
  bn: generateSeedData("bn"),
};

const seedDemoData = asyncHandler(async (req: Request, res: Response) => {
  const tenantId: Types.ObjectId = (req as any).user.tenantId;
  const lang = (req.query.lang as "en" | "bn") || "en";
  const type = (req.query.type as string) || "all";

  const dataset = SEED_DATA[lang] || SEED_DATA.en;

  const typeMap: Record<string, string[]> = {
    electronics: [
      "smartphones",
      "laptops",
      "audio",
      "cameras",
      "tvs",
      "gaming",
      "smartwatches",
      "accessories",
      "drones",
      "tablets",
      "networking",
      "components",
      "monitors",
      "printers",
      "smarthome",
    ],
    fashion: [
      "mens_wear",
      "womens_wear",
      "kids_wear",
      "shoes",
      "watches",
      "bags",
      "jewelry",
      "sunglasses",
      "beauty",
      "fragrances",
      "activewear",
      "swimwear",
      "winterwear",
      "intimates",
      "fashion_acc",
    ],
    lifestyle: [
      "furniture",
      "home_decor",
      "sports",
      "groceries",
      "books",
      "stationery",
      "kitchenware",
      "gardening",
      "pet_supplies",
      "automotive",
      "toys",
      "fitness",
      "health",
      "tools",
      "bedding",
    ],
  };

  const allowedCategories =
    type === "all" || !typeMap[type] ? null : typeMap[type];

  const existingCats = await Category.countDocuments({ tenantId });
  const existingProds = await Product.countDocuments({ tenantId });

  if (existingCats > 0 || existingProds > 0) {
    return ApiResponse.sendError(
      res,
      409,
      `Store already has data (${existingCats} categories, ${existingProds} products). Use the reset endpoint to clear data before re-seeding.`,
    );
  }

  const filteredCategories = dataset.categories.filter(
    (c) => !allowedCategories || allowedCategories.includes(c._tempId),
  );

  const categoriesToInsert = filteredCategories.map((cat) => ({
    name: cat.name,
    slug: cat._tempId,
    description: cat.description,
    image: cat.image,
    status: cat.status,
    tenantId,
  }));

  const categoryDocs = await Category.create(categoriesToInsert);

  const categoryMap: Record<string, Types.ObjectId> = {};
  for (let i = 0; i < categoryDocs.length; i++) {
    const tempId = filteredCategories[i]?._tempId;
    const doc = categoryDocs[i];
    if (tempId && doc) {
      categoryMap[tempId] = doc._id as Types.ObjectId;
    }
  }

  const productsCreated = await dataset.productsFn(categoryMap, tenantId);

  ApiResponse.sendSuccess(res, 201, "Demo data seeded successfully!", {
    categoriesCreated: categoryDocs.length,
    productsCreated,
    message:
      "Your store now has demo categories and products. Visit your storefront to see them live!",
  });
});

import { Tenant } from "../tenant/tenant.model";
import { User } from "../auth/auth.model";
import { Subscription } from "../subscription/subscription.model";
import { Theme } from "../theme/theme.model";
import { GlobalSetting } from "../system/globalSetting.model";
import config from "../../config";
import { CacheInvalidation } from "../../services/cache/cache.invalidation";
import {
  SHOWCASE_DEMO_STORES,
  ShowcaseDemoStoreConfig,
} from "./bangladeshDemoStores.data";

const DEMO_STORE_CONFIGS: Record<string, any> = {
  "design-01": {
    defaultSubdomain: "store1",
    name: "Electro MegaStore",
    themeId: "design-01",
    primaryColor: "#5022C3",
    logo: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=250&h=250&fit=crop&q=80",
    description:
      "Electro is Bangladesh's premier destination for certified original electronics, flagship smartphones, authentic audio gears, and smart home appliances with official nationwide warranty.",
    banner: {
      title: "Next-Gen Electronics & Mega Deals",
      subtitle: "Official Electro Flagship Store",
      description:
        "Discover top smartphones, computing powerhouses, and high-fidelity audio equipment with official brand warranties.",
      buttonText: "Browse Mega Deals",
      buttonLink: "/categories",
      showAnnouncement: true,
      announcementText:
        "Flash Sale Live: Get up to 40% OFF on all computing and audio gear + Free Island-wide Delivery!",
      isSliding: true,
      announcementBgColor: "#0f172a",
      announcementTextColor: "#ffffff",
      images: [
        {
          public_id: "seed/banner-1",
          secure_url:
            "https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=1600&q=80",
        },
        {
          public_id: "seed/banner-2",
          secure_url:
            "https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?w=1600&q=80",
        },
        {
          public_id: "seed/banner-3",
          secure_url:
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1600&q=80",
        },
      ],
    },
    footer: {
      socialLinks: {
        facebook: "https://facebook.com/masheco",
        youtube: "https://youtube.com/@masheco",
        tiktok: "https://tiktok.com/@masheco",
      },
      contactInfo: {
        email: "store1@masheco.com",
        phone: "+880 1800-000001",
        address: "Level 4, Mash Tech Tower, Banani, Dhaka",
      },
      policies: {
        aboutUs:
          "ElectroClassic is your premier destination for certified original electronics, smartphones, and consumer tech in Bangladesh.",
        privacyPolicy:
          "Your privacy is our priority. All transactions and customer data are encrypted and strictly confidential.",
        termsAndConditions:
          "Standard 7-day replacement guarantee applies on all manufacturing defects with warranty card.",
        returnPolicy:
          "Hassle-free 7-day return policy for unused, sealed electronic devices.",
      },
      copyrightText:
        "© 2026 ElectroClassic Demo Store. All rights reserved. Powered by MASH ECO.",
    },
  },
  "design-02": {
    defaultSubdomain: "store2",
    name: "MinimalTech Studio",
    themeId: "design-02",
    primaryColor: "#3b82f6",
    logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=250&h=250&fit=crop&q=80",
    description:
      "Curated collection of everyday productivity devices, wireless smart accessories, and sleek workspace tech with minimalist design aesthetics.",
    banner: {
      title: "Clean Simplicity, Peak Performance",
      subtitle: "Minimalist Everyday Gadgets & Gear",
      description:
        "Curated collection of everyday productivity devices, wireless smart accessories, and sleek workspace tech.",
      buttonText: "Explore Collection",
      buttonLink: "/categories",
      showAnnouncement: true,
      announcementText:
        "Free express shipping across Bangladesh on orders over ৳1,500.",
      isSliding: true,
      announcementBgColor: "#0f172a",
      announcementTextColor: "#ffffff",
      images: [
        {
          public_id: "seed/banner-4",
          secure_url:
            "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=1600&q=80",
        },
        {
          public_id: "seed/banner-5",
          secure_url:
            "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=80",
        },
        {
          public_id: "seed/banner-6",
          secure_url:
            "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=1600&q=80",
        },
      ],
    },
    footer: {
      socialLinks: {
        facebook: "https://facebook.com/masheco",
        youtube: "https://youtube.com/@masheco",
        tiktok: "https://tiktok.com/@masheco",
      },
      contactInfo: {
        email: "store2@masheco.com",
        phone: "+880 1800-000002",
        address: "Gulshan 2, Dhaka, Bangladesh",
      },
      policies: {
        aboutUs:
          "MinimalTech provides sleek, focused designed for the modern lifestyle and work aesthetic.",
        privacyPolicy:
          "We strictly protect customer information under global data protection standards.",
        termsAndConditions:
          "All products come with genuine manufacturer warranty coverage.",
        returnPolicy: "Easy return within 7 days in original packaging.",
      },
      copyrightText:
        "© 2026 MinimalTech Demo Store. All rights reserved. Powered by MASH ECO.",
    },
  },
  "design-03": {
    defaultSubdomain: "store3",
    name: "CyberGadgets Studio",
    themeId: "design-03",
    primaryColor: "#06b6d4",
    logo: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=250&h=250&fit=crop&q=80",
    description:
      "Next-generation cyber gadgets, futuristic gaming rigs, mechanical peripherals, and high-frequency audio components engineered for enthusiasts.",
    banner: {
      title: "Extreme Gaming & Cyber Rigs",
      subtitle: "High-Octane Tech Arsenal",
      description:
        "Unleash top-tier graphics cards, custom mechanical peripherals, studio microphones, and liquid-cooled hardware.",
      buttonText: "Gear Up Now",
      buttonLink: "/categories",
      showAnnouncement: true,
      announcementText:
        "Cyber Week: 0% EMI available on all custom gaming rigs and RTX graphics series!",
      isSliding: true,
      announcementBgColor: "#050505",
      announcementTextColor: "#06b6d4",
      images: [
        {
          public_id: "seed/banner-7",
          secure_url:
            "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1600&q=80",
        },
        {
          public_id: "seed/banner-8",
          secure_url:
            "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=1600&q=80",
        },
        {
          public_id: "seed/banner-9",
          secure_url:
            "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1600&q=80",
        },
      ],
    },
    footer: {
      socialLinks: {
        facebook: "https://facebook.com/masheco",
        youtube: "https://youtube.com/@masheco",
        tiktok: "https://tiktok.com/@masheco",
      },
      contactInfo: {
        email: "store3@masheco.com",
        phone: "+880 1800-000003",
        address: "Dhanmondi 27, Dhaka, Bangladesh",
      },
      policies: {
        aboutUs:
          "CyberGadgets is the definitive gear hub for pro esports athletes and high-demand creators.",
        privacyPolicy:
          "Your credentials and transaction integrity are shielded by military-grade encryption.",
        termsAndConditions:
          "Official component warranty with direct manufacturer RMA support.",
        returnPolicy:
          "14-day replacement guarantee on verified technical issues.",
      },
      copyrightText:
        "© 2026 CyberGadgets Demo Studio. All rights reserved. Powered by MASH ECO.",
    },
  },
  "design-04": {
    defaultSubdomain: "store4",
    name: "ApexElectronics Pro",
    themeId: "design-04",
    primaryColor: "#111827",
    logo: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=250&h=250&fit=crop&q=80",
    description:
      "Precision workstation hardware, creator grade 4K displays, professional studio audio, and heavy-duty storage arrays for enterprise workflows.",
    banner: {
      title: "Engineered for Pro Creators",
      subtitle: "Precision Grid & Spec Storefront",
      description:
        "Explore high-performance 4K displays, mobile workstations, mirrorless cameras, and heavy-duty storage arrays.",
      buttonText: "View Pro Hardware",
      buttonLink: "/categories",
      showAnnouncement: true,
      announcementText:
        "Same-day express dispatch for all orders placed before 2 PM inside Dhaka.",
      isSliding: true,
      announcementBgColor: "#111827",
      announcementTextColor: "#ffffff",
      images: [
        {
          public_id: "seed/banner-10",
          secure_url:
            "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1600&q=80",
        },
        {
          public_id: "seed/banner-11",
          secure_url:
            "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1600&q=80",
        },
        {
          public_id: "seed/banner-12",
          secure_url:
            "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=1600&q=80",
        },
      ],
    },
    footer: {
      socialLinks: {
        facebook: "https://facebook.com/masheco",
        youtube: "https://youtube.com/@masheco",
        tiktok: "https://tiktok.com/@masheco",
      },
      contactInfo: {
        email: "store4@masheco.com",
        phone: "+880 1800-000004",
        address: "Sector 4, Uttara, Dhaka, Bangladesh",
      },
      policies: {
        aboutUs:
          "ApexElectronics equips professionals with top-grade technology and precision workstation equipment.",
        privacyPolicy:
          "Enterprise data compliance and privacy protection guaranteed.",
        termsAndConditions:
          "All items include authentic manufacturer serial tracking and warranty.",
        returnPolicy: "7-day inspection and return policy.",
      },
      copyrightText:
        "© 2026 ApexElectronics Pro Store. All rights reserved. Powered by MASH ECO.",
    },
  },
  "design-05": {
    defaultSubdomain: "store5",
    name: "LuxeTech Boutique",
    themeId: "design-05",
    primaryColor: "#000000",
    logo: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=250&h=250&fit=crop&q=80",
    description:
      "Bespoke luxury electronics, handcrafted audiophile systems, titanium wearable devices, and exclusive flagship smart accessories with concierge delivery.",
    banner: {
      title: "The Art of Luxury Technology",
      subtitle: "Boutique Flagship Electronics",
      description:
        "Handcrafted audio transducers, bespoke flagship smartphones, titanium wearables, and luxury smart accessories.",
      buttonText: "Discover The Collection",
      buttonLink: "/categories",
      showAnnouncement: true,
      announcementText:
        "White-glove concierge delivery with 2-year international warranty on all boutique items.",
      isSliding: true,
      announcementBgColor: "#000000",
      announcementTextColor: "#f59e0b",
      images: [
        {
          public_id: "seed/banner-13",
          secure_url:
            "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=1600&q=80",
        },
        {
          public_id: "seed/banner-14",
          secure_url:
            "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1600&q=80",
        },
        {
          public_id: "seed/banner-15",
          secure_url:
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1600&q=80",
        },
      ],
    },
    footer: {
      socialLinks: {
        facebook: "https://facebook.com/masheco",
        youtube: "https://youtube.com/@masheco",
        tiktok: "https://tiktok.com/@masheco",
      },
      contactInfo: {
        email: "store5@masheco.com",
        phone: "+880 1800-000005",
        address: "Baridhara Diplomatic Zone, Dhaka, Bangladesh",
      },
      policies: {
        aboutUs:
          "LuxeTech brings world-class luxury electronics and bespoke smart devices to discerning connoisseurs.",
        privacyPolicy: "Strict VIP customer data confidentiality and security.",
        termsAndConditions:
          "Includes 2-year international premium concierge warranty.",
        returnPolicy: "10-day VIP white-glove return policy.",
      },
      copyrightText:
        "© 2026 LuxeTech Boutique Store. All rights reserved. Powered by MASH ECO.",
    },
  },
  "design-06": {
    defaultSubdomain: "store6",
    name: "Poshak Hart Boutique",
    themeId: "design-06",
    primaryColor: "#000000",
    logo: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=250&h=250&fit=crop&q=80",
    description:
      "Exclusive modest couture, embroidered borkas, imported hijabs, and abaya collections designed with modern elegance.",
    banner: {
      title: "Embroidered borka collection",
      subtitle: "Modest Elegance & Luxury Craftsmanship",
      description:
        "Handcrafted with breathable premium georgette and fine silk threads. Delivered within 20 minutes across express zones.",
      buttonText: "Buy Now",
      buttonLink: "/products",
      showAnnouncement: true,
      announcementText:
        "Get 30% OFF your first order 30% OFF  ✦  Order now and get it delivered within 20 minutes",
      isSliding: true,
      announcementBgColor: "#0b0f17",
      announcementTextColor: "#ffffff",
      images: [
        {
          public_id: "seed/banner-16",
          secure_url:
            "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=1600&q=80",
        },
        {
          public_id: "seed/banner-17",
          secure_url:
            "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=1600&q=80",
        },
        {
          public_id: "seed/banner-18",
          secure_url:
            "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=1600&q=80",
        },
      ],
    },
    footer: {
      socialLinks: {
        facebook: "https://facebook.com/poshakhart",
        youtube: "https://youtube.com/@poshakhart",
        tiktok: "https://tiktok.com/@poshakhart",
      },
      contactInfo: {
        email: "store6@masheco.com",
        phone: "+880 1800-000006",
        address: "Gulshan-2, Dhaka, Bangladesh",
      },
      policies: {
        aboutUs:
          "Poshak Hart brings timeless modest fashion and handcrafted designer borkas to modern women.",
        privacyPolicy: "We safeguard all customer orders and transaction records with high-grade encryption.",
        termsAndConditions:
          "Includes 7-day doorstep size replacement and exchange policy across Bangladesh.",
        returnPolicy: "Easy 7-day exchange or refund if items are unworn and in original tags.",
      },
      copyrightText:
        "© 2026 Poshak Hart Boutique. All rights reserved. Powered by MASH ECO.",
    },
  },
};

const resolvePreviewUrl = (subdomain: string) => {
  const isDev = config.app.env !== "production";
  if (isDev) {
    return `http://${subdomain}.localhost:3000`;
  }
  const baseDomain = config.app.baseDomain || "masheco.com";
  return `https://${subdomain}.${baseDomain}`;
};

/**
 * Helper to seed a single demo store with 15 categories, 30 products per category (450 products total),
 * rich banners, full policies, and dynamic preview links.
 */
async function seedSingleDemoStore(themeId: string, customSubdomain?: string) {
  const storeConfig =
    DEMO_STORE_CONFIGS[themeId] || DEMO_STORE_CONFIGS["design-01"];
  const subdomain = (customSubdomain || storeConfig.defaultSubdomain)
    .toLowerCase()
    .trim();

  // 1. Upsert Tenant with complete logo, description, and contact info (Subdomain only, strictly no custom domain)
  let tenant = await Tenant.findOne({ slug: subdomain });
  if (!tenant) {
    tenant = new Tenant({
      name: storeConfig.name,
      slug: subdomain,
      domain: undefined,
      customDomain: undefined,
      logo: storeConfig.logo,
      description: storeConfig.description,
      contactEmail: storeConfig.footer?.contactInfo?.email,
      contactPhone: storeConfig.footer?.contactInfo?.phone,
      contactAddress: storeConfig.footer?.contactInfo?.address,
      status: "active",
      isOnline: true,
      isPlatformDemo: true,
    });
    await tenant.save();
  } else {
    tenant.name = storeConfig.name;
    tenant.status = "active";
    tenant.isOnline = true;
    tenant.isPlatformDemo = true;
    tenant.domain = undefined;
    tenant.customDomain = undefined;
    tenant.domainStatus = undefined;
    tenant.logo = storeConfig.logo;
    tenant.description = storeConfig.description;
    tenant.contactEmail = storeConfig.footer?.contactInfo?.email;
    tenant.contactPhone = storeConfig.footer?.contactInfo?.phone;
    tenant.contactAddress = storeConfig.footer?.contactInfo?.address;
    await tenant.save();
  }

  // 2. Ensure Tenant Admin User exists with standard demo credentials
  const adminEmail = `${subdomain}@masheco.demo`;
  const demoPassword = "Demo@1234!5235623";
  let adminUser = await User.findOne({ email: adminEmail });
  if (!adminUser) {
    adminUser = new User({
      name: `${storeConfig.name} Manager`,
      email: adminEmail,
      password: demoPassword,
      role: "tenant_admin",
      tenantId: tenant._id,
    });
    await adminUser.save();
  } else {
    adminUser.password = demoPassword;
    await adminUser.save();
  }
  if (!tenant.ownerId) {
    tenant.ownerId = adminUser._id as Types.ObjectId;
    await tenant.save();
  }

  // 3. Ensure Active 365-Day Subscription
  const oneYearLater = new Date();
  oneYearLater.setDate(oneYearLater.getDate() + 365);
  await Subscription.findOneAndUpdate(
    { tenantId: tenant._id },
    {
      tenantId: tenant._id,
      startDate: new Date(),
      endDate: oneYearLater,
      status: "active",
      isTrial: true,
    },
    { upsert: true, returnDocument: "after" },
  );

  // 4. Upsert Theme with complete configuration
  await Theme.findOneAndUpdate(
    { tenantId: tenant._id },
    {
      tenantId: tenant._id,
      themeId: storeConfig.themeId,
      primaryColor: storeConfig.primaryColor,
      fontFamily: "Inter",
      language: "en",
      currencySymbol: "৳",
      banner: storeConfig.banner,
      footer: storeConfig.footer,
      buttonColors: {
        addToCart: storeConfig.primaryColor,
        buyNow: storeConfig.primaryColor,
      },
      shippingZones: [
        {
          name: "Inside Dhaka City",
          cost: 60,
          division: "Dhaka",
          districts: ["Dhaka"],
        },
        {
          name: "Outside Dhaka (All BD)",
          cost: 120,
          division: "All",
          districts: [],
        },
      ],
      defaultShippingCost: 120,
    },
    { upsert: true, returnDocument: "after" },
  );

  // 5. Clean existing categories & products for this tenant
  await Product.deleteMany({ tenantId: tenant._id });
  await Category.deleteMany({ tenantId: tenant._id });

  // 6. Seed exactly 15 categories
  // slug is NOT set here — the pre('save') middleware on Category
  // auto-generates it from the name. Use Category.create() (not insertMany)
  // so that middleware runs for every document.
  const targetCategories = abstractCategories.slice(0, 15);
  const categoriesToInsert = targetCategories.map((c) => ({
    name: c.en,
    description: `High performance authentic ${c.en} products with official warranties.`,
    image: img(c.img),
    status: "ACTIVE",
    tenantId: tenant._id,
  }));

  // Category.create([...]) runs pre('save') middleware on each doc — slug is auto-generated
  const createdCategories = await Category.create(categoriesToInsert);

  // Map category id to newly created category ObjectId
  const catIdToDocMap: Record<string, Types.ObjectId> = {};
  for (let i = 0; i < createdCategories.length; i++) {
    const rawCat = targetCategories[i];
    const doc = createdCategories[i];
    if (rawCat && doc) {
      catIdToDocMap[rawCat.id] = doc._id as Types.ObjectId;
    }
  }

  // 7. Seed exactly 30 products per category (Total: 15 * 30 = 450 products)
  const prodsByCat: Record<string, (typeof abstractProducts)[0][]> = {};
  for (const p of abstractProducts) {
    if (!prodsByCat[p.cat]) prodsByCat[p.cat] = [];
    prodsByCat[p.cat]!.push(p);
  }

  const allProductsToInsert: any[] = [];
  const modelSuffixes = [
    "Pro Edition",
    "Ultra Max",
    "Plus Series",
    "Flagship",
    "Studio Edition",
    "Special Edition",
    "Prime",
    "Gen 2",
    "Wireless v2",
    "Elite",
  ];

  for (const cat of targetCategories) {
    const catObjectId = catIdToDocMap[cat.id];
    let templates = prodsByCat[cat.id] || [];
    if (templates.length === 0) {
      templates = abstractProducts.slice(0, 5);
    }

    for (let j = 0; j < 30; j++) {
      const template = templates[j % templates.length]!;
      const modelNum = 1000 + j * 7 + Math.floor(Math.random() * 10);
      const suffix = modelSuffixes[j % modelSuffixes.length];
      const title = `${template.brand} ${template.en.title} (${suffix} - M${modelNum})`;

      const priceMultiplier = 0.9 + (j % 5) * 0.08;
      const origPrice = Math.floor(template.price * priceMultiplier);
      const discPrice = Math.floor(origPrice * 0.92);
      const saveAmt = origPrice - discPrice;

      const sku = `${subdomain.toUpperCase()}-${cat.id.slice(0, 3).toUpperCase()}-${modelNum}`;
      const slug = `${cat.id}-${subdomain}-${j + 1}-${Math.random().toString(36).substring(2, 7)}`;

      const productImg = template.img || cat.img;

      allProductsToInsert.push({
        title,
        slug,
        sku,
        shortDescription: `${template.en.desc}. Built with premium electronic components for supreme reliability.`,
        description: `<h3>${title}</h3><p>${template.en.desc}</p><p>Crafted by <strong>${template.brand}</strong> with industry-leading precision and authentic quality.</p><ul><li>Official 1-Year Comprehensive Warranty</li><li>100% Genuine Sealed Unit</li><li>Optimized energy efficiency and high durability</li><li>Includes full original in-box accessories</li></ul>`,
        images: [img(productImg), img(cat.img)],
        specifications: [
          {
            group: "General",
            entries: [
              { name: "Brand", value: template.brand },
              { name: "Model", value: `M${modelNum} (${suffix})` },
              { name: "Warranty", value: "1 Year Official Brand Warranty" },
              { name: "Condition", value: "Brand New (Factory Sealed)" },
            ],
          },
          {
            group: "Technical Specs",
            entries: [
              { name: "Category", value: cat.en },
              {
                name: "Connectivity",
                value: "USB Type-C / Fast Wireless / Bluetooth 5.3",
              },
              {
                name: "Power Rating",
                value: "High Efficiency Fast-Charging Supported",
              },
              {
                name: "Package Contents",
                value: "Device, Power Cable, Documentation & Warranty Card",
              },
            ],
          },
        ],
        originalPrice: origPrice,
        discountedPrice: discPrice,
        saveAmount: saveAmt,
        badgeText:
          j % 3 === 0 ? "Best Seller" : j % 4 === 0 ? "Official" : "Top Rated",
        features: [
          "High Performance Hardware",
          "Official Brand Authenticity Guaranteed",
          "Fast Charging Compatible",
          "7-Day Easy Replacement Policy",
        ],
        videos: vid(),
        isAuthentic: true,
        brand: template.brand,
        weight: 0.5 + (j % 5) * 0.2,
        dimensions: dim(),
        condition: "New",
        status: "ACTIVE",
        unit: "piece",
        categoryId: catObjectId,
        tenantId: tenant._id,
        stock: 45 + (j % 25),
        salesCount: Math.floor(Math.random() * 80) + 10,
      });
    }
  }

  await Product.insertMany(allProductsToInsert, { ordered: false });

  // 8. Update GlobalSetting theme preview link
  const previewUrl = resolvePreviewUrl(subdomain);
  let globalSetting = await GlobalSetting.findOne();
  if (!globalSetting) {
    globalSetting = new GlobalSetting();
  }
  if (!globalSetting.themePreviews) {
    globalSetting.themePreviews = {};
  }
  globalSetting.themePreviews[themeId] = previewUrl;
  await globalSetting.save();

  return {
    themeId,
    subdomain,
    storeName: storeConfig.name,
    tenantId: tenant._id,
    categoriesCount: createdCategories.length,
    productsCount: allProductsToInsert.length,
    previewUrl,
  };
}

const DEMO_MANAGER_PASSWORD = "Demo@1234!5235623";

const getShowcaseConfig = (keyOrThemeId?: string): ShowcaseDemoStoreConfig | undefined => {
  if (!keyOrThemeId) return undefined;
  return SHOWCASE_DEMO_STORES.find(
    (s) => s.presetKey === keyOrThemeId || s.defaultSubdomain === keyOrThemeId
  );
};

/**
 * Seeds a Bangladesh-relevant client showcase demo store with:
 * - Exactly 10 categories
 * - Exactly 100 products (10 per category)
 */
async function seedShowcaseDemoStore(
  presetKey: string,
  options?: {
    customSubdomain?: string;
    overrideThemeId?: string;
    onProgress?: (percent: number, stage: string) => void;
  }
) {
  const storeConfig = getShowcaseConfig(presetKey);
  if (!storeConfig) {
    throw new Error(`Unknown showcase demo store preset: ${presetKey}`);
  }
  const report = (pct: number, stage: string) => options?.onProgress?.(pct, stage);
  report(10, `Preparing ${storeConfig.name}...`);

  const subdomain = (options?.customSubdomain || storeConfig.defaultSubdomain)
    .toLowerCase()
    .trim();
  const activeThemeId = options?.overrideThemeId || storeConfig.defaultThemeId;

  // 1. Upsert Tenant
  let tenant = await Tenant.findOne({ slug: subdomain });
  if (!tenant) {
    tenant = new Tenant({
      name: storeConfig.name,
      slug: subdomain,
      domain: undefined,
      customDomain: undefined,
      logo: storeConfig.logo,
      description: storeConfig.description,
      contactEmail: storeConfig.footer.contactInfo.email,
      contactPhone: storeConfig.footer.contactInfo.phone,
      contactAddress: storeConfig.footer.contactInfo.address,
      status: "active",
      isOnline: true,
      isOnlineByAdmin: true,
      isPlatformDemo: true,
    });
    await tenant.save();
  } else {
    tenant.name = storeConfig.name;
    tenant.status = "active";
    tenant.isOnline = true;
    tenant.isOnlineByAdmin = true;
    tenant.isPlatformDemo = true;
    tenant.domain = undefined;
    tenant.customDomain = undefined;
    tenant.domainStatus = undefined;
    tenant.logo = storeConfig.logo;
    tenant.description = storeConfig.description;
    tenant.contactEmail = storeConfig.footer.contactInfo.email;
    tenant.contactPhone = storeConfig.footer.contactInfo.phone;
    tenant.contactAddress = storeConfig.footer.contactInfo.address;
    await tenant.save();
  }

  // 2. Ensure Demo Merchant Manager User exists
  const adminEmail = `${subdomain}@masheco.demo`;
  let adminUser = await User.findOne({ email: adminEmail });
  if (!adminUser) {
    adminUser = new User({
      name: `${storeConfig.name} Manager`,
      email: adminEmail,
      password: DEMO_MANAGER_PASSWORD,
      role: "tenant_admin",
      tenantId: tenant._id,
    });
    await adminUser.save();
  } else {
    adminUser.password = DEMO_MANAGER_PASSWORD;
    adminUser.tenantId = tenant._id as Types.ObjectId;
    await adminUser.save();
  }
  if (!tenant.ownerId) {
    tenant.ownerId = adminUser._id as Types.ObjectId;
    await tenant.save();
  }

  // 3. Ensure Active 365-Day Subscription
  const oneYearLater = new Date();
  oneYearLater.setDate(oneYearLater.getDate() + 365);
  await Subscription.findOneAndUpdate(
    { tenantId: tenant._id },
    {
      tenantId: tenant._id,
      startDate: new Date(),
      endDate: oneYearLater,
      status: "active",
      isTrial: true,
    },
    { upsert: true, returnDocument: "after" }
  );

  // 4. Upsert Theme
  await Theme.findOneAndUpdate(
    { tenantId: tenant._id },
    {
      tenantId: tenant._id,
      themeId: activeThemeId,
      primaryColor: storeConfig.primaryColor,
      fontFamily: "Inter",
      language: "en",
      currencySymbol: "৳",
      banner: storeConfig.banner,
      footer: storeConfig.footer,
      buttonColors: {
        addToCart: storeConfig.primaryColor,
        buyNow: storeConfig.primaryColor,
      },
      shippingZones: [
        {
          name: "Inside Dhaka City",
          cost: 60,
          division: "Dhaka",
          districts: ["Dhaka"],
        },
        {
          name: "Outside Dhaka (All BD)",
          cost: 120,
          division: "All",
          districts: [],
        },
      ],
      defaultShippingCost: 120,
    },
    { upsert: true, returnDocument: "after" }
  );

  // 5. Clean existing categories & products for this demo tenant
  await Product.deleteMany({ tenantId: tenant._id });
  await Category.deleteMany({ tenantId: tenant._id });

  // 6. Seed exactly 10 categories
  report(35, "Creating 10 categories...");
  const targetCategories = storeConfig.categories.slice(0, 10);
  const categoriesToInsert = targetCategories.map((c) => ({
    name: c.en,
    description: `${c.en} (${c.bn}) — Authentic products from ${storeConfig.name}.`,
    image: img(c.img),
    status: "ACTIVE",
    tenantId: tenant._id,
  }));

  const createdCategories = await Category.insertMany(categoriesToInsert, { ordered: false });
  report(55, "Preparing 100 products...");
  const catIdToDocMap: Record<string, { _id: Types.ObjectId; name: string; img: string }> = {};
  for (let i = 0; i < createdCategories.length; i++) {
    const rawCat = targetCategories[i];
    const doc = createdCategories[i];
    if (rawCat && doc) {
      catIdToDocMap[rawCat.id] = {
        _id: doc._id as Types.ObjectId,
        name: rawCat.en,
        img: rawCat.img,
      };
    }
  }

  // 7. Seed exactly 100 products (10 per category) interleaved across categories & shuffled
  // so Latest Arrivals, Shop, and Bestsellers never show 10 same-category products in a row.
  const productsByCat: Record<string, typeof storeConfig.products> = {};
  for (const prod of storeConfig.products) {
    if (!productsByCat[prod.cat]) productsByCat[prod.cat] = [];
    productsByCat[prod.cat]!.push(prod);
  }

  const perCategoryBuckets: any[][] = [];
  for (const cat of targetCategories) {
    const catInfo = catIdToDocMap[cat.id];
    if (!catInfo) continue;

    const catTemplates = productsByCat[cat.id] || [];
    const catItems: any[] = [];
    for (let j = 0; j < 10; j++) {
      const template = catTemplates[j % catTemplates.length]!;
      const discPrice = Math.max(50, Math.round(template.price));
      const origPrice = Math.round((discPrice * 1.12) / 10) * 10;
      const saveAmt = Math.max(0, origPrice - discPrice);
      const sku = `${subdomain.toUpperCase().slice(0, 5)}-${cat.id.slice(0, 3).toUpperCase()}-${101 + j}`;
      const slug = `${cat.id}-${subdomain}-${j + 1}-${Math.random().toString(36).substring(2, 7)}`;

      catItems.push({
        title: template.title,
        slug,
        sku,
        shortDescription: template.desc,
        description: `<h3>${template.title}</h3><p>${template.desc}</p><p>Curated by <strong>${storeConfig.name}</strong> for customers across Bangladesh.</p><ul><li>100% Authentic & Quality Checked</li><li>Nationwide Cash on Delivery (Inside & Outside Dhaka)</li><li>7-Day Easy Replacement & Return Policy</li></ul>`,
        images: [img(template.img || catInfo.img), img(catInfo.img)],
        specifications: [
          {
            group: "Product Details",
            entries: [
              { name: "Brand", value: template.brand },
              { name: "Category", value: catInfo.name },
              { name: "Unit", value: template.unit },
              { name: "Delivery", value: "Inside Dhaka 24-48h, Outside Dhaka 2-4 Days" },
            ],
          },
        ],
        originalPrice: origPrice,
        discountedPrice: discPrice,
        saveAmount: saveAmt,
        badgeText: j % 3 === 0 ? "Best Seller" : j % 4 === 0 ? "Popular" : "Top Pick",
        features: [
          "100% Authentic Bangladeshi Quality",
          "Cash on Delivery Available",
          "Fast Nationwide Shipping",
          "7-Day Easy Return Policy",
        ],
        videos: [],
        isAuthentic: true,
        brand: template.brand,
        weight: template.weight || 0.5,
        dimensions: dim(),
        condition: "New",
        status: "ACTIVE",
        unit: template.unit || "piece",
        categoryId: catInfo._id,
        tenantId: tenant._id,
        stock: 35 + ((j * 7) % 60),
        salesCount: 10 + Math.floor(Math.random() * 120),
      });
    }
    // Shuffle within each category bucket
    for (let k = catItems.length - 1; k > 0; k--) {
      const r = Math.floor(Math.random() * (k + 1));
      [catItems[k], catItems[r]] = [catItems[r], catItems[k]];
    }
    perCategoryBuckets.push(catItems);
  }

  // Round-robin across shuffled category buckets (each group of 10 has 1 from every category!)
  const allProductsToInsert: any[] = [];
  const baseTime = Date.now() - 100 * 60 * 1000;
  for (let round = 0; round < 10; round++) {
    const roundBatch: any[] = [];
    for (const bucket of perCategoryBuckets) {
      if (bucket[round]) roundBatch.push(bucket[round]);
    }
    // Shuffle category order inside each round so adjacent items are random categories
    for (let k = roundBatch.length - 1; k > 0; k--) {
      const r = Math.floor(Math.random() * (k + 1));
      [roundBatch[k], roundBatch[r]] = [roundBatch[r], roundBatch[k]];
    }
    for (const item of roundBatch) {
      const idx = allProductsToInsert.length;
      const ts = new Date(baseTime + idx * 60 * 1000);
      item.createdAt = ts;
      item.updatedAt = ts;
      allProductsToInsert.push(item);
    }
  }

  report(80, "Saving 100 products to database...");
  await Product.insertMany(allProductsToInsert, { ordered: false });

  report(95, "Refreshing storefront cache...");
  const tidStr = String(tenant._id);
  void CacheInvalidation.invalidateStoreSettings(tidStr, [subdomain]);
  void CacheInvalidation.invalidateStoreHomepage(tidStr);
  void CacheInvalidation.invalidateAdminTenants();
  report(100, `${storeConfig.name} ready!`);

  return {
    presetKey: storeConfig.presetKey,
    themeId: activeThemeId,
    subdomain,
    storeName: storeConfig.name,
    nicheLabel: storeConfig.nicheLabel,
    tenantId: tenant._id,
    isOnline: tenant.isOnline !== false,
    categoriesCount: createdCategories.length,
    productsCount: allProductsToInsert.length,
    previewUrl: resolvePreviewUrl(subdomain),
    demoEmail: adminEmail,
  };
}

const getDemoStoresStatus = asyncHandler(async (req: Request, res: Response) => {
  const themeIds = ["design-01", "design-02", "design-03", "design-04", "design-05", "design-06"];
  const themeSubdomains = themeIds.map(
    (tid) => DEMO_STORE_CONFIGS[tid]?.defaultSubdomain || tid
  );
  const showcaseSubdomains = SHOWCASE_DEMO_STORES.map((s) => s.defaultSubdomain);
  const allSlugs = Array.from(new Set([...themeSubdomains, ...showcaseSubdomains]));

  const tenants = await Tenant.find({ slug: { $in: allSlugs } })
    .select("_id name slug isOnline status")
    .lean();

  const tenantIds = tenants.map((t) => t._id);
  const [catCounts, prodCounts, themesDocs, globalSetting] = await Promise.all([
    tenantIds.length > 0
      ? Category.aggregate([
          { $match: { tenantId: { $in: tenantIds } } },
          { $group: { _id: "$tenantId", count: { $sum: 1 } } },
        ])
      : Promise.resolve([]),
    tenantIds.length > 0
      ? Product.aggregate([
          { $match: { tenantId: { $in: tenantIds } } },
          { $group: { _id: "$tenantId", count: { $sum: 1 } } },
        ])
      : Promise.resolve([]),
    tenantIds.length > 0
      ? Theme.find({ tenantId: { $in: tenantIds } }).select("tenantId themeId").lean()
      : Promise.resolve([]),
    GlobalSetting.findOne().select("themePreviews").lean(),
  ]);

  const tenantBySlug = new Map<string, any>();
  for (const t of tenants) tenantBySlug.set(t.slug, t);

  const catMap = new Map<string, number>();
  for (const c of catCounts) catMap.set(String(c._id), c.count);

  const prodMap = new Map<string, number>();
  for (const p of prodCounts) prodMap.set(String(p._id), p.count);

  const themeMap = new Map<string, string>();
  for (const th of themesDocs) themeMap.set(String(th.tenantId), th.themeId);

  const themePreviewStores = themeIds.map((tid) => {
    const cfg = DEMO_STORE_CONFIGS[tid];
    const subdomain = cfg.defaultSubdomain;
    const t = tenantBySlug.get(subdomain);
    const tIdStr = t ? String(t._id) : "";
    const categoriesCount = tIdStr ? catMap.get(tIdStr) || 0 : 0;
    const productsCount = tIdStr ? prodMap.get(tIdStr) || 0 : 0;
    const savedPreview = (globalSetting?.themePreviews as any)?.[tid] || "";
    const previewUrl = savedPreview || (t ? resolvePreviewUrl(subdomain) : "");

    return {
      kind: "theme",
      themeId: tid,
      subdomain,
      name: t?.name || cfg.name,
      tenantId: t?._id || null,
      isSeeded: Boolean(t),
      isOnline: t ? t.isOnline !== false : false,
      categoriesCount,
      productsCount,
      previewUrl,
      demoEmail: `${subdomain}@masheco.demo`,
    };
  });

  const showcaseStores = SHOWCASE_DEMO_STORES.map((cfg) => {
    const subdomain = cfg.defaultSubdomain;
    const t = tenantBySlug.get(subdomain);
    const tIdStr = t ? String(t._id) : "";
    const categoriesCount = tIdStr ? catMap.get(tIdStr) || 0 : 0;
    const productsCount = tIdStr ? prodMap.get(tIdStr) || 0 : 0;
    const activeTheme = tIdStr ? themeMap.get(tIdStr) || cfg.defaultThemeId : cfg.defaultThemeId;

    return {
      kind: "showcase",
      presetKey: cfg.presetKey,
      themeId: activeTheme,
      defaultThemeId: cfg.defaultThemeId,
      subdomain,
      name: t?.name || cfg.name,
      nicheLabel: cfg.nicheLabel,
      primaryColor: cfg.primaryColor,
      description: cfg.description,
      tenantId: t?._id || null,
      isSeeded: Boolean(t),
      isOnline: t ? t.isOnline !== false : false,
      categoriesCount,
      productsCount,
      previewUrl: t ? resolvePreviewUrl(subdomain) : "",
      demoEmail: `${subdomain}@masheco.demo`,
    };
  });

  ApiResponse.sendSuccess(res, 200, "Demo stores status retrieved", {
    stores: themePreviewStores,
    showcaseStores,
    themePreviews: globalSetting?.themePreviews || {},
    demoPassword: DEMO_MANAGER_PASSWORD,
  });
});

const generateDemoStore = asyncHandler(async (req: Request, res: Response) => {
  const { themeId, subdomain, presetKey, async: isAsync } = req.body;
  const showcaseMatch = getShowcaseConfig(presetKey) || getShowcaseConfig(themeId);

  if (showcaseMatch) {
    const overrideThemeId = themeId && /^design-0[1-6]$/.test(themeId) ? themeId : undefined;

    if (isAsync) {
      const jobId = `seed-${showcaseMatch.presetKey}-${Date.now()}`;
      emitSeedProgress({
        jobId,
        scope: "showcase_single",
        presetKey: showcaseMatch.presetKey,
        storeName: showcaseMatch.name,
        percent: 5,
        stage: `Starting ${showcaseMatch.name}...`,
        status: "running",
      });

      setImmediate(async () => {
        try {
          const result = await seedShowcaseDemoStore(showcaseMatch.presetKey, {
            customSubdomain: subdomain,
            overrideThemeId,
            onProgress: (percent, stage) => {
              emitSeedProgress({
                jobId,
                scope: "showcase_single",
                presetKey: showcaseMatch.presetKey,
                storeName: showcaseMatch.name,
                percent: Math.min(99, percent),
                stage,
                status: "running",
              });
            },
          });
          emitSeedProgress({
            jobId,
            scope: "showcase_single",
            presetKey: showcaseMatch.presetKey,
            storeName: result.storeName,
            percent: 100,
            stage: `${result.storeName} (${result.productsCount} products) seeded!`,
            status: "done",
          });
        } catch (err: any) {
          emitSeedProgress({
            jobId,
            scope: "showcase_single",
            presetKey: showcaseMatch.presetKey,
            storeName: showcaseMatch.name,
            percent: 0,
            stage: "Seeding failed",
            status: "error",
            error: err?.message || "Failed to seed showcase store",
          });
        }
      });

      return ApiResponse.sendSuccess(
        res,
        202,
        `Seeding "${showcaseMatch.name}" started in background`,
        { jobId, status: "started", presetKey: showcaseMatch.presetKey }
      );
    }

    const result = await seedShowcaseDemoStore(showcaseMatch.presetKey, {
      customSubdomain: subdomain,
      overrideThemeId,
    });
    return ApiResponse.sendSuccess(
      res,
      201,
      `Showcase demo store "${result.storeName}" (${result.categoriesCount} categories, ${result.productsCount} products) generated successfully!`,
      result
    );
  }

  if (!themeId) {
    return ApiResponse.sendError(
      res,
      400,
      "Theme ID or Preset Key is required (e.g. 'design-01' or 'organic-bazar')",
    );
  }

  const result = await seedSingleDemoStore(themeId, subdomain);
  ApiResponse.sendSuccess(
    res,
    201,
    `Demo store for ${themeId} generated successfully!`,
    result,
  );
});

const generateAllDemoStores = asyncHandler(
  async (req: Request, res: Response) => {
    const themes = [
      "design-01",
      "design-02",
      "design-03",
      "design-04",
      "design-05",
      "design-06",
    ];

    // Seed all 6 theme demo stores concurrently
    const results = await Promise.all(
      themes.map((themeId) => seedSingleDemoStore(themeId)),
    );

    const globalSetting = await GlobalSetting.findOne();

    ApiResponse.sendSuccess(
      res,
      201,
      "All 6 theme demo stores seeded and preview links configured successfully!",
      {
        stores: results,
        themePreviews: globalSetting?.themePreviews || {},
      },
    );
  },
);

const generateAllShowcaseStores = asyncHandler(async (req: Request, res: Response) => {
  const { async: isAsync } = req.body || {};

  if (isAsync) {
    const totalStores = SHOWCASE_DEMO_STORES.length;
    const jobId = `seed-all-showcase-${Date.now()}`;

    emitSeedProgress({
      jobId,
      scope: "showcase_all",
      completedStores: 0,
      totalStores,
      percent: 2,
      stage: `Starting 0/${totalStores} showcase stores...`,
      status: "running",
    });

    setImmediate(async () => {
      try {
        let completedStores = 0;
        const concurrency = 3;
        for (let i = 0; i < SHOWCASE_DEMO_STORES.length; i += concurrency) {
          const batch = SHOWCASE_DEMO_STORES.slice(i, i + concurrency);
          await Promise.all(
            batch.map(async (cfg) => {
              await seedShowcaseDemoStore(cfg.presetKey);
              completedStores += 1;
              const percent = Math.min(99, Math.round((completedStores / totalStores) * 100));
              emitSeedProgress({
                jobId,
                scope: "showcase_all",
                presetKey: cfg.presetKey,
                storeName: cfg.name,
                completedStores,
                totalStores,
                percent,
                stage: `Seeded ${cfg.name} (${completedStores}/${totalStores})`,
                status: "running",
              });
            })
          );
        }

        emitSeedProgress({
          jobId,
          scope: "showcase_all",
          completedStores: totalStores,
          totalStores,
          percent: 100,
          stage: `All ${totalStores} showcase stores seeded (1,400 products)!`,
          status: "done",
        });
      } catch (err: any) {
        emitSeedProgress({
          jobId,
          scope: "showcase_all",
          percent: 0,
          stage: "Bulk seeding failed",
          status: "error",
          error: err?.message || "Failed to seed all showcase stores",
        });
      }
    });

    return ApiResponse.sendSuccess(
      res,
      202,
      `Seeding all ${totalStores} showcase stores started in background`,
      { jobId, status: "started", totalStores }
    );
  }

  const results = await Promise.all(
    SHOWCASE_DEMO_STORES.map((cfg) => seedShowcaseDemoStore(cfg.presetKey))
  );

  ApiResponse.sendSuccess(
    res,
    201,
    `All ${results.length} Bangladesh client showcase stores (10 categories & 100 products each) seeded successfully!`,
    {
      stores: results,
      demoPassword: DEMO_MANAGER_PASSWORD,
    }
  );
});

const updateDemoStoreSettings = asyncHandler(async (req: Request, res: Response) => {
  const { presetKey, subdomain, themeId, isOnline } = req.body;
  const showcaseMatch = getShowcaseConfig(presetKey);
  const targetSlug = (subdomain || showcaseMatch?.defaultSubdomain || "").toLowerCase().trim();

  if (!targetSlug) {
    return ApiResponse.sendError(res, 400, "Subdomain or presetKey is required.");
  }

  const tenant = await Tenant.findOne({ slug: targetSlug });
  if (!tenant) {
    return ApiResponse.sendError(res, 404, `Demo store "${targetSlug}" is not seeded yet.`);
  }

  if (typeof isOnline === "boolean") {
    tenant.isOnline = isOnline;
    await tenant.save();
  }

  if (themeId && /^design-0[1-6]$/.test(themeId)) {
    await Theme.updateOne({ tenantId: tenant._id }, { $set: { themeId } });
  }

  const tidStr = String(tenant._id);
  void CacheInvalidation.invalidateStoreSettings(tidStr, [targetSlug]);
  void CacheInvalidation.invalidateStoreHomepage(tidStr);
  void CacheInvalidation.invalidateAdminTenants();

  ApiResponse.sendSuccess(res, 200, "Demo store settings updated successfully!", {
    subdomain: targetSlug,
    isOnline: tenant.isOnline !== false,
    themeId: themeId || undefined,
  });
});

async function deleteSingleDemoStore(
  themeId: string,
  customSubdomain?: string,
) {
  const showcaseMatch = getShowcaseConfig(themeId);
  const storeConfig =
    showcaseMatch || DEMO_STORE_CONFIGS[themeId] || DEMO_STORE_CONFIGS["design-01"];
  const subdomain = (customSubdomain || storeConfig.defaultSubdomain)
    .toLowerCase()
    .trim();

  let productsDeleted = 0;
  let categoriesDeleted = 0;

  const tenant = await Tenant.findOne({ slug: subdomain });
  if (tenant) {
    const prodRes = await Product.deleteMany({ tenantId: tenant._id });
    const catRes = await Category.deleteMany({ tenantId: tenant._id });
    await Theme.deleteMany({ tenantId: tenant._id });
    await Subscription.deleteMany({ tenantId: tenant._id });
    await User.deleteMany({
      $or: [{ tenantId: tenant._id }, { email: `${subdomain}@masheco.demo` }],
    });
    await Tenant.findByIdAndDelete(tenant._id);

    productsDeleted = prodRes.deletedCount;
    categoriesDeleted = catRes.deletedCount;

    const tidStr = String(tenant._id);
    void CacheInvalidation.invalidateStoreSettings(tidStr, [subdomain]);
    void CacheInvalidation.invalidateStoreHomepage(tidStr);
    void CacheInvalidation.invalidateAdminTenants();
  }

  // Clear GlobalSetting theme preview link for theme preview stores
  if (!showcaseMatch) {
    const globalSetting = await GlobalSetting.findOne();
    if (globalSetting && globalSetting.themePreviews) {
      globalSetting.themePreviews[themeId] = "";
      await globalSetting.save();
    }
  }

  return {
    themeId,
    presetKey: showcaseMatch?.presetKey,
    subdomain,
    deleted: Boolean(tenant),
    productsDeleted,
    categoriesDeleted,
  };
}

const deleteDemoStore = asyncHandler(async (req: Request, res: Response) => {
  const { themeId, subdomain, presetKey } = req.body;
  const key = presetKey || themeId;
  if (!key && !subdomain) {
    return ApiResponse.sendError(
      res,
      400,
      "Theme ID or presetKey is required (e.g. 'design-01' or 'organic-bazar')",
    );
  }

  const result = await deleteSingleDemoStore(key, subdomain);
  ApiResponse.sendSuccess(
    res,
    200,
    `Demo store "${result.subdomain}" deleted successfully!`,
    result,
  );
});

const deleteAllShowcaseStores = asyncHandler(async (req: Request, res: Response) => {
  const results = [];
  for (const cfg of SHOWCASE_DEMO_STORES) {
    const resStore = await deleteSingleDemoStore(cfg.presetKey);
    results.push(resStore);
  }

  ApiResponse.sendSuccess(
    res,
    200,
    "All Bangladesh client showcase demo stores deleted successfully!",
    { stores: results }
  );
});

const deleteAllDemoStores = asyncHandler(
  async (req: Request, res: Response) => {
    const themes = [
      "design-01",
      "design-02",
      "design-03",
      "design-04",
      "design-05",
      "design-06",
    ];
    const results: any[] = [];

    for (const themeId of themes) {
      const resStore = await deleteSingleDemoStore(themeId);
      results.push(resStore);
    }

    const globalSetting = await GlobalSetting.findOne();

    ApiResponse.sendSuccess(
      res,
      200,
      "All 5 demo stores and preview links cleared successfully!",
      {
        stores: results,
        themePreviews: globalSetting?.themePreviews || {},
      },
    );
  },
);

const clearSeedData = asyncHandler(async (req: Request, res: Response) => {
  const tenantId: Types.ObjectId = (req as any).user.tenantId;

  const deletedProducts = await Product.deleteMany({ tenantId });
  const deletedCategories = await Category.deleteMany({ tenantId });

  ApiResponse.sendSuccess(res, 200, "All store data cleared.", {
    productsDeleted: deletedProducts.deletedCount,
    categoriesDeleted: deletedCategories.deletedCount,
  });
});

export const SeedController = {
  seedDemoData,
  clearSeedData,
  getDemoStoresStatus,
  generateDemoStore,
  generateAllDemoStores,
  generateAllShowcaseStores,
  updateDemoStoreSettings,
  deleteDemoStore,
  deleteAllDemoStores,
  deleteAllShowcaseStores,
};
