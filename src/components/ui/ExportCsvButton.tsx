"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import { downloadCsv } from "@/lib/download-csv";
import { getErrorMessage } from "@/lib/core/errors";

export default function ExportCsvButton({
  onExport,
  filename,
  disabled = false,
}: {
  onExport: () => Promise<string>;
  filename: string;
  disabled?: boolean;
}) {
  const [exporting, setExporting] = useState(false);

  const run = async () => {
    setExporting(true);
    try {
      const csv = await onExport();
      downloadCsv(filename, csv);
      toast.success("Filtered rows exported.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Export failed."));
    } finally {
      setExporting(false);
    }
  };

  return (
    <Button
      variant="secondary"
      disabled={disabled || exporting}
      onClick={run}
    >
      <Download className="h-3.5 w-3.5" />
      {exporting ? "Exporting…" : "Export CSV"}
    </Button>
  );
}
