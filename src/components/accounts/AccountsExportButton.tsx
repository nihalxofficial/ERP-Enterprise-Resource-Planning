"use client";
import ExportCsvButton from "@/components/ui/ExportCsvButton";
import { exportAccountsPayoutsCsv } from "@/lib/action/exports";
export default function AccountsExportButton({ range }: { range: string }) {
  return (
    <ExportCsvButton
      filename={`settlements-${new Date().toISOString().slice(0, 10)}.csv`}
      onExport={() => exportAccountsPayoutsCsv(range)}
    />
  );
}
