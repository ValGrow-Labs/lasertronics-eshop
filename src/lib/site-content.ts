/**
 * Editable website content (client-safe: no fs). Defaults match the original design.
 * Saved edits live in a JSON file (see site-content-store.ts) and are merged over these defaults.
 */
import esp32Image from "@/assets/p/esp32.jpg";
import solderingImage from "@/assets/p/soldering-station.jpg";
import capacitorImage from "@/assets/p/capacitor-kit.jpg";
import tvImage from "@/assets/p/tv-keyboard.jpg";
import mobileImage from "@/assets/hero-2.jpg";
import wifiSensorImage from "@/assets/p/wifi-sensor.jpg";
import nodemcuImage from "@/assets/p/nodemcu.jpg";
import breadboardImage from "@/assets/p/breadboard.jpg";
import toolkitImage from "@/assets/p/repair-toolkit.jpg";
import earbudsImage from "@/assets/hero/mobile-earbuds.jpg";
import heroBreadboardImage from "@/assets/hero/iot-breadboard.jpg";
import benchImage from "@/assets/hero/repair-bench.jpg";
import multimeterImage from "@/assets/hero/electronics-multimeter.jpg";
import deliveryImage from "@/assets/promo/delivery-charging.jpg";
import workshopImage from "@/assets/promo/bulk-workshop.jpg";

import logoImage from "@/assets/logo.jpg";
import aboutHeroImage from "@/assets/hero-3.jpg";
import aboutBoardImage from "@/assets/p/robotics-kit.jpg";

export type HomeLink = { label: string; href: string };

export type HomeContent = {
  seo: { title: string; description: string };
  hero: {
    titleLine1: string;
    titleAccent: string;
    subtitle: string;
    primaryCta: HomeLink;
    secondaryCta: HomeLink;
    facts: { label: string; detail: string }[];
    slides: { image: string; alt: string; label: string; slug: string }[];
  };
  categories: {
    visible: boolean;
    heading: string;
    subheading: string;
    /** Fixed 5 tiles (the bento layout has 5 slots). Empty title = use the category name. */
    tiles: { slug: string; title: string; copy: string; image: string }[];
  };
  shelf: { visible: boolean; heading: string; subheading: string; seeAllLabel: string };
  promos: {
    visible: boolean;
    /** Fixed 2 banners. */
    items: { image: string; alt: string; title: string; copy: string; ctaLabel: string; ctaHref: string }[];
  };
  brand: { visible: boolean; heading: string; copy: string };
  reviews: { visible: boolean; heading: string; buttonLabel: string };
  services: {
    visible: boolean;
    heading: string;
    copy: string;
    ctaLabel: string;
    ctaHref: string;
    items: { image: string; title: string; copy: string }[];
  };
  visit: {
    visible: boolean;
    heading: string;
    address: string;
    directionsLabel: string;
    directionsUrl: string;
    phoneLabel: string;
    phoneHref: string;
    video: string;
    poster: string;
  };
};


/** Text for the shop, category, product, cart, checkout and 404 pages. {placeholders} are filled in by fmt(). */
export type StoreContent = {
  common: {
    home: string;
    shop: string;
    browseShop: string;
    browseAll: string;
    continueShopping: string;
    subtotal: string;
    delivery: string;
    free: string;
    total: string;
    featured: string;
    sortLowHigh: string;
    sortHighLow: string;
    clearFilters: string;
    showMore: string;
  };
  shop: {
    seo: { title: string; description: string };
    heading: string;
    headingFallback: string;
    intro: string;
    searchLabel: string;
    searchPlaceholder: string;
    clearSearchLabel: string;
    priceLabel: string;
    sortLabel: string;
    categoryLabel: string;
    allLabel: string;
    priceBuckets: { any: string; under1k: string; from1kTo5k: string; from5kTo15k: string; over15k: string };
    emptyHeading: string;
    emptyText: string;
  };
  category: {
    /** {name} is the category name. */
    seo: { titleTemplate: string; fallbackName: string; fallbackDescription: string };
    intro: string;
    sortLabel: string;
    emptyHeading: string;
    emptyText: string;
    otherCategories: string;
    allProducts: string;
  };
  product: {
    /** {name} is the product name. */
    seo: { titleTemplate: string; fallbackTitle: string; fallbackDescription: string };
    /** {sku} */
    skuLabel: string;
    /** {stock} */
    lowStock: string;
    inStock: string;
    outOfStock: string;
    quantityLabel: string;
    subtotalLabel: string;
    addToCart: string;
    addedToCart: string;
    buyNow: string;
    overviewTitle: string;
    specsTitle: string;
    deliveryTitle: string;
    deliveryHeading: string;
    /** {threshold} is the free-delivery amount, taken from the real shipping rule. */
    deliveryText: string;
    pickupHeading: string;
    pickupText: string;
    questionsTitle: string;
    phoneLabel: string;
    phoneHref: string;
    /** {category} */
    moreIn: string;
    fallbackCategory: string;
    seeAll: string;
  };
  cart: {
    seo: { title: string; description: string };
    emptyHeading: string;
    emptyText: string;
    heading: string;
    /** {count} */
    subtitleOne: string;
    /** {count} */
    subtitleMany: string;
    summary: string;
    checkoutButton: string;
    /** {amount} */
    addMoreForFree: string;
    /** {price} */
    each: string;
    remove: string;
  };
  checkout: {
    seo: { title: string; description: string };
    heading: string;
    /** {threshold} */
    intro: string;
    deliveryDetails: string;
    paymentMethod: string;
    yourOrder: string;
    /** {qty} */
    qty: string;
    placeOrder: string;
    placing: string;
    offlineNote: string;
    offlineButton: string;
    callNote: string;
    fields: {
      name: { label: string; placeholder: string };
      email: { label: string; placeholder: string };
      phone: { label: string; placeholder: string };
      address: { label: string; placeholder: string };
      city: { label: string; placeholder: string };
      postal: { label: string; placeholder: string };
    };
    /** {field} is the lower-case field label. */
    validation: { missing: string; invalid: string };
    payment: {
      cod: { label: string; note: string };
      bank: { label: string; note: string };
      card: { label: string; note: string };
    };
    /** {id} */
    toastSuccess: string;
    toastFail: string;
    confirmation: {
      heading: string;
      /** {id} */
      orderNumber: string;
      /** {name}, {amount} */
      thanks: string;
      phoneLabel: string;
      deliverTo: string;
      callNote: string;
    };
    empty: { heading: string; text: string };
  };
  notFound: { code: string; heading: string; text: string; browse: string; home: string };
  productCard: {
    /** {stock} */
    lowStock: string;
    /** {name} */
    addedAria: string;
    /** {name} */
    addAria: string;
  };
};

export type SiteContent = {
  site: {
    brand: { logoImage: string; logoAlt: string; name: string; tagline: string };
    header: {
      navItems: HomeLink[];
      categoriesLabel: string;
      searchPlaceholder: string;
      mobileSearchPlaceholder: string;
      mobileShopAllLabel: string;
      cartLabel: string;
      bottomNav: { home: string; shop: string; cart: string; contact: string };
    };
    contact: {
      phoneLabel: string;
      phoneHref: string;
      email: string;
      address: string;
      hours: string;
      mapUrl: string;
    };
    footer: {
      tagline: string;
      shopHeading: string;
      allProductsLabel: string;
      companyHeading: string;
      companyLinks: HomeLink[];
      visitHeading: string;
      wordmark: string;
      copyright: string;
      credit: { visible: boolean; prefix: string; label: string; url: string };
    };
  };
  home: HomeContent;
  about: {
    seo: { title: string; description: string };
    heading: string;
    intro: string;
    heroImage: string;
    heroImageAlt: string;
    statement: string;
    statementMuted: string;
    boardImage: string;
    boardImageAlt: string;
    principles: { title: string; copy: string }[];
    visit: { heading: string; address: string; hours: string; ctaLabel: string; ctaHref: string; image: string; imageAlt: string };
  };
  contact: {
    seo: { title: string; description: string };
    heading: string;
    intro: string;
    /** Fixed 4 cards (Call, Email, Store, Hours). An empty link makes the card non-clickable. */
    details: { label: string; value: string; href: string }[];
    email: string;
    formHeading: string;
    nameLabel: string;
    emailLabel: string;
    phoneLabel: string;
    optionalLabel: string;
    messageLabel: string;
    messageHint: string;
    submitLabel: string;
    successTitle: string;
    /** {email} is replaced with the contact email address. */
    successText: string;
    writeAnotherLabel: string;
  };
  store: StoreContent;
};

const defaultHome: HomeContent = {
  seo: {
    title: "LASERTRONICS PVT LTD | Electronics, IoT & Repair Store Sri Lanka",
    description:
      "Shop mobile accessories, electronic components, TV accessories, IoT boards and repair kits in Sri Lanka. Genuine stock, LKR pricing, island-wide delivery.",
  },
  hero: {
    titleLine1: "Build",
    titleAccent: "anything.",
    subtitle: "Components, boards and repair tools, priced in rupees and delivered across Sri Lanka.",
    primaryCta: { label: "Shop all products", href: "/shop" },
    secondaryCta: { label: "Explore categories", href: "#categories" },
    facts: [
      { label: "Island-wide delivery", detail: "Free over LKR 15,000" },
      { label: "Colombo 11 store", detail: "Mon to Sat, 9 AM to 7 PM" },
    ],
    slides: [
      {
        image: heroBreadboardImage,
        alt: "Microcontroller, radio module and temperature sensor wired on a breadboard",
        label: "IoT and microcontrollers",
        slug: "iot-and-microcontrollers",
      },
      {
        image: earbudsImage,
        alt: "Smartphone and wireless earbuds with charging case on a black surface",
        label: "Mobile accessories",
        slug: "mobile-accessories",
      },
      {
        image: benchImage,
        alt: "Electronics bench seen from above with a soldering station, pliers, wires and components",
        label: "Repair kits and bench tools",
        slug: "repair-kits",
      },
      {
        image: multimeterImage,
        alt: "Technician testing a blue circuit board with a multimeter",
        label: "Electronic components",
        slug: "electronics",
      },
    ],
  },
  categories: {
    visible: true,
    heading: "Everything for the bench.",
    subheading: "Every department, one counter. Pick a range to see what is on the shelf today.",
    tiles: [
      { slug: "iot-and-microcontrollers", title: "", copy: "ESP32, Arduino, sensors and starter kits.", image: esp32Image },
      { slug: "repair-kits", title: "", copy: "Soldering stations, drivers and ESD-safe tools.", image: solderingImage },
      { slug: "mobile-accessories", title: "", copy: "Fast chargers, cables and power banks.", image: mobileImage },
      { slug: "electronics", title: "", copy: "Capacitors, resistors, relays and modules.", image: capacitorImage },
      { slug: "tv-accessories", title: "", copy: "HDMI, remotes, mounts and streaming.", image: tvImage },
    ],
  },
  shelf: {
    visible: true,
    heading: "On the shelf now.",
    subheading: "A few things from each department, ready to ship today.",
    seeAllLabel: "See all products",
  },
  promos: {
    visible: true,
    items: [
      {
        image: deliveryImage,
        alt: "Smartphone charging from a power bank on a wooden desk",
        title: "Free island-wide delivery.",
        copy: "On every order over LKR 15,000. Pay cash on delivery if you prefer.",
        ctaLabel: "Start shopping",
        ctaHref: "/shop",
      },
      {
        image: workshopImage,
        alt: "Technician soldering a circuit board at a workshop bench",
        title: "Bulk prices for labs and workshops.",
        copy: "Send your parts list and our engineers will quote within one working day.",
        ctaLabel: "Request a quote",
        ctaHref: "/contact",
      },
    ],
  },
  brand: {
    visible: true,
    heading: "One shop for the whole build.",
    copy: "From a single resistor to a full repair bench, packed in Colombo and delivered anywhere on the island.",
  },
  reviews: { visible: true, heading: "What customers say.", buttonLabel: "Read all reviews on Google" },
  services: {
    visible: true,
    heading: "Need more than parts?",
    copy: "Our engineers source in bulk, quote for labs and workshops, and help plan hardware projects from the first board to the last unit.",
    ctaLabel: "Talk to an engineer",
    ctaHref: "/contact",
    items: [
      {
        image: wifiSensorImage,
        title: "IoT deployments",
        copy: "Sensor nodes, gateways and cloud hookups for farms, factories and buildings.",
      },
      {
        image: nodemcuImage,
        title: "Embedded hardware",
        copy: "Microcontroller selection, board design and parts sourcing, from prototype to production run.",
      },
      {
        image: breadboardImage,
        title: "Prototyping supply",
        copy: "Components, PCBs and breadboarding stock for labs, universities and student projects.",
      },
      {
        image: toolkitImage,
        title: "Repair benches",
        copy: "Soldering stations, ESD gear and tooling for service centres and repair technicians.",
      },
    ],
  },
  visit: {
    visible: true,
    heading: "Come see us in Colombo 11.",
    address: "91 1st Cross St. Monday to Saturday, 9 AM to 7 PM.",
    directionsLabel: "Get directions",
    directionsUrl: "https://www.google.com/maps/search/?api=1&query=91+1st+Cross+St%2C+Colombo+00110%2C+Sri+Lanka",
    phoneLabel: "+94 77 788 2156",
    phoneHref: "tel:+94777882156",
    video: "/videos/solder.mp4",
    poster: "/videos/solder.jpg",
  },
};


const defaultMapUrl = "https://www.google.com/maps/search/?api=1&query=91+1st+Cross+St%2C+Colombo+00110%2C+Sri+Lanka";

const defaultStore: StoreContent = {
  common: {
    home: "Home",
    shop: "Shop",
    browseShop: "Browse the shop",
    browseAll: "Browse all products",
    continueShopping: "Continue shopping",
    subtotal: "Subtotal",
    delivery: "Delivery",
    free: "Free",
    total: "Total",
    featured: "Featured",
    sortLowHigh: "Price, low to high",
    sortHighLow: "Price, high to low",
    clearFilters: "Clear filters",
    showMore: "Show more",
  },
  shop: {
    seo: {
      title: "All Products | LASERTRONICS PVT LTD Sri Lanka",
      description:
        "Browse LASERTRONICS PVT LTD genuine live inventory: mobile accessories, components, TV accessories, IoT boards and repair kits with live LKR pricing and stock.",
    },
    heading: "All products.",
    headingFallback: "Catalogue",
    intro: "Genuine stock priced in rupees and updated from our store inventory.",
    searchLabel: "Search this catalogue",
    searchPlaceholder: "Search by part number, IC or tool",
    clearSearchLabel: "Clear search",
    priceLabel: "Price",
    sortLabel: "Sort",
    categoryLabel: "Category",
    allLabel: "All",
    priceBuckets: {
      any: "Any price",
      under1k: "Under LKR 1,000",
      from1kTo5k: "LKR 1,000 to 5,000",
      from5kTo15k: "LKR 5,000 to 15,000",
      over15k: "Over LKR 15,000",
    },
    emptyHeading: "Nothing matches that.",
    emptyText: "Try a shorter search term, a part number or a different category.",
  },
  category: {
    seo: {
      titleTemplate: "{name} | LASERTRONICS PVT LTD Sri Lanka",
      fallbackName: "Category",
      fallbackDescription: "Browse LASERTRONICS PVT LTD products.",
    },
    intro: "In stock and priced in Sri Lankan rupees.",
    sortLabel: "Sort by",
    emptyHeading: "Nothing on the shelf here today.",
    emptyText: "New stock arrives every week. Everything else is in the full catalogue.",
    otherCategories: "Other categories.",
    allProducts: "All products",
  },
  product: {
    seo: {
      titleTemplate: "{name} | Lasertronics",
      fallbackTitle: "Product | Lasertronics",
      fallbackDescription: "Shop genuine electronics at Lasertronics Sri Lanka.",
    },
    skuLabel: "SKU {sku}",
    lowStock: "Only {stock} left in stock",
    inStock: "In stock",
    outOfStock: "Out of stock",
    quantityLabel: "Quantity",
    subtotalLabel: "Subtotal",
    addToCart: "Add to cart",
    addedToCart: "Added to cart",
    buyNow: "Buy now",
    overviewTitle: "Overview",
    specsTitle: "Specifications",
    deliveryTitle: "Delivery and pickup",
    deliveryHeading: "Island-wide delivery",
    deliveryText: "Free on orders over {threshold}.",
    pickupHeading: "Pickup in Colombo 11",
    pickupText: "91 1st Cross St. Monday to Saturday, 9 AM to 7 PM.",
    questionsTitle: "Questions or bulk orders",
    phoneLabel: "+94 77 788 2156",
    phoneHref: "tel:+94777882156",
    moreIn: "More in {category}.",
    fallbackCategory: "this category",
    seeAll: "See all",
  },
  cart: {
    seo: {
      title: "Your Cart | Lasertronics",
      description: "Review the electronics in your Lasertronics cart before checkout.",
    },
    emptyHeading: "Your cart is empty.",
    emptyText: "Find parts, boards and tools in the shop, then come back here to check out.",
    heading: "Your cart.",
    subtitleOne: "{count} item. Delivered anywhere in Sri Lanka.",
    subtitleMany: "{count} items. Delivered anywhere in Sri Lanka.",
    summary: "Summary",
    checkoutButton: "Checkout",
    addMoreForFree: "Add {amount} more for free delivery.",
    each: "{price} each",
    remove: "Remove",
  },
  checkout: {
    seo: {
      title: "Checkout | Lasertronics",
      description: "Complete your Lasertronics order with island-wide delivery across Sri Lanka.",
    },
    heading: "Checkout.",
    intro: "Delivery anywhere in Sri Lanka, free on orders over {threshold}.",
    deliveryDetails: "Delivery details",
    paymentMethod: "Payment method",
    yourOrder: "Your order",
    qty: "Qty {qty}",
    placeOrder: "Place order",
    placing: "Placing order...",
    offlineNote: "You are offline. Reconnect to place your order.",
    offlineButton: "Connection required",
    callNote: "We will call you to confirm before dispatch.",
    fields: {
      name: { label: "Full name", placeholder: "e.g. Kasun Perera" },
      email: { label: "Email", placeholder: "e.g. kasun@example.com" },
      phone: { label: "Phone", placeholder: "e.g. 077 123 4567" },
      address: { label: "Delivery address", placeholder: "e.g. No. 45, Galle Road" },
      city: { label: "City", placeholder: "e.g. Colombo 03" },
      postal: { label: "Postal code", placeholder: "e.g. 00300" },
    },
    validation: { missing: "Enter your {field}.", invalid: "Enter a valid {field}." },
    payment: {
      cod: { label: "Cash on delivery", note: "Pay the courier in cash when your order arrives." },
      bank: { label: "Bank transfer", note: "We send the account details by email and SMS after you order." },
      card: { label: "Card on delivery", note: "Pay by card on the courier's handheld terminal." },
    },
    toastSuccess: "Order #{id} placed successfully!",
    toastFail: "Failed to place order. Please try again.",
    confirmation: {
      heading: "Order placed.",
      orderNumber: "Order number #{id}",
      thanks: "Thank you, {name}. Your order of {amount} has been received.",
      phoneLabel: "Phone",
      deliverTo: "Deliver to",
      callNote: "We will phone you to confirm before dispatch.",
    },
    empty: {
      heading: "Nothing to check out yet.",
      text: "Your cart is empty. Add a few parts, then come back here to place your order.",
    },
  },
  notFound: {
    code: "Error 404",
    heading: "This page is not on the shelf.",
    text: "The link may be old, or the product may have sold out. Try the catalogue instead.",
    browse: "Browse all products",
    home: "Go to home page",
  },
  productCard: {
    lowStock: "Only {stock} left",
    addedAria: "{name} added to cart",
    addAria: "Add {name} to cart",
  },
};

/** Fills {placeholders} in an editable text. Unknown placeholders are left as written. */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

export const defaultSiteContent: SiteContent = {
  site: {
    brand: {
      logoImage,
      logoAlt: "Lasertronics logo",
      name: "LASERTRONICS",
      tagline: "PVT LTD \u2022 ELECTRONICS & TECH",
    },
    header: {
      navItems: [
        { label: "Shop", href: "/shop" },
        { label: "Services", href: "/#services" },
        { label: "About", href: "/about" },
        { label: "Contact", href: "/contact" },
      ],
      categoriesLabel: "Categories",
      searchPlaceholder: "Search parts",
      mobileSearchPlaceholder: "Search parts and tools",
      mobileShopAllLabel: "Shop all",
      cartLabel: "Cart",
      bottomNav: { home: "Home", shop: "Shop", cart: "Cart", contact: "Contact" },
    },
    contact: {
      phoneLabel: "+94 77 788 2156",
      phoneHref: "tel:+94777882156",
      email: "lasertronicss@gmail.com",
      address: "91 1st Cross St\nColombo 00110, Sri Lanka",
      hours: "Monday to Saturday, 9 AM to 7 PM",
      mapUrl: defaultMapUrl,
    },
    footer: {
      tagline: "Parts, boards and tools for people who build and repair.",
      shopHeading: "Shop",
      allProductsLabel: "All products",
      companyHeading: "Company",
      companyLinks: [
        { label: "About us", href: "/about" },
        { label: "Engineering services", href: "/#services" },
        { label: "Contact", href: "/contact" },
        { label: "Cart", href: "/cart" },
      ],
      visitHeading: "Visit or call",
      wordmark: "Lasertronics",
      copyright: "\u00a9 2026 Lasertronics (Pvt) Ltd. All rights reserved.",
      credit: { visible: true, prefix: "Designed and Developed by", label: "ValGrow Labs", url: "https://valgrowlabs.com/" },
    },
  },
  home: defaultHome,
  about: {
    seo: {
      title: "About Us | LASERTRONICS PVT LTD",
      description:
        "LASERTRONICS PVT LTD supplies electronic components, accessories and bench tools to makers, service centres and businesses across Sri Lanka.",
    },
    heading: "We started at a repair bench.",
    intro:
      "Today Lasertronics supplies components, accessories and tools to makers, universities, service centres and businesses across Sri Lanka.",
    heroImage: aboutHeroImage,
    heroImageAlt: "Electronics repair bench with soldering station, power supply and hand tools",
    statement:
      "Students building robots, technicians reworking boards every day, companies rolling out sensor networks.",
    statementMuted: "They all need the right part, today, at a fair price.",
    boardImage: aboutBoardImage,
    boardImageAlt: "Robotics kit with motors, wheels and a controller board",
    principles: [
      {
        title: "Genuine stock",
        copy: "Every item on the site is on our shelves in Colombo, at the price you see, in rupees.",
      },
      {
        title: "Advice before you buy",
        copy: "If a part is wrong for your project, our engineers will say so and suggest what will work.",
      },
      {
        title: "Three ways to buy",
        copy: "Order online for island-wide delivery, call to order by phone, or walk in to the store.",
      },
    ],
    visit: {
      heading: "Visit us in Colombo 11.",
      address: "91 1st Cross St, Colombo 00110.",
      hours: "Monday to Saturday, 9 AM to 7 PM.",
      ctaLabel: "Contact us",
      ctaHref: "/contact",
      image: toolkitImage,
      imageAlt: "Open repair toolkit case with screwdrivers, pliers and testers",
    },
  },
  contact: {
    seo: {
      title: "Contact Us | LASERTRONICS PVT LTD Colombo",
      description:
        "Visit LASERTRONICS PVT LTD at 91 1st Cross St, Colombo 00110 or call +94 77 788 2156 for electronics, IoT and repair supplies.",
    },
    heading: "Talk to us.",
    intro: "Bulk quotes, project sourcing or a question about a part. We reply within one working day.",
    details: [
      { label: "Call", value: "+94 77 788 2156", href: "tel:+94777882156" },
      { label: "Email", value: "lasertronicss@gmail.com", href: "mailto:lasertronicss@gmail.com" },
      { label: "Store", value: "91 1st Cross St, Colombo 00110, Sri Lanka", href: defaultMapUrl },
      { label: "Hours", value: "Monday to Saturday, 9 AM to 7 PM", href: "" },
    ],
    email: "lasertronicss@gmail.com",
    formHeading: "Send a message",
    nameLabel: "Name",
    emailLabel: "Email",
    phoneLabel: "Phone",
    optionalLabel: "(optional)",
    messageLabel: "What do you need?",
    messageHint: "Part numbers and quantities help us quote faster.",
    submitLabel: "Send message",
    successTitle: "Your email app should now be open.",
    successText:
      "Your message is filled in and addressed to {email}. Press send there to reach us. If nothing opened, email us directly or call us.",
    writeAnotherLabel: "Write another message",
  },
  store: defaultStore,
};

// ---------------------------------------------------------------------------
// Sanitising / merging
// ---------------------------------------------------------------------------

const MAX_STR = 2000;
const MAX_ITEMS = 12;
/** Arrays whose length is fixed by the page layout. */
const FIXED_ARRAYS = new Set(["home.categories.tiles", "home.promos.items", "contact.details"]);
/** Arrays that must never be empty. */
const NON_EMPTY_ARRAYS = new Set(["home.hero.slides", "home.services.items", "site.header.navItems"]);

const MEDIA_KEY = /(image|video|poster)$/i;
const LINK_KEY = /(href|url)$/i;
const SAFE_MEDIA = /^(\/(?!\/)|https?:\/\/)/i;
const SAFE_LINK = /^(\/(?!\/)|#|https?:\/\/|tel:|mailto:)/i;

function defaultAssetSet(): Set<string> {
  const set = new Set<string>();
  const visit = (v: unknown, key: string) => {
    if (typeof v === "string") {
      if (MEDIA_KEY.test(key) && v) set.add(v);
    } else if (Array.isArray(v)) v.forEach((x) => visit(x, key));
    else if (v && typeof v === "object")
      for (const [k, x] of Object.entries(v as Record<string, unknown>)) visit(x, k);
  };
  visit(defaultSiteContent, "");
  return set;
}

type Mode = "load" | "save";

function walk(t: unknown, i: unknown, d: unknown, key: string, path: string, mode: Mode, assets: Set<string>): unknown {
  if (typeof t === "string") {
    let v = typeof i === "string" ? i.trim().slice(0, MAX_STR) : typeof d === "string" ? d : t;
    if (MEDIA_KEY.test(key)) {
      if (v && !SAFE_MEDIA.test(v)) v = "";
      if (mode === "save" && typeof d === "string" && v === d) v = ""; // store "use default" as empty
      if (mode === "load") {
        // A bundled asset URL that no longer exists after a rebuild (hash changed): fall back to default
        if (v.startsWith("/assets/") && !assets.has(v)) v = typeof d === "string" ? d : "";
        if (!v && typeof d === "string") v = d;
      }
    } else if (LINK_KEY.test(key) && v && !SAFE_LINK.test(v)) {
      v = typeof d === "string" ? d : "";
    }
    return v;
  }
  if (typeof t === "boolean") return typeof i === "boolean" ? i : typeof d === "boolean" ? d : t;
  if (Array.isArray(t)) {
    const tmpl = t[0];
    const defArr = Array.isArray(d) ? d : t;
    if (FIXED_ARRAYS.has(path)) {
      const src = Array.isArray(i) ? i : [];
      return t.map((tt, idx) => walk(tt, src[idx], defArr[idx], key, `${path}[]`, mode, assets));
    }
    if (!Array.isArray(i)) return defArr.map((x) => walk(tmpl, x, x, key, `${path}[]`, mode, assets));
    const out = i.slice(0, MAX_ITEMS).map((x, idx) => walk(tmpl, x, defArr[idx], key, `${path}[]`, mode, assets));
    if (out.length === 0 && NON_EMPTY_ARRAYS.has(path)) return defArr.map((x) => walk(tmpl, x, x, key, `${path}[]`, mode, assets));
    return out;
  }
  if (t && typeof t === "object") {
    const inp = i && typeof i === "object" && !Array.isArray(i) ? (i as Record<string, unknown>) : {};
    const def = d && typeof d === "object" && !Array.isArray(d) ? (d as Record<string, unknown>) : {};
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(t as Record<string, unknown>)) {
      out[k] = walk((t as Record<string, unknown>)[k], inp[k], def[k], k, path ? `${path}.${k}` : k, mode, assets);
    }
    return out;
  }
  return t;
}

/** Merge saved (untrusted) content over the defaults. Always returns a complete, safe SiteContent. */
export function mergeSiteContent(saved: unknown): SiteContent {
  return walk(defaultSiteContent, saved, defaultSiteContent, "", "", "load", defaultAssetSet()) as SiteContent;
}

/** Validate content from the admin before saving. Values equal to a default image are stored as "". */
export function sanitizeSiteContentForSave(input: unknown): unknown {
  return walk(defaultSiteContent, input, defaultSiteContent, "", "", "save", defaultAssetSet());
}
