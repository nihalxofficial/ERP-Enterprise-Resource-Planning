"use client";
import ExportCsvButton from "@/components/ui/ExportCsvButton";
import { exportAccountsOverviewCsv } from "@/lib/action/exports";
export default function AccountsOverviewExportButton({ range }: { range: string }) {
  return (
    <ExportCsvButton
      filename={
        "accounts-overview-" +
        range +
        "-" +
        new Date().toISOString().slice(0, 10) +
        ".csv"
      }
      onExport={() => exportAccountsOverviewCsv(range)}
    />
  );
}
