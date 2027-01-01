const brands = {
  electronics: ["Aster", "Nexa", "Orion", "Vanta"],
  furniture: ["Oak & Loom", "Form & Field", "Hearthline", "UrbanNest"],
};

const MAX_CANDIDATES_PER_REQUESTED_CATEGORY = 2;

const modelLines = [
  { name: "Essential", detail: "a practical everyday configuration" },
  { name: "Everyday", detail: "reliable performance for regular home use" },
  { name: "Compact", detail: "space-conscious design for smaller rooms" },
  { name: "Family", detail: "versatile features for shared household use" },
  { name: "Smart", detail: "convenient controls for a connected home" },
  { name: "Plus", detail: "additional capacity and useful everyday features" },
  { name: "Pro", detail: "enhanced performance for demanding daily tasks" },
  { name: "Premium", detail: "refined materials and an upgraded finish" },
  { name: "Eco", detail: "efficient operation for everyday use" },
  { name: "Studio", detail: "a considered design for work and living spaces" },
];

const productTypes = [
  {
    category: "smartphone",
    department: "electronics",
    basePriceMinor: 999900,
    priceStepMinor: 150000,
    usage: "Smartphone for calls, messaging, mobile apps, photos, and everyday browsing.",
    features: ["128 GB storage and all-day battery", "large display and quick charging", "clear camera and dependable connectivity"],
  },
  {
    category: "laptop",
    department: "electronics",
    basePriceMinor: 2999900,
    priceStepMinor: 450000,
    usage: "Laptop for study, office work, video calls, and everyday computing.",
    features: ["16 GB memory and fast solid-state storage", "lightweight design with long battery life", "comfortable keyboard and crisp display"],
  },
  {
    category: "tablet",
    department: "electronics",
    basePriceMinor: 1299900,
    priceStepMinor: 200000,
    usage: "Tablet for reading, streaming, note-taking, and family browsing.",
    features: ["bright touchscreen and reliable battery", "portable build with ample storage", "smooth video playback and responsive controls"],
  },
  {
    category: "desktop computer",
    department: "electronics",
    basePriceMinor: 3499900,
    priceStepMinor: 500000,
    usage: "Desktop computer (CPU tower) for home office work, learning, and everyday tasks.",
    features: ["responsive multi-core performance", "room for files and future upgrades", "connectivity for common home peripherals"],
  },
  {
    category: "monitor",
    department: "electronics",
    basePriceMinor: 899900,
    priceStepMinor: 150000,
    usage: "Computer monitor for working, studying, and home entertainment.",
    features: ["sharp, comfortable-viewing display", "adjustable stand and simple connectivity", "smooth motion for video and everyday use"],
  },
  {
    category: "television",
    department: "electronics",
    basePriceMinor: 1799900,
    priceStepMinor: 300000,
    usage: "Television for streaming, films, and shared family viewing.",
    features: ["4K-ready display with vivid picture", "easy access to popular streaming apps", "clear sound and multiple device connections"],
  },
  {
    category: "headphones",
    department: "electronics",
    basePriceMinor: 299900,
    priceStepMinor: 75000,
    usage: "Headphones for music, calls, commuting, and focused listening.",
    features: ["comfortable over-ear fit and wireless playback", "clear calls with a built-in microphone", "foldable design and long listening time"],
  },
  {
    category: "wireless earbuds",
    department: "electronics",
    basePriceMinor: 199900,
    priceStepMinor: 50000,
    usage: "Wireless earbuds for music, calls, workouts, and travel.",
    features: ["pocket-size charging case", "secure fit with touch controls", "clear voice pickup and reliable wireless connection"],
  },
  {
    category: "bluetooth speaker",
    department: "electronics",
    basePriceMinor: 249900,
    priceStepMinor: 60000,
    usage: "Bluetooth speaker for music at home, outdoors, and small gatherings.",
    features: ["balanced sound with wireless streaming", "portable build and rechargeable battery", "simple pairing with phones and tablets"],
  },
  {
    category: "smartwatch",
    department: "electronics",
    basePriceMinor: 499900,
    priceStepMinor: 100000,
    usage: "Smartwatch for notifications, activity tracking, and everyday timekeeping.",
    features: ["step and heart-rate tracking", "readable display with customizable watch faces", "phone notifications and useful daily reminders"],
  },
  {
    category: "digital camera",
    department: "electronics",
    basePriceMinor: 2499900,
    priceStepMinor: 400000,
    usage: "Digital camera for family moments, travel, and creative photography.",
    features: ["high-resolution stills and detailed video", "easy-to-use autofocus and scene modes", "lightweight body with wireless photo transfer"],
  },
  {
    category: "wifi router",
    department: "electronics",
    basePriceMinor: 299900,
    priceStepMinor: 70000,
    usage: "Wi-Fi router for reliable internet across a home or small office.",
    features: ["dual-band wireless coverage", "multiple device connections and parental controls", "straightforward setup and wired ports"],
  },
  {
    category: "keyboard",
    department: "electronics",
    basePriceMinor: 149900,
    priceStepMinor: 40000,
    usage: "Computer keyboard for typing, work, study, and everyday home computing.",
    features: ["comfortable full-size key layout", "quiet typing and plug-and-play setup", "durable keys with convenient media controls"],
  },
  {
    category: "computer mouse",
    department: "electronics",
    basePriceMinor: 79900,
    priceStepMinor: 25000,
    usage: "Computer mouse for office work, study, and everyday navigation.",
    features: ["comfortable grip and precise tracking", "wireless connectivity with long battery life", "responsive buttons and a scroll wheel"],
  },
  {
    category: "printer",
    department: "electronics",
    basePriceMinor: 699900,
    priceStepMinor: 120000,
    usage: "Home printer for documents, schoolwork, and occasional photos.",
    features: ["easy wireless printing from common devices", "compact footprint and simple controls", "reliable color and black-and-white output"],
  },
  {
    category: "refrigerator",
    department: "electronics",
    basePriceMinor: 1599900,
    priceStepMinor: 250000,
    usage: "Refrigerator for keeping groceries and everyday meals fresh.",
    features: ["adjustable shelves and practical door storage", "efficient cooling for household food", "quiet operation with easy-to-clean surfaces"],
  },
  {
    category: "washing machine",
    department: "electronics",
    basePriceMinor: 1299900,
    priceStepMinor: 200000,
    usage: "Washing machine for regular family laundry and everyday clothing care.",
    features: ["multiple wash programs for common fabrics", "water-efficient cycles and simple controls", "useful capacity for weekly household loads"],
  },
  {
    category: "microwave oven",
    department: "electronics",
    basePriceMinor: 699900,
    priceStepMinor: 110000,
    usage: "Microwave oven for reheating meals, defrosting, and quick home cooking.",
    features: ["easy presets for everyday dishes", "even heating with a simple timer", "compact design and wipe-clean interior"],
  },
  {
    category: "air conditioner",
    department: "electronics",
    basePriceMinor: 2499900,
    priceStepMinor: 350000,
    usage: "Air conditioner for comfortable cooling in bedrooms and living spaces.",
    features: ["adjustable cooling modes and temperature", "quiet settings for comfortable evenings", "convenient remote control and timer"],
  },
  {
    category: "vacuum cleaner",
    department: "electronics",
    basePriceMinor: 499900,
    priceStepMinor: 90000,
    usage: "Vacuum cleaner for everyday floor and household cleaning.",
    features: ["useful attachments for multiple surfaces", "easy-empty dust container and simple controls", "compact storage with dependable suction"],
  },
  {
    category: "office chair",
    department: "furniture",
    basePriceMinor: 599900,
    priceStepMinor: 100000,
    usage: "Ergonomic office chair for comfortable work-from-home and study sessions.",
    features: ["supportive backrest and adjustable seat height", "smooth-rolling base for a home workspace", "durable upholstery and easy assembly"],
  },
  {
    category: "desk",
    department: "furniture",
    basePriceMinor: 799900,
    priceStepMinor: 120000,
    usage: "Desk for computer work, studying, and a practical home office.",
    features: ["stable work surface with useful legroom", "durable finish for everyday tasks", "compact design with straightforward assembly"],
  },
  {
    category: "sofa",
    department: "furniture",
    basePriceMinor: 1499900,
    priceStepMinor: 250000,
    usage: "Sofa for relaxing, entertaining, and everyday family living.",
    features: ["comfortable cushions with sturdy frame", "easy-care upholstery for regular use", "balanced proportions for living rooms"],
  },
  {
    category: "dining table",
    department: "furniture",
    basePriceMinor: 999900,
    priceStepMinor: 180000,
    usage: "Dining table for family meals, shared work, and everyday gatherings.",
    features: ["stable tabletop with a durable finish", "comfortable seating space for daily meals", "easy-clean surface and straightforward assembly"],
  },
  {
    category: "bed frame",
    department: "furniture",
    basePriceMinor: 1199900,
    priceStepMinor: 200000,
    usage: "Bed frame for a practical, comfortable, and well-organized bedroom.",
    features: ["sturdy support for a standard mattress", "space-conscious design with a lasting finish", "reliable construction and easy assembly"],
  },
  {
    category: "wardrobe",
    department: "furniture",
    basePriceMinor: 1299900,
    priceStepMinor: 220000,
    usage: "Wardrobe for organizing clothes and keeping a bedroom tidy.",
    features: ["hanging space and practical shelves", "durable doors with smooth everyday access", "useful storage capacity and easy-clean finish"],
  },
];

const categoryAliases = {
  "desktop computer": ["cpu", "cpus", "desktop", "computer tower", "pc"],
  monitor: ["display", "displays"],
  keyboard: ["keyboards"],
  "computer mouse": ["mouse", "mice"],
  "office chair": ["chair", "chairs", "ergonomic chair", "task chair"],
};

const legacyIds = {
  laptop: "mock-laptop-001",
  smartphone: "mock-phone-001",
  headphones: "mock-headphones-001",
};

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const products = productTypes.flatMap((type) => {
  const typeSlug = slugify(type.category);

  return brands[type.department].flatMap((brand, brandIndex) =>
    modelLines.map((model, modelIndex) => {
      const sequence = brandIndex * modelLines.length + modelIndex + 1;
      const id =
        sequence === 1 && legacyIds[type.category]
          ? legacyIds[type.category]
          : `mock-${typeSlug}-${String(sequence).padStart(3, "0")}`;

      return {
        id,
        name: `${brand} ${model.name} ${type.category.replace(/\b\w/g, (letter) => letter.toUpperCase())}`,
        brand,
        category: type.category,
        department: type.department,
        description: `${type.usage} ${model.detail}; ${type.features[modelIndex % type.features.length]}.`,
        priceMinor:
          type.basePriceMinor +
          modelIndex * type.priceStepMinor +
          brandIndex * type.priceStepMinor * 2,
        currency: "INR",
        rating: 3.8 + ((modelIndex + brandIndex * 2) % 11) / 10,
        image: "",
        retailer: "Demo Store",
        productUrl: "",
        reviews: [],
      };
    }),
  );
});

const normalize = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .trim()
    .replace(/\s+/g, " ");

const getRequestedCategories = (query) => {
  const normalizedQuery = ` ${normalize(query)} `;

  return productTypes
    .filter((type) =>
      [type.category, ...(categoryAliases[type.category] || [])].some(
        (alias) => normalizedQuery.includes(` ${normalize(alias)} `),
      ),
    )
    .map((type) => type.category);
};

const searchProducts = async ({ query = "", category = "", brand = "" } = {}) => {
  const queryCategories = getRequestedCategories(query);
  const categoryCategories = getRequestedCategories(category);
  const requestedCategories =
    queryCategories.length > 0 ? queryCategories : categoryCategories;
  const searchTerms = normalize(query)
    .split(" ")
    .filter(
      (term) =>
        term.length > 2 &&
        !["and", "for", "the", "with", "you", "want", "need"].includes(term),
    );
  const categoryTerm = normalize(category);
  const brandTerm = normalize(brand);

  const categoryAliasesForFilter = Object.entries(categoryAliases)
    .filter(([, aliases]) =>
      aliases.some((alias) => normalize(alias) === categoryTerm),
    )
    .map(([productCategory]) => productCategory);

  const matchingProducts = products.filter((product) => {
    const searchableText = normalize(
      `${product.name} ${product.description} ${product.category} ${product.department}`,
    );
    const productCategory = normalize(product.category);
    const productDepartment = normalize(product.department);
    const productBrand = normalize(product.brand);

    const matchesQuery =
      requestedCategories.length > 0
        ? requestedCategories.includes(product.category)
        : searchTerms.length === 0 ||
          searchTerms.some((term) => searchableText.includes(term));
    const matchesBrand = !brandTerm || productBrand.includes(brandTerm);
    const matchesCategory =
      !categoryTerm ||
      requestedCategories.length > 0 ||
      productCategory === categoryTerm ||
      categoryAliasesForFilter.includes(product.category) ||
      productDepartment === categoryTerm;

    return matchesQuery && matchesCategory && matchesBrand;
  });

  if (requestedCategories.length < 2) {
    return matchingProducts;
  }

  return requestedCategories.flatMap((requestedCategory) =>
    matchingProducts
      .filter((product) => product.category === requestedCategory)
      .sort((a, b) => a.priceMinor - b.priceMinor)
      .slice(0, MAX_CANDIDATES_PER_REQUESTED_CATEGORY),
  );
};

module.exports = {
  getRequestedCategories,
  searchProducts,
};
