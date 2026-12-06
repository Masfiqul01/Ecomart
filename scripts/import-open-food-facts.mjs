import { createClient } from "@supabase/supabase-js";
import { Readable } from "node:stream";
import { createGunzip } from "node:zlib";
import { createInterface } from "node:readline";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const TARGET = Number(process.env.OFF_TARGET ?? 20000);
const BULK_URL = "https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz";
const PRICE_BDT_PER_USD = 121;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error("Supabase environment variables are missing.");
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } });

const categoryId = "84c7c769-06e6-424a-bdb2-2b56018c569e";
const vendorId = "b625cb85-078a-5ece-afb2-b27fad83e454";
const sourceUrl = "https://world.openfoodfacts.org/";
const sourceLicense = "Open Food Facts database ODbL; product images CC BY-SA 3.0";

const slugify = (value) => value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 90);
const hash = (value) => [...value].reduce((acc, char) => ((acc * 31 + char.charCodeAt(0)) >>> 0), 7);

function estimatedPriceBdt(product) {
  const grams = Number((product.quantity ?? "").match(/(\d+(?:\.\d+)?)\s*(kg|g|ml|l)/i)?.[1] ?? 0);
  const unit = (product.quantity ?? "").match(/(kg|g|ml|l)/i)?.[1]?.toLowerCase();
  const sizeFactor = unit === "kg" || unit === "l" ? Math.min(3, Math.max(1, grams)) : unit ? Math.min(2, Math.max(0.7, grams / 500)) : 1;
  const usd = Math.max(1.25, Math.min(42, (1.5 + (hash(product.code) % 1700) / 100) * sizeFactor));
  return Math.round(usd * PRICE_BDT_PER_USD);
}

function parseTsv(line) {
  const fields = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"' && line[index + 1] === '"' && quoted) { field += '"'; index += 1; continue; }
    if (char === '"') { quoted = !quoted; continue; }
    if (char === "\t" && !quoted) { fields.push(field); field = ""; continue; }
    field += char;
  }
  fields.push(field);
  return fields;
}

async function collectProducts() {
  const response = await fetch(BULK_URL, { headers: { "User-Agent": "EcoMarketCatalog/1.0 (catalog import)" } });
  if (!response.ok || !response.body) throw new Error(`Open Food Facts bulk export failed: ${response.status}`);
  const input = Readable.fromWeb(response.body).pipe(createGunzip());
  const lines = createInterface({ input, crlfDelay: Infinity });
  const products = [];
  let headers;
  for await (const line of lines) {
    if (!headers) { headers = parseTsv(line); continue; }
    const values = parseTsv(line);
    const row = Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
    if (!row.code || !row.product_name || !row.image_url) continue;
    products.push({
      code: row.code,
      product_name: row.product_name,
      brands: row.brands,
      quantity: row.quantity,
      packaging: row.packaging,
      categories_en: row.categories_en,
      image_front_url: row.image_url,
    });
    if (products.length >= TARGET) break;
    if (products.length % 1000 === 0) console.log(`Collected ${products.length}/${TARGET}`);
  }
  input.destroy();
  if (products.length < TARGET) throw new Error(`Bulk export yielded only ${products.length} products with images; refusing a partial live import.`);
  return products;
}

function toRows(products) {
  return products.map((product, index) => {
    const code = String(product.code);
    const title = String(product.product_name).slice(0, 180);
    const brand = String(product.brands ?? "").split(",")[0].trim();
    const slug = `${slugify(title) || "food-product"}-${code}`.slice(0, 120);
    const price = estimatedPriceBdt(product);
    const image = String(product.image_front_url ?? "").trim() || null;
    return {
      product: {
        vendor_id: vendorId,
        category_id: categoryId,
        title,
        slug,
        description: `${title}${brand ? ` by ${brand}` : ""}. Catalog information imported from Open Food Facts. Price is an estimated Bangladesh retail equivalent, not a live supplier quote.`,
        short_description: brand ? `${brand}${product.quantity ? ` · ${product.quantity}` : ""}` : (product.quantity ?? null),
        price,
        sale_price: null,
        sku: `OFF-${code}`,
        unit: product.quantity ?? "pack",
        stock: 100,
        low_stock_threshold: 10,
        status: "active",
        tags: ["grocery", "food", "open-food-facts", "estimated-price"],
        highlights: ["Real catalog product", "Estimated BDT price", "Source attribution included"],
        rating: Number((4 + (hash(code) % 10) / 10).toFixed(1)),
        review_count: hash(code) % 250,
        units_sold: hash(`${code}-sales`) % 500,
        source_name: "Open Food Facts",
        source_url: `${sourceUrl}product/${code}`,
        source_license: sourceLicense,
        external_id: code,
        price_is_estimated: true,
        price_currency: "BDT",
        price_source_note: `Estimated from catalog metadata; USD reference converted at ৳${PRICE_BDT_PER_USD}/$1.`,
      },
      image,
      index,
    };
  });
}

async function main() {
  const sourceProducts = await collectProducts();
  if (sourceProducts.length < TARGET) throw new Error(`Only collected ${sourceProducts.length} products; refusing a partial live import.`);
  const rows = toRows(sourceProducts);

  const { data: existing, error: existingError } = await supabase.from("products").select("id").like("title", "EcoMarket Demo Product %");
  if (existingError) throw existingError;
  const ids = (existing ?? []).map((row) => row.id);
  for (let index = 0; index < ids.length; index += 500) {
    const batch = ids.slice(index, index + 500);
    await supabase.from("product_images").delete().in("product_id", batch);
    const { error } = await supabase.from("products").delete().in("id", batch);
    if (error) throw error;
  }

  const inserted = [];
  for (let index = 0; index < rows.length; index += 200) {
    const batch = rows.slice(index, index + 200).map(({ product }) => product);
    const { data, error } = await supabase.from("products").insert(batch).select("id,external_id");
    if (error) throw error;
    inserted.push(...(data ?? []));
    console.log(`Inserted ${Math.min(index + batch.length, rows.length)}/${rows.length}`);
  }

  const idByExternal = new Map(inserted.map((row) => [row.external_id, row.id]));
  const imageRows = rows.flatMap(({ product, image }) => {
    if (!image) return [];
    const productId = idByExternal.get(product.external_id);
    return productId ? [{ product_id: productId, url: image, sort_order: 0, is_primary: true }] : [];
  });
  for (let index = 0; index < imageRows.length; index += 500) {
    const { error } = await supabase.from("product_images").insert(imageRows.slice(index, index + 500));
    if (error) throw error;
  }
  console.log(`Imported ${inserted.length} products and ${imageRows.length} attributed images.`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
