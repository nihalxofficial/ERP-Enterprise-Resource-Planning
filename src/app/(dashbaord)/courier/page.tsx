import { Suspense } from "react";
import { connection } from "next/server";
import CourierBookingsView from "@/components/courier/CourierBookingsView";
import CourierSkeleton from "@/components/courier/CourierSkeleton";
import {
  getCourierBookingsData,
  normalizeCourierFilter,
} from "@/lib/courier";
import type { CourierBookingsPageData } from "@/types";

type SearchParams = Promise<{
  state?: string | string[];
  page?: string | string[];
}>;

async function CourierContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  const params = await searchParams;
  const rawState = Array.isArray(params.state) ? params.state[0] : params.state;
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const filter = normalizeCourierFilter(rawState);
  const pageNum = Number(rawPage);
  const page = Number.isFinite(pageNum) && pageNum > 0 ? Math.floor(pageNum) : 1;

  let data: CourierBookingsPageData | null = null;
  let errorMessage = "";

  try {
    data = await getCourierBookingsData(filter, page);
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "Check the SteadFast API keys and try again.";
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-rose-200/80 bg-white/90 p-6 soft-card">
        <h1 className="text-lg font-bold text-slate-900">
          Courier bookings could not be loaded
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          {errorMessage}
        </p>
      </div>
    );
  }

  return <CourierBookingsView key={`${filter}|${page}`} initialData={data} />;
}

export default function CourierPage(props: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<CourierSkeleton />}>
      <CourierContent searchParams={props.searchParams} />
    </Suspense>
  );
}
