import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const sourceName = "EcoMart Synthetic Catalog";
const sourceLicense = "Internally generated synthetic demo data; no third-party source";

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Supabase environment variables are missing.");
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const catalogs = [
  {
    name: "Electronics",
    slug: "electronics",
    prefix: "EL",
    minPrice: 500,
    maxPrice: 160000,
    groups: [
      {
        subcategory: "electronics-power-charging",
        vendor: "suncharge",
        items: ["USB-C wall charger", "GaN fast charger", "Wireless charging pad", "USB-C charging cable", "Portable power bank", "Solar power bank", "Multi-port travel adapter", "Surge-protected power strip", "Rechargeable battery pack", "Desk charging station"],
        image: "/electronic/unnamed.jpg",
      },
      {
        subcategory: "electronics-computer-accessories",
        vendor: "greenclick",
        items: ["Wireless mouse", "Mechanical keyboard", "USB-C docking station", "Adjustable laptop stand", "USB webcam", "Multi-port USB hub", "Ergonomic mouse pad", "Monitor light bar", "External SSD enclosure", "Adjustable monitor arm"],
        image: "/electronic/unnamed (1).jpg",
      },
      {
        subcategory: "electronics-audio",
        vendor: "ecosound",
        items: ["Bluetooth headphones", "Wireless earbuds", "Portable Bluetooth speaker", "USB podcast microphone", "Noise-isolating earbuds", "Over-ear studio headphones", "Desktop speaker set", "Compact audio interface", "Wireless microphone set", "Compact soundbar"],
        image: "/electronic/unnamed (2).jpg",
      },
      {
        subcategory: "electronics-smart-home",
        vendor: "powerless",
        items: ["Smart plug", "Wi-Fi LED bulb", "Motion sensor", "Smart thermostat", "Video doorbell", "Indoor security camera", "Smart light switch", "Water leak detector", "Air quality monitor", "Smart home hub"],
        image: "/electronic/unnamed (3).jpg",
      },
      {
        subcategory: "electronics-phone-accessories",
        vendor: "terracase",
        items: ["Protective phone case", "Tempered glass screen protector", "Magnetic phone stand", "USB-C phone cable", "Wireless phone charger", "Car phone mount", "Clip-on phone lens", "Compact phone tripod", "Water-resistant phone pouch", "Multi-device charging dock"],
        image: "/electronic/unnamed (4).jpg",
      },
      {
        subcategory: "electronics-laptops-computers",
        vendor: "secondlife-tech",
        items: ["14-inch laptop", "15-inch laptop", "Lightweight ultrabook", "Business laptop", "Refurbished laptop", "Laptop memory upgrade kit", "High-speed SSD upgrade", "USB-C mini PC", "Compact desktop computer", "Portable monitor"],
        image: "/electronic/unnamed (5).jpg",
      },
    ],
  },
  {
    name: "Eco-Home",
    slug: "eco-home",
    prefix: "EH",
    minPrice: 250,
    maxPrice: 30000,
    groups: [
      {
        subcategory: "eco-home-kitchen",
        vendor: "purepantry",
        items: ["Bamboo cutting board set", "Reusable food storage wraps", "Glass storage container set", "Stainless steel lunch box", "Compostable dish brush", "Reusable cotton produce bags", "Bamboo utensil set", "Refillable soap dispenser", "Insulated water bottle", "Recycled glass drinking set"],
        image: "/home/component4-im1.jpg",
      },
      {
        subcategory: "eco-home-bags",
        vendor: "ecotextiles",
        items: ["Organic cotton market tote", "Recycled-fiber grocery bag", "Foldable shopping bag", "Reusable produce bag set", "Canvas lunch bag", "Upcycled fabric pouch", "Travel organizer pouch", "Everyday canvas backpack", "Insulated grocery carrier", "Reusable bottle sling"],
        image: "/home/component2-im3.jpg",
      },
      {
        subcategory: "eco-home-furniture",
        vendor: "ecotextiles",
        items: ["Reclaimed-wood side table", "Bamboo storage shelf", "Recycled-material desk organizer", "Compact bamboo desk", "Wooden entryway bench", "Bamboo bedside table", "Upcycled-wood wall shelf", "Recycled-plastic patio chair", "Flat-pack storage bench", "Bamboo floor lamp"],
        image: "/home/component2-im2.jpg",
      },
    ],
  },
  {
    name: "Personal Care",
    slug: "personal-care",
    prefix: "PC",
    minPrice: 100,
    maxPrice: 2500,
    groups: [
      {
        subcategory: "personal-care-oral-care",
        vendor: "purepantry",
        items: ["Bamboo toothbrush set", "Plant-based floss picks", "Refillable dental floss", "Toothpaste tablet refill", "Soft-bristle toothbrush", "Reusable tongue cleaner", "Fluoride toothpaste", "Interdental brush set", "Bamboo toothbrush travel case", "Manual toothbrush multipack"],
        image: "/home/component4-im4.jpg",
      },
    ],
  },
];

const hash = (value) =>
  [...value].reduce((acc, char) => ((acc * 31 + char.charCodeAt(0)) >>> 0), 7);

function createRows(catalog, categoryId, vendorIds, subcategoryIds) {
  return Array.from({ length: 1000 }, (_, zeroIndex) => {
    const index = zeroIndex + 1;
    const group = catalog.groups[zeroIndex % catalog.groups.length];
    const item = group.items[Math.floor(zeroIndex / catalog.groups.length) % group.items.length];
    const number = String(index).padStart(4, "0");
    const externalId = `${catalog.slug}-${number}`;
    const estimatedPrice =
      catalog.minPrice + (hash(externalId) % (catalog.maxPrice - catalog.minPrice + 1));

    return {
      product: {
        vendor_id: vendorIds.get(group.vendor),
        category_id: categoryId,
        subcategory_id: subcategoryIds.get(group.subcategory),
        title: `${item} - Demo ${catalog.prefix}-${number}`,
        slug: `synthetic-${catalog.slug}-${number}`,
        description: `Synthetic showcase listing for ${item.toLowerCase()}. This is not a supplier-confirmed product and is unavailable for purchase. Price is an estimated Bangladesh retail reference only.`,
        short_description: "Synthetic demo listing; not available for purchase.",
        price: estimatedPrice,
        sale_price: null,
        sku: `SYN-${catalog.prefix}-${number}`,
        unit: "1 unit",
        stock: 0,
        low_stock_threshold: 1,
        status: "active",
        tags: [catalog.slug, "synthetic", "demo", "estimated-price"],
        highlights: [
          "Synthetic demo listing",
          "Supplier not verified",
          "Out of stock; unavailable for purchase",
        ],
        rating: 0,
        review_count: 0,
        units_sold: 0,
        source_name: sourceName,
        source_url: null,
        source_license: sourceLicense,
        external_id: externalId,
        price_is_estimated: true,
        price_currency: "BDT",
        price_source_note: "Synthetic estimate for catalog display only; no supplier quote or verified stock.",
        is_demo: true,
      },
      image: group.image,
    };
  });
}

async function fetchRowsInPages(query, total) {
  const rows = [];
  for (let offset = 0; offset < total; offset += 1000) {
    const { data, error } = await query.range(offset, Math.min(offset + 999, total - 1));
    if (error) throw error;
    rows.push(...(data ?? []));
  }
  return rows;
}

async function main() {
  const categorySlugs = [
    ...new Set(catalogs.flatMap((catalog) => [catalog.slug, ...catalog.groups.map((group) => group.subcategory)])),
  ];
  const vendorSlugs = [...new Set(catalogs.flatMap((catalog) => catalog.groups.map((group) => group.vendor)))];
  const [
    { data: categoryRows, error: categoryError },
    { data: vendorRows, error: vendorError },
    { count: existingCount, error: existingCountError },
  ] = await Promise.all([
    supabase.from("categories").select("id,slug,parent_id").in("slug", categorySlugs),
    supabase.from("vendor_profiles").select("id,slug").in("slug", vendorSlugs),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("source_name", sourceName),
  ]);
  if (categoryError || vendorError || existingCountError) {
    throw new Error(categoryError?.message ?? vendorError?.message ?? existingCountError?.message);
  }

  const categories = new Map((categoryRows ?? []).map((row) => [row.slug, row]));
  const vendors = new Map((vendorRows ?? []).map((row) => [row.slug, row.id]));
  for (const catalog of catalogs) {
    const root = categories.get(catalog.slug);
    if (!root || root.parent_id !== null) throw new Error(`Missing root category: ${catalog.slug}`);
    for (const group of catalog.groups) {
      const subcategory = categories.get(group.subcategory);
      if (!subcategory || subcategory.parent_id !== root.id) {
        throw new Error(`Missing subcategory: ${group.subcategory}`);
      }
      if (!vendors.has(group.vendor)) throw new Error(`Missing vendor: ${group.vendor}`);
    }
  }

  const allRows = catalogs.flatMap((catalog) =>
    createRows(
      catalog,
      categories.get(catalog.slug).id,
      vendors,
      new Map((categoryRows ?? []).map((row) => [row.slug, row.id])),
    ),
  );
  if (allRows.length !== 3000 || new Set(allRows.map(({ product }) => product.external_id)).size !== 3000) {
    throw new Error("Generated catalog failed count or external-ID validation.");
  }
  if ((existingCount ?? 0) > allRows.length) {
    throw new Error("More synthetic rows already exist than this import expects; refusing to alter them.");
  }

  const existingRows = await fetchRowsInPages(
    supabase
      .from("products")
      .select("id,external_id")
      .eq("source_name", sourceName)
      .order("external_id"),
    existingCount ?? 0,
  );
  const idByExternal = new Map(existingRows.map((row) => [row.external_id, row.id]));
  const allowedExternalIds = new Set(allRows.map(({ product }) => product.external_id));
  if ([...idByExternal.keys()].some((externalId) => !allowedExternalIds.has(externalId))) {
    throw new Error("Unexpected synthetic product exists; refusing to alter it.");
  }

  const missingRows = allRows.filter(({ product }) => !idByExternal.has(product.external_id));
  console.log(`Resuming safely: ${idByExternal.size} products already inserted; ${missingRows.length} remain.`);
  for (let offset = 0; offset < missingRows.length; offset += 200) {
    const batch = missingRows.slice(offset, offset + 200);
    const { data, error } = await supabase
      .from("products")
      .insert(batch.map(({ product }) => product))
      .select("id,external_id");
    if (error) throw new Error(`Product insert failed at ${offset}: ${error.message}`);
    for (const row of data ?? []) idByExternal.set(row.external_id, row.id);
    console.log(`Inserted products ${Math.min(offset + batch.length, missingRows.length)}/${missingRows.length}`);
  }

  const productIds = [...idByExternal.values()];
  const productsWithImages = new Set();
  for (let offset = 0; offset < productIds.length; offset += 100) {
    const { data, error } = await supabase
      .from("product_images")
      .select("product_id")
      .in("product_id", productIds.slice(offset, offset + 100));
    if (error) throw new Error(`Could not inspect product images: ${error.message}`);
    for (const row of data ?? []) productsWithImages.add(row.product_id);
  }

  const missingImages = allRows.flatMap(({ product, image }) => {
    const productId = idByExternal.get(product.external_id);
    return productsWithImages.has(productId)
      ? []
      : [{ product_id: productId, url: image, sort_order: 0, is_primary: true }];
  });
  for (let offset = 0; offset < missingImages.length; offset += 500) {
    const { error } = await supabase.from("product_images").insert(missingImages.slice(offset, offset + 500));
    if (error) throw new Error(`Product image insert failed at ${offset}: ${error.message}`);
    console.log(`Inserted images ${Math.min(offset + 500, missingImages.length)}/${missingImages.length}`);
  }

  for (const catalog of catalogs) {
    const categoryId = categories.get(catalog.slug).id;
    const [{ count: products, error: productsError }, { count: unavailable, error: stockError }] =
      await Promise.all([
        supabase
          .from("products")
          .select("id", { count: "exact", head: true })
          .eq("source_name", sourceName)
          .eq("category_id", categoryId)
          .eq("status", "active")
          .eq("is_demo", true),
        supabase
          .from("products")
          .select("id", { count: "exact", head: true })
          .eq("source_name", sourceName)
          .eq("category_id", categoryId)
          .eq("stock", 0),
      ]);
    if (productsError || stockError) throw new Error(productsError?.message ?? stockError?.message);
    console.log(`${catalog.name}: ${products} active demo products; ${unavailable} unavailable for purchase`);
    if (products !== 1000 || unavailable !== 1000) throw new Error(`${catalog.name} verification failed.`);
  }

  const { count: imageCount, error: imageCountError } = await supabase
    .from("product_images")
    .select("id,products!inner(source_name)", { count: "exact", head: true })
    .eq("products.source_name", sourceName);
  if (imageCountError) throw new Error(`Could not verify image count: ${imageCountError.message}`);
  if (imageCount !== 3000) throw new Error(`Expected 3000 images, found ${imageCount}.`);
  console.log(`Verified ${idByExternal.size} synthetic products and ${imageCount} images.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
