import { NextResponse } from "next/server";
import {
  deleteProduct,
  deleteProductVariation,
  updateProduct,
  updateProductVariation,
} from "@/lib/action/products";
import {
  getProductById,
  getProductVariations,
} from "@/lib/api/woocommerce";
import { getProductDetail } from "@/lib/products";
import type { ProductUpdateInput, WooProductStatus } from "@/types";

const STATUSES = new Set<WooProductStatus>([
  "publish",
  "draft",
  "pending",
  "private",
]);

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = parseId((await params).id);

  if (id === null) {
    return NextResponse.json({ error: "Invalid product id." }, { status: 400 });
  }

  try {
    return NextResponse.json(await getProductDetail(id));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Product could not be loaded.",
      },
      { status: 502 },
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = parseId((await params).id);

  if (id === null) {
    return NextResponse.json({ error: "Invalid product id." }, { status: 400 });
  }

  let input: ProductUpdateInput;

  try {
    input = (await request.json()) as ProductUpdateInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (input.status && !STATUSES.has(input.status)) {
    return NextResponse.json(
      { error: "Invalid product status." },
      { status: 422 },
    );
  }

  if (
    input.stockQuantity !== undefined &&
    (!Number.isInteger(input.stockQuantity) || input.stockQuantity < 0)
  ) {
    return NextResponse.json(
      { error: "Stock quantity must be a whole number of zero or more." },
      { status: 422 },
    );
  }

  try {
    if (input.type) {
      const current = await getProductById(id);

      if (current.type === "variable" && input.type === "simple") {
        const variations = await getProductVariations(id);
        await Promise.all(
          variations.map((variation) =>
            deleteProductVariation(id, variation.id),
          ),
        );
        input.attributes = [];
      }
    }

    await updateProduct(id, input);

    if (input.status === "publish" && input.type !== "simple") {
      const variations = await getProductVariations(id).catch(() => []);
      const unpublished = variations.filter(
        (variation) => variation.status !== "publish",
      );
      if (unpublished.length > 0) {
        await Promise.all(
          unpublished.map((variation) =>
            updateProductVariation(id, variation.id, { status: "publish" }),
          ),
        );
      }
    }

    return NextResponse.json(await getProductDetail(id));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Product could not be updated.",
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
    return NextResponse.json({ error: "Invalid product id." }, { status: 400 });
  }

  try {
    await deleteProduct(id);
    return NextResponse.json({ id });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Product could not be deleted.",
      },
      { status: 502 },
    );
  }
}