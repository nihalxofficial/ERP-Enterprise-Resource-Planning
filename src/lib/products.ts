import {
  getProductById,
  getProductsPage,
  getProductVariations,
} from "@/lib/api/products";
import { getOrdersPage } from "@/lib/api/orders";
import { getCurrencyDisplay } from "@/lib/config/env";
import { LOW_STOCK_FALLBACK } from "@/lib/product-options";
import type {
  ProductDetail,
  ProductListItem,
  ProductListFilters,
  ProductSortKey,
  ProductStats,
  ProductsPageData,
  ProductStockFilter,
  ProductTypeFilter,
  WooProduct,
  WooProductStatus,
  WooProductType,
} from "@/types";

const PER_PAGE = 20;
const LOW_STOCK_SCAN_PAGES = 10;
const LOW_STOCK_SCAN_MAX = LOW_STOCK_SCAN_PAGES * 100;

const SORT_MAP: Record<
  ProductSortKey,
  { orderby: "date" | "title" | "price"; order: "asc" | "desc" }
> = {
  "date-desc": { orderby: "date", order: "desc" },
  "date-asc": { orderby: "date", order: "asc" },
  "name-asc": { orderby: "title", order: "asc" },
  "name-desc": { orderby: "title", order: "desc" },
  "price-asc": { orderby: "price", order: "asc" },
  "price-desc": { orderby: "price", order: "desc" },
};

const STOCK_FILTERS: ProductStockFilter[] = [
  "all",
  "instock",
  "low",
  "outofstock",
];
const TYPE_FILTERS: ProductTypeFilter[] = ["all", "simple", "variable"];

function toNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function isLowStock(product: WooProduct): boolean {
  if (!product.manage_stock) {
    return false;
  }

  const quantity = toNumber(product.stock_quantity);
  if (quantity <= 0) {
    return false;
  }

  const parsedThreshold = Number(product.low_stock_amount);
  const threshold =
    Number.isFinite(parsedThreshold) && parsedThreshold > 0
      ? parsedThreshold
      : LOW_STOCK_FALLBACK;

  return quantity <= threshold;
}

function productAttributes(product: WooProduct): string[] {
  return (product.attributes ?? [])
    .filter((attribute) => (attribute.options ?? []).length > 0)
    .map((attribute) => `${attribute.name}: ${attribute.options.join(", ")}`);
}

function mapProductListItem(
  product: WooProduct,
  fallbackPrice = 0,
): ProductListItem {
  const type: WooProductType = product.type ?? "simple";
  const rawPrice = toNumber(product.price || product.regular_price);

  return {
    id: product.id,
    name: product.name ?? `Product #${product.id}`,
    sku: product.sku ?? "",
    type,
    status: (product.status ?? "publish") as WooProductStatus,
    price: rawPrice > 0 ? rawPrice : fallbackPrice,
    stockQuantity:
      product.stock_quantity === null || product.stock_quantity === undefined
        ? null
        : toNumber(product.stock_quantity),
    stockStatus: product.stock_status ?? "instock",
    manageStock: Boolean(product.manage_stock),
    lowStockAmount:
      product.low_stock_amount === null ||
      product.low_stock_amount === undefined
        ? null
        : toNumber(product.low_stock_amount),
    attributes: productAttributes(product),
    variationCount: product.variations?.length ?? 0,
    image: product.images?.[0]?.src ?? "",
    dateCreated: product.date_created ?? "",
  };
}

function sortItems(
  items: ProductListItem[],
  sort: ProductSortKey,
): ProductListItem[] {
  const sorted = [...items];

  sorted.sort((a, b) => {
    if (sort === "name-asc") return a.name.localeCompare(b.name);
    if (sort === "name-desc") return b.name.localeCompare(a.name);
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;

    const aTime = new Date(a.dateCreated).getTime();
    const bTime = new Date(b.dateCreated).getTime();
    return sort === "date-asc" ? aTime - bTime : bTime - aTime;
  });

  return sorted;
}

export function normalizeProductFilters(
  params: Record<string, string | string[] | undefined>,
): ProductListFilters {
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;
  const pageRaw = Number(first(params.page));
  const sortRaw = first(params.sort);

  return {
    q: (first(params.q) ?? "").trim().slice(0, 100),
    page:
      Number.isFinite(pageRaw) && pageRaw > 0
        ? Math.min(Math.floor(pageRaw), 999)
        : 1,
    stock: STOCK_FILTERS.includes(first(params.stock) as ProductStockFilter)
      ? (first(params.stock) as ProductStockFilter)
      : "all",
    type: TYPE_FILTERS.includes(first(params.type) as ProductTypeFilter)
      ? (first(params.type) as ProductTypeFilter)
      : "all",
    sort:
      sortRaw && sortRaw in SORT_MAP
        ? (sortRaw as ProductSortKey)
        : "date-desc",
  };
}

async function countProducts(
  stockStatus?: "instock" | "outofstock",
  productType?: "simple" | "variable",
): Promise<number> {
  const result = await getProductsPage({
    page: 1,
    perPage: 1,
    stockStatus,
    productType,
    orderby: "date",
    order: "desc",
  });

  return result.total;
}

async function getLowStockProducts(
  search: string,
  productType?: "simple" | "variable",
): Promise<{ products: WooProduct[]; truncated: boolean }> {
  const perPage = 100;
  const products: WooProduct[] = [];
  let truncated = false;

  for (let page = 1; page <= LOW_STOCK_SCAN_PAGES; page += 1) {
    const result = await getProductsPage({
      page,
      perPage,
      search: search || undefined,
      stockStatus: "instock",
      productType,
      orderby: "date",
      order: "desc",
    });

    products.push(...result.products);

    if (result.products.length < perPage) {
      break;
    }

    if (page === LOW_STOCK_SCAN_PAGES && result.total > LOW_STOCK_SCAN_MAX) {
      truncated = true;
    }
  }

  return { products: products.filter(isLowStock), truncated };
}

async function resolveVariableFallbackPrices(
  products: WooProduct[],
): Promise<Map<number, number>> {
  const targets = products.filter(
    (product) =>
      product.type === "variable" &&
      toNumber(product.price || product.regular_price) === 0,
  );

  const map = new Map<number, number>();
  if (targets.length === 0) return map;

  await Promise.all(
    targets.map(async (product) => {
      try {
        const variations = await getProductVariations(product.id);
        const prices = variations
          .map((variation) => toNumber(variation.price || variation.regular_price))
          .filter((price) => price > 0);
        if (prices.length > 0) {
          map.set(product.id, Math.min(...prices));
        }
      } catch {
        // Keep 0 if variations cannot be loaded.
      }
    }),
  );

  return map;
}

export async function getProductsPageData(
  filters: ProductListFilters,
): Promise<ProductsPageData> {
  const warnings: string[] = [];
  const sort = SORT_MAP[filters.sort];
  const { currencySymbol } = getCurrencyDisplay();

  const [totalResult, inStockResult, outOfStockResult, variableResult] =
    await Promise.allSettled([
      countProducts(),
      countProducts("instock"),
      countProducts("outofstock"),
      countProducts(undefined, "variable"),
    ]);

  if (
    [totalResult, inStockResult, outOfStockResult, variableResult].some(
      (result) => result.status === "rejected",
    )
  ) {
    warnings.push("Some product counts could not be loaded.");
  }

  const stats: ProductStats = {
    total: totalResult.status === "fulfilled" ? totalResult.value : 0,
    inStock: inStockResult.status === "fulfilled" ? inStockResult.value : 0,
    outOfStock:
      outOfStockResult.status === "fulfilled" ? outOfStockResult.value : 0,
    variable: variableResult.status === "fulfilled" ? variableResult.value : 0,
  };

  if (filters.stock === "low") {
    const result = await getLowStockProducts(
      filters.q,
      filters.type === "all" ? undefined : filters.type,
    );

    if (result.truncated) {
      warnings.push(
        `Low stock results cover the first ${LOW_STOCK_SCAN_MAX} in-stock products only.`,
      );
    }

    const fallbackPrices = await resolveVariableFallbackPrices(result.products);
    const items = sortItems(
      result.products.map((product) =>
        mapProductListItem(product, fallbackPrices.get(product.id) ?? 0),
      ),
      filters.sort,
    );
    const totalResults = items.length;
    const totalPages = Math.max(1, Math.ceil(totalResults / PER_PAGE));
    const page = Math.min(filters.page, totalPages);
    const start = (page - 1) * PER_PAGE;

    return {
      products: items.slice(start, start + PER_PAGE),
      filters: { ...filters, page },
      page,
      perPage: PER_PAGE,
      totalPages,
      totalResults,
      stats,
      currencySymbol,
      warnings,
    };
  }

  const result = await getProductsPage({
    page: filters.page,
    perPage: PER_PAGE,
    search: filters.q || undefined,
    stockStatus:
      filters.stock === "instock"
        ? "instock"
        : filters.stock === "outofstock"
          ? "outofstock"
          : undefined,
    productType: filters.type === "all" ? undefined : filters.type,
    orderby: sort.orderby,
    order: sort.order,
  });

  const fallbackPrices = await resolveVariableFallbackPrices(result.products);

  return {
    products: result.products.map((product) =>
      mapProductListItem(product, fallbackPrices.get(product.id) ?? 0),
    ),
    filters,
    page: filters.page,
    perPage: PER_PAGE,
    totalPages: result.totalPages,
    totalResults: result.total,
    stats,
    currencySymbol,
    warnings,
  };
}

export async function getProductDetail(id: number): Promise<ProductDetail> {
  const [product, variations] = await Promise.all([
    getProductById(id),
    getProductVariations(id).catch(() => []),
  ]);

  return {
    ...mapProductListItem(product),
    description: product.description ?? "",
    regularPrice: toNumber(product.regular_price),
    salePrice: toNumber(product.sale_price),
    categories: (product.categories ?? [])
      .map((category) => category.name)
      .filter((name): name is string => Boolean(name)),
    categoryIds: (product.categories ?? []).map((category) => category.id),
    attributeOptions: (product.attributes ?? [])
      .filter((attribute) => (attribute.options ?? []).length > 0)
      .map((attribute) => ({
        name: attribute.name,
        options: attribute.options,
      })),
    variations,
  };
}

export interface ReturnRestockRow {
  orderId: number;
  orderNumber: string;
  customerName: string;
  status: string;
  dateCreated: string;
  items: Array<{
    productId: number;
    variationId?: number;
    name: string;
    quantity: number;
  }>;
  totalUnits: number;
}

export async function getReturnRestockCandidates(): Promise<
  ReturnRestockRow[]
> {
  const { orders } = await getOrdersPage({
    page: 1,
    perPage: 50,
    status: "cancelled",
  });

  return orders
    .map((order) => {
      const items = (order.line_items ?? [])
        .filter((item) => item.product_id > 0 && (Number(item.quantity) || 0) > 0)
        .map((item) => ({
          productId: item.product_id,
          variationId:
            item.variation_id && item.variation_id > 0
              ? item.variation_id
              : undefined,
          name: item.name ?? `Product #${item.product_id}`,
          quantity: Number(item.quantity) || 0,
        }));

      const customerName =
        [order.billing?.first_name, order.billing?.last_name]
          .filter(Boolean)
          .join(" ")
          .trim() || "Guest";

      return {
        orderId: order.id,
        orderNumber: order.number || String(order.id),
        customerName,
        status: order.status,
        dateCreated: order.date_created,
        items,
        totalUnits: items.reduce((sum, item) => sum + item.quantity, 0),
      };
    })
    .filter((row) => row.items.length > 0);
}


