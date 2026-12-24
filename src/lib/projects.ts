export type Shot = {
  /** Path without the width suffix, e.g. "/work/khawaja-collection/product". */
  base: string;
  alt: string;
  /** "app" is a portrait store card (390x693) rather than a bare phone screenshot. */
  kind: "desktop" | "mobile" | "app";
  /** Intrinsic height of the 1440px-wide desktop image (defaults to 900). */
  height?: number;
  /** Short visible caption for gallery images. */
  caption?: string;
};

export type ProjectLink = {
  kind: "website" | "google-play";
  url: string;
  /** Visible link text, e.g. the domain. */
  label: string;
};

export type CaseSection = { paragraphs: string[] };

export type Project = {
  slug: string;
  name: string;
  /** Short label for the homepage. */
  shortCategory: string;
  category: string;
  subtitle: string;
  /** One line for the homepage. */
  homeDescription: string;
  /** One or two lines for the /projects page. */
  summary: string;
  location?: string;
  /** Where a visitor can see the real thing. Internal systems have none. */
  link?: ProjectLink;
  /** Required in practice when there is no link: says plainly why, and what state it is in. */
  availability?: string;
  cover: Shot;
  caseStudy: {
    overview: CaseSection;
    challenge: CaseSection;
    approach: CaseSection;
    design: CaseSection;
    features: { title: string; description: string }[];
    development: CaseSection;
    technology: string[];
    gallery: Shot[];
  };
};

/**
 * Real work only: live client projects, plus systems Automa8 built for itself.
 *
 * Client features were checked against the live sites (September 2026) and the Google Play
 * listing and app source (December 2026). The internal system was checked against its own code,
 * docs and running dashboard. No results, metrics or client quotes. A project without a public
 * link must say so in `availability`, and nothing may suggest the trading system is profitable:
 * its own validation reports say it is not.
 */
export const projects: Project[] = [
  {
    slug: "al-madina-jewellers",
    name: "Al-Madina Jewellers",
    shortCategory: "E-commerce · Jewellery",
    category: "E-commerce · Jewellery · Business Platform",
    subtitle: "Digital Commerce Platform for a Jewellery Business",
    homeDescription: "A complete digital platform for a modern jewellery business.",
    summary:
      "Collections, live gold rates, gold buying, custom orders and bridal consultations — with WhatsApp built into every step.",
    location: "Sarafa Market, Mandi Bahauddin, Pakistan",
    link: {
      kind: "website",
      url: "https://www.almadinajeweller.com/",
      label: "almadinajeweller.com",
    },
    cover: {
      base: "/work/almadina",
      alt: "Al-Madina Jewellers homepage with gold bangles, a bridal necklace and the headline “Weighed Honestly, Made Beautifully”",
      kind: "desktop",
      height: 860,
    },
    caseStudy: {
      overview: {
        paragraphs: [
          "Al-Madina Jewellers is a jewellery house in Sarafa Market, Mandi Bahauddin, making and selling 22K gold and silver jewellery.",
          "The website brings the shop’s collections, daily gold rates, gold buying, custom orders and bridal consultations into one place — for customers visiting the counter and for families ordering from elsewhere.",
        ],
      },
      challenge: {
        paragraphs: [
          "Jewellery is bought on trust. Customers want to know the day’s rate, the real weight of a piece and exactly what they are paying for before they commit.",
          "The shop already works this way at the counter — the rate is posted daily, the weight is shown openly and the making charge is told upfront. The website needed to carry the same transparency online, and still leave room for the conversations that jewellery purchases depend on.",
        ],
      },
      approach: {
        paragraphs: [
          "The site is organised around the questions customers ask first: what is today’s rate, what does this piece weigh, and how is the price calculated.",
          "Every product shows its full specification and a price breakdown. Rates, calculators and forms sit next to the products they relate to, and WhatsApp is always one tap away for anything better handled in conversation.",
        ],
      },
      design: {
        paragraphs: [
          "A deep green and gold palette with classic serif headings gives the site the feel of a traditional jewellery house, while clean layouts keep product details easy to read.",
          "Navigation mirrors how people shop for jewellery — Collections, Bridal, New Arrivals, Gold Rate, Sell Gold, Custom Order, Our Story and Stores — and a floating WhatsApp button stays within reach on every page, on desktop and mobile.",
        ],
      },
      features: [
        {
          title: "Jewellery catalogue",
          description:
            "Bridal, necklace, chokar, mala, short and ghani sets, bangles, rings, earrings, lockets & chains and silver — filterable by metal, purity, price, weight and stones.",
        },
        {
          title: "Transparent product pages",
          description:
            "SKU, purity, gross and net weight, gold charged at rate and stone weight, with a breakdown of how each price is calculated.",
        },
        {
          title: "Live gold rate board",
          description:
            "Gold piece, pathor, jewellery and silver rates per gram and per tola, with the international gold price for comparison and a shareable rate card.",
        },
        {
          title: "Gold value calculator",
          description:
            "Enter a weight and purity to see the approximate metal value before visiting the shop.",
        },
        {
          title: "Sell Your Gold",
          description:
            "Today’s buying rate, a calculator, a step-by-step explanation of how selling works and answers to common questions.",
        },
        {
          title: "Custom orders",
          description:
            "Customers can describe a piece with a photograph, a written description or a recorded voice note.",
        },
        {
          title: "Bridal consultations",
          description:
            "A dedicated bridal collection page with a consultation request form for wedding date and budget range.",
        },
        {
          title: "WhatsApp throughout",
          description:
            "Enquire about any product, confirm today’s rate, request a callback or join the rate updates list — all on WhatsApp.",
        },
        {
          title: "Reviews, wishlist and store visits",
          description:
            "Moderated customer reviews, a wishlist, sharing pieces as pictures, store viewing requests and a store page with hours and directions.",
        },
      ],
      development: {
        paragraphs: [
          "The site is a modern React application using TanStack for routing, backed by Supabase and deployed on Vercel.",
          "Product, collection and rate pages are built for search, with structured data and a sitemap, and WhatsApp links carry the product or request context so conversations start with the right details.",
        ],
      },
      technology: [
        "React",
        "TanStack",
        "Supabase",
        "Vercel",
        "WhatsApp",
        "Structured data (Schema.org)",
      ],
      gallery: [
        {
          base: "/work/al-madina-jewellers/product",
          caption: "Product page",
          alt: "Product page for the Royal Pearl Floral Gold Short Set showing SKU, purity, gross and net weight and stone weight",
          kind: "desktop",
        },
        {
          base: "/work/al-madina-jewellers/gold-rate",
          caption: "Live gold rate",
          alt: "Today’s Gold Rate in Mandi Bahauddin page with the international gold price per troy ounce and per tola",
          kind: "desktop",
        },
        {
          base: "/work/al-madina-jewellers/sell-gold",
          caption: "Sell Your Gold",
          alt: "Sell Your Gold page showing today’s gold buying rate per gram and per tola",
          kind: "desktop",
        },
        {
          base: "/work/al-madina-jewellers/custom-order",
          caption: "Custom orders",
          alt: "Custom Order page titled “Have it made” with options to show a picture, write a description or record a voice note",
          kind: "desktop",
        },
        {
          base: "/work/al-madina-jewellers/home-mobile",
          alt: "Al-Madina Jewellers homepage on a mobile phone",
          kind: "mobile",
        },
        {
          base: "/work/al-madina-jewellers/product-mobile",
          alt: "Al-Madina Jewellers product page on a mobile phone",
          kind: "mobile",
        },
      ],
    },
  },
  {
    slug: "khawaja-collection",
    name: "Khawaja Collection",
    shortCategory: "Fashion · E-commerce",
    category: "Fashion · E-commerce · Digital Experience",
    subtitle: "Premium Fashion E-commerce Experience",
    homeDescription: "A premium digital shopping experience for a fashion brand.",
    summary:
      "A curated fashion store with filtering, cash on delivery and order tracking across Pakistan.",
    location: "Mandi Bahauddin, Pakistan",
    link: {
      kind: "website",
      url: "https://www.khawajacollection.com/",
      label: "khawajacollection.com",
    },
    cover: {
      base: "/work/khawaja",
      alt: "Khawaja Collection homepage with a model in a cream embroidered suit and the headline “Quiet luxury, honestly priced”",
      kind: "desktop",
      height: 860,
    },
    caseStudy: {
      overview: {
        paragraphs: [
          "Khawaja Collection is a clothing and fabric shop in Mandi Bahauddin with a deliberately tight, considered range.",
          "The online store sells women’s and men’s clothing — unstitched lawn and khaddar, ready-to-wear, formals and bridal — alongside bedsheets, quilt covers and accessories, with delivery across Pakistan.",
        ],
      },
      challenge: {
        paragraphs: [
          "The shop chooses its cloth piece by piece rather than stocking everything. The store needed to feel just as considered online, not like a crowded catalogue.",
          "It also had to fit the way people in Pakistan buy clothing: unstitched fabric sent to a tailor, cash on delivery, and quick questions answered before an order is placed.",
        ],
      },
      approach: {
        paragraphs: [
          "A quiet, editorial storefront lets the fabric and photography lead, with clear categories and honest pricing in PKR.",
          "Buying is shaped around local habits — cash on delivery is the default, WhatsApp enquiries sit on every product, and each order can be followed from confirmation to delivery.",
        ],
      },
      design: {
        paragraphs: [
          "A warm, neutral palette, refined serif headings and generous product photography give the store a calm, premium feel.",
          "Shoppers move through New In, Women, Men, Bedsheets, Unstitched, Ready to Wear, Bridal and Sale, then narrow results by size, colour, fabric, pieces, price, availability and discount. The layout is designed for mobile as carefully as desktop.",
        ],
      },
      features: [
        {
          title: "Curated catalogue",
          description:
            "Women, men, unstitched, ready-to-wear, bridal, bedsheets and accessories, with featured collections, new arrivals and a sale section.",
        },
        {
          title: "Filtering and sorting",
          description:
            "Filter by size, colour, fabric, pieces, price, availability and discount; sort by newest, price or best selling.",
        },
        {
          title: "Detailed product pages",
          description:
            "Colour, size and quantity selection, add to bag or buy now, a size guide, fabric details, shipping and exchange information.",
        },
        {
          title: "WhatsApp enquiries",
          description:
            "Every product has a one-tap WhatsApp enquiry for questions before ordering.",
        },
        {
          title: "Cash on delivery",
          description:
            "Cash on delivery by default across Pakistan, with free delivery on orders over PKR 5,000.",
        },
        {
          title: "Order tracking",
          description:
            "Customers follow an order through each stage using their order number and phone number or email.",
        },
        {
          title: "Accounts and wishlist",
          description: "Customer accounts and a wishlist for saving pieces to come back to.",
        },
        {
          title: "Clear customer care",
          description:
            "FAQs, shipping, exchange & returns and refund policy pages written in plain language.",
        },
      ],
      development: {
        paragraphs: [
          "The store is a modern React application using TanStack for routing, backed by Supabase and deployed on Vercel.",
          "Pages include structured data and a sitemap for search, and Google Analytics is set up to understand how shoppers use the store.",
        ],
      },
      technology: [
        "React",
        "TanStack",
        "Supabase",
        "Vercel",
        "Google Analytics",
        "Structured data (Schema.org)",
      ],
      gallery: [
        {
          base: "/work/khawaja-collection/product",
          caption: "Product page",
          alt: "Product page for a 3 piece unstitched embroidered lawn suit with add to bag, buy now and WhatsApp enquiry buttons",
          kind: "desktop",
        },
        {
          base: "/work/khawaja-collection/women",
          caption: "Women’s collection",
          alt: "Women’s collection page with filters for size, colour, fabric and pieces",
          kind: "desktop",
        },
        {
          base: "/work/khawaja-collection/track",
          caption: "Order tracking",
          alt: "Track your order page asking for an order number and phone number or email",
          kind: "desktop",
        },
        {
          base: "/work/khawaja-collection/home-mobile",
          alt: "Khawaja Collection homepage on a mobile phone",
          kind: "mobile",
        },
        {
          base: "/work/khawaja-collection/product-mobile",
          alt: "Khawaja Collection product page on a mobile phone",
          kind: "mobile",
        },
      ],
    },
  },
  {
    slug: "al-madina-app",
    name: "Al Madina App",
    shortCategory: "Mobile App · Jewellery",
    category: "Mobile App · Android · Jewellery",
    subtitle: "Android App for a Jewellery Business",
    homeDescription:
      "The shop’s daily gold rate, calculators and catalogue in an Android app that also works offline.",
    summary:
      "An Android app for Al-Madina Jewellers: the shop’s own daily gold rate, gold and zakat calculators, the catalogue, custom orders and a customer ledger, in English and Urdu.",
    location: "Mandi Bahauddin, Pakistan",
    link: {
      kind: "google-play",
      url: "https://play.google.com/store/apps/details?id=com.almadinajeweller.app",
      label: "Google Play",
    },
    cover: {
      base: "/work/almadina-app",
      alt: "Three screens from the Al Madina app: the jewellery catalogue, today’s gold rate and the custom order form",
      kind: "desktop",
    },
    caseStudy: {
      overview: {
        paragraphs: [
          "The Al Madina app puts the jewellery shop’s daily gold rate, calculators and catalogue on its customers’ phones.",
          "It is the companion to the Al-Madina Jewellers website and is published on Google Play as “Al Madina Gold Rate & Jewelry”.",
        ],
      },
      challenge: {
        paragraphs: [
          "Gold prices change daily, so customers check the rate often: before a visit, before selling a piece, or when working out zakat. A website visit each time is slower than it needs to be, and mobile data is not always available.",
          "The shop also sets its own local rate, which differs from the international price. The app had to show the shop’s figure clearly, with the time it was set.",
        ],
      },
      approach: {
        paragraphs: [
          "The things people return for most are built into the app itself, so the rate board, calculators, catalogue and saved pieces still open without a connection.",
          "Other pages come from the live website inside the same app, which keeps the shop’s content in one place instead of two.",
        ],
      },
      design: {
        paragraphs: [
          "The app carries over the green, gold and cream identity of the website, with large figures and a simple tab bar for Home, Rates, Shop, Saved and Custom.",
          "It works in English and Urdu, with light and dark modes.",
        ],
      },
      features: [
        {
          title: "Today’s shop rate",
          description:
            "24K piece, 23.65K pathor, 22K and silver, per tola and per gram, with the time the shop set the rate. It can be shared as a picture.",
        },
        {
          title: "World markets",
          description:
            "International gold and silver, the dollar index, crude oil and an economic calendar alongside the local rate.",
        },
        {
          title: "Gold calculator",
          description: "Enter a weight and purity to see an estimated value at the current rate.",
        },
        {
          title: "Zakat calculator",
          description:
            "Adds up gold, silver, cash and savings, checks the total against the nisab and shares the result.",
        },
        {
          title: "Catalogue and saved pieces",
          description: "Browse by collection, search for a piece and save favourites for later.",
        },
        {
          title: "Custom orders",
          description: "Send the workshop a photo, a written description or a voice note.",
        },
        {
          title: "Customer ledger",
          description:
            "Mera Hisaab lets customers sign in to see their balance with the shop in rupees, gold or silver, and share a statement.",
        },
        {
          title: "Rate alerts",
          description: "Push notifications for gold rate updates.",
        },
      ],
      development: {
        paragraphs: [
          "The app is built with Capacitor, React and TypeScript, and shares its source with the website, so the rate board and calculators behave the same in both.",
          "Supabase provides the data, and rates and saved pieces are stored on the phone for offline use.",
        ],
      },
      technology: [
        "Capacitor",
        "Android",
        "React",
        "TypeScript",
        "Tailwind CSS",
        "Supabase",
        "Push notifications",
      ],
      gallery: [
        {
          base: "/work/al-madina-app/gold-rate",
          caption: "Today’s gold rate",
          alt: "App screen with the shop’s gold rate for the day per tola and per gram",
          kind: "app",
        },
        {
          base: "/work/al-madina-app/catalogue",
          caption: "Catalogue",
          alt: "App screen with the jewellery catalogue, search and collection filters",
          kind: "app",
        },
        {
          base: "/work/al-madina-app/calculator",
          caption: "Gold calculator",
          alt: "App screen with the gold value calculator",
          kind: "app",
        },
        {
          base: "/work/al-madina-app/zakat",
          caption: "Zakat calculator",
          alt: "App screen with a zakat calculation at the day’s gold rate",
          kind: "app",
        },
        {
          base: "/work/al-madina-app/custom-order",
          caption: "Custom orders",
          alt: "App screen for sending a custom order with a picture, description or voice note",
          kind: "app",
        },
        {
          base: "/work/al-madina-app/saved",
          caption: "Saved pieces",
          alt: "App screen with pieces the customer has saved",
          kind: "app",
        },
        {
          base: "/work/al-madina-app/world-markets",
          caption: "World markets",
          alt: "App screen with international gold and other market prices",
          kind: "app",
        },
        {
          base: "/work/al-madina-app/currencies",
          caption: "Other currencies",
          alt: "App screen with the gold rate in other currencies",
          kind: "app",
        },
      ],
    },
  },
  {
    slug: "automa8-scalping-system",
    name: "Automa8 Scalping System",
    shortCategory: "Internal System · Trading Research",
    category: "Internal System · Crypto and Forex · Trading Research",
    subtitle: "Trading Research and Risk-Control System",
    homeDescription:
      "Our own system for scanning crypto and forex markets, testing strategies and controlling risk.",
    summary:
      "An internal Automa8 system that scans crypto and forex markets, tests trading ideas against real costs and blocks anything that breaks its risk rules.",
    availability:
      "This is an internal Automa8 system, so there is no public link. It is not a product, a signal service or financial advice. None of the strategies tested so far has passed our validation, and forward testing on paper continues.",
    cover: {
      base: "/work/scalping",
      alt: "Coin overview in the scalping system: live prices, setup status, entry, stop and target levels, with a label saying the levels are research and not trade signals",
      kind: "desktop",
    },
    caseStudy: {
      overview: {
        paragraphs: [
          "The Automa8 Scalping System is our own research system for short-term crypto and forex trading.",
          "It has two parts: a Python system for Binance USDT-M futures, and an Expert Advisor for forex and gold on MetaTrader 5. We built it for ourselves, and it is not offered as a service.",
        ],
      },
      challenge: {
        paragraphs: [
          "Short-term strategies often look good on a chart and fail once fees, spread and slippage are counted. It is also easy to keep adjusting a strategy until old data looks right.",
          "We wanted a system that makes both mistakes hard: one that tests ideas honestly and refuses to act when the evidence or the data is not good enough.",
        ],
      },
      approach: {
        paragraphs: [
          "Each idea is written down with its pass or fail rules before it is tested, then checked with trading costs included and on data it has not seen. If it fails, it stays switched off.",
          "Risk control is separate from the signals. However strong a setup looks, the risk engine can still refuse the order.",
        ],
      },
      design: {
        paragraphs: [
          "The overview dashboard is view-only and leads with the most important fact: whether any strategy is currently allowed to trade, and why.",
          "Every price, setup and test shows its status and age, so old data is easy to spot. The interface is written in Roman Urdu, the language we use day to day.",
        ],
      },
      features: [
        {
          title: "Market scanner",
          description:
            "Scans Binance futures coins across several timeframes using trend, price location, momentum, order flow and funding.",
        },
        {
          title: "Setup levels",
          description:
            "Shows entry, stop and target levels for each coin, with estimated liquidation zones built from public market data.",
        },
        {
          title: "Strategy testing",
          description:
            "Backtests with fees and slippage, holdout and walk-forward checks, and forward tests on paper.",
        },
        {
          title: "Independent risk engine",
          description:
            "Limits on daily and weekly loss, drawdown, open risk and leverage, plus a cooldown after losses and a kill switch.",
        },
        {
          title: "Stops when unsure",
          description:
            "If account data is missing, old or unclear, the crypto system blocks new orders. Unvalidated strategies cannot place live orders.",
        },
        {
          title: "News guard",
          description:
            "Blocks new crypto entries around major US releases such as CPI, NFP and FOMC.",
        },
        {
          title: "Tamper-evident journal",
          description:
            "Records every signal, including the rejected ones, in a linked log that reveals later edits.",
        },
        {
          title: "Forex Expert Advisor",
          description:
            "Tests each symbol with its spread before using it, applies daily limits and runs on demo accounts by default.",
        },
      ],
      development: {
        paragraphs: [
          "The crypto side is written in Python with pandas and NumPy, with its own lightweight web dashboards and automated tests for the risk and trading logic. It never places an order by itself: a person has to confirm it, and the risk engine checks it twice.",
          "The forex side is an MQL5 Expert Advisor for MetaTrader 5, with its own symbol selection, position sizing, and spread and session filters.",
        ],
      },
      technology: [
        "Python",
        "pandas",
        "NumPy",
        "Binance Futures API",
        "WebSocket",
        "MQL5",
        "MetaTrader 5",
      ],
      gallery: [
        {
          base: "/work/automa8-scalping-system/coin",
          caption: "Single coin view with setup levels and estimated liquidation zones",
          alt: "Bitcoin page in the scalping system with stop, entry and target levels on a vertical price scale",
          kind: "desktop",
        },
        {
          base: "/work/automa8-scalping-system/strategies",
          caption: "Strategy status: all three are switched off until one passes validation",
          alt: "Strategies page showing scalping, intraday and swing marked as disabled, with the missing evidence and risk limits for each",
          kind: "desktop",
        },
        {
          base: "/work/automa8-scalping-system/tests",
          caption: "Test register with forward tests in progress and past results after fees",
          alt: "Tests page with two forward paper tests in progress and a table of earlier tests marked as failed",
          kind: "desktop",
        },
        {
          base: "/work/automa8-scalping-system/market",
          caption: "Market state with the source and age of every input",
          alt: "Market page listing each data input with its status, value, source and age",
          kind: "desktop",
        },
      ],
    },
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

/** srcset helpers for the pre-sized screenshots in /public/work. */
export function shotSources(shot: Shot) {
  return shot.kind !== "desktop"
    ? {
        src: `${shot.base}-390.jpg`,
        srcSet: `${shot.base}-390.jpg 390w, ${shot.base}-780.jpg 780w`,
        width: 390,
        height: shot.kind === "app" ? 693 : 844,
      }
    : {
        src: `${shot.base}-800.jpg`,
        srcSet: `${shot.base}-800.jpg 800w, ${shot.base}-1440.jpg 1440w`,
        width: 1440,
        height: shot.height ?? 900,
      };
}
