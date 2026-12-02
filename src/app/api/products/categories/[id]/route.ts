import { NextResponse } from "next/server";
import {
  deleteProductCategory,
  updateProductCategory,
} from "@/lib/api/woocommerce";
import type { ProductCategoryUpdateInput } from "@/types";

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = parseId((await params).id);
  if (id === null) {
    return NextResponse.json({ error: "Invalid category id." }, { status: 400 });
  }

  let input: ProductCategoryUpdateInput;
  try {
    input = (await request.json()) as ProductCategoryUpdateInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (input.name !== undefined && !input.name.trim()) {
    return NextResponse.json(
      { error: "Category name cannot be empty." },
      { status: 422 },
    );
  }

  try {
    return NextResponse.json(await updateProductCategory(id, input));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Category could not be updated.",
      },
      { status: 502 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = parseId((await params).id);
  if (id === null) {
    return NextResponse.json({ error: "Invalid category id." }, { status: 400 });
  }

  try {
    return NextResponse.json(await deleteProductCategory(id));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Category could not be deleted.",
      },
      { status: 502 },
    );
  }
}
