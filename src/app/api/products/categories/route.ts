import { NextResponse } from "next/server";
import { createProductCategory } from "@/lib/action/products";
import { getProductCategories } from "@/lib/api/woocommerce";
import type { ProductCategoryCreateInput } from "@/types";

export async function GET() {
  try {
    return NextResponse.json(await getProductCategories());
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Categories could not be loaded.",
      },
      { status: 502 },
    );
  }
}

export async function POST(request: Request) {
  let input: ProductCategoryCreateInput;

  try {
    input = (await request.json()) as ProductCategoryCreateInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!input.name?.trim()) {
    return NextResponse.json(
      { error: "Category name is required." },
      { status: 422 },
    );
  }

  try {
    return NextResponse.json(await createProductCategory(input), { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Category could not be created.",
      },
      { status: 502 },
    );
  }
}
