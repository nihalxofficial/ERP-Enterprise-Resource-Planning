import { NextResponse } from "next/server";
import {
  getCustomersPageData,
  normalizeCustomerFilters,
} from "@/lib/customers";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const filters = normalizeCustomerFilters({
    q: params.get("q") ?? undefined,
    page: params.get("page") ?? undefined,
    filter: params.get("filter") ?? undefined,
    sort: params.get("sort") ?? undefined,
  });

  try {
    return NextResponse.json(await getCustomersPageData(filters));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Customers could not be loaded.",
      },
      { status: 502 },
    );
  }
}
