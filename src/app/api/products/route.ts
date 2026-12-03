import { NextResponse } from "next/server";
import { createProduct } from "@/lib/action/products";
import {
  getProductsPageData,
  normalizeProductFilters,
} from "@/lib/products";
import type { ProductCreateInput, WooProductStatus } from "@/types";

const STATUSES = new Set<WooProductStatus>([
  "publish",
  "draft",
  "pending",
  "private",
]);

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const filters = normalizeProductFilters({
    q: params.get("q") ?? undefined,
    page: params.get("page") ?? undefined,
    stock: params.get("stock") ?? undefined,
    type: params.get("type") ?? undefined,
    sort: params.get("sort") ?? undefined,
  });

  try {
    return NextResponse.json(await getProductsPageData(filters));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Products could not be loaded.",
      },
      { status: 502 },
    );
  }
}

export async function POST(request: Request) {
  let input: ProductCreateInput;

  try {
    input = (await request.json()) as ProductCreateInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!input.name?.trim()) {
    return NextResponse.json(
      { error: "Product name is required." },
      { status: 422 },
    );
  }

  if (input.type !== "simple" && input.type !== "variable") {
    return NextResponse.json(
      { error: "Product type must be simple or variable." },
      { status: 422 },
    );
  }

  if (!STATUSES.has(input.status)) {
    return NextResponse.json(
      { error: "Invalid product status." },
      { status: 422 },
    );
  }

  if (!input.regularPrice?.trim()) {
    return NextResponse.json(
      { error: "Regular price is required." },
      { status: 422 },
    );
  }

  if (
    input.manageStock &&
    input.type === "simple" &&
    (!Number.isInteger(input.stockQuantity) ||
      Number(input.stockQuantity) < 0)
  ) {
    return NextResponse.json(
      { error: "Stock quantity must be a whole number of zero or more." },
      { status: 422 },
    );
  }

  if (input.type === "variable") {
    const attributes = input.attributes ?? [];
    const variants = input.variants ?? [];

    if (
      attributes.length === 0 ||
      attributes.some(
        (attribute) =>
          !attribute.name?.trim() || (attribute.options ?? []).length === 0,
      )
    ) {
      return NextResponse.json(
        { error: "Variable products need at least one attribute with options." },
        { status: 422 },
      );
    }

    if (variants.length === 0 || variants.length > 100) {
      return NextResponse.json(
        { error: "Variable products need between 1 and 100 variations." },
        { status: 422 },
      );
    }
  }

  try {
    return NextResponse.json(await createProduct(input), { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Product could not be created.",
      },
      { status: 502 },
    );
  }
}