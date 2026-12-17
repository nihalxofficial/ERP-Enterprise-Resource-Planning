import QRCode from "qrcode";
import type { CourierBookingRow } from "@/types";
import type { AppSettings } from "@/lib/settings/app-settings";

// Courier label printing: one label per PDF page (browser print -> Save as
// PDF), styled after the real SteadFast label. Barcode is Code 128 (set B)
// generated here as SVG; QR comes from the small `qrcode` package.

export interface CourierLabelStore {
  name: string;
  slogan: string;
  phone: string;
  address: string;
}

export function labelStoreFromSettings(settings: AppSettings): CourierLabelStore {
  return {
    name: settings.appName,
    slogan: settings.slogan,
    phone: settings.phone,
    address: settings.address,
  };
}

// Code 128 bar/space width patterns, values 0-106.
const CODE128_PATTERNS =
  "212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 " +
  "221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 " +
  "221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 " +
  "212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 " +
  "231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 " +
  "231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 " +
  "314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 " +
  "112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 " +
  "111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 " +
  "214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 " +
  "114131 311141 411131 211412 211214 211232 2331112";

export function code128Svg(value: string, height = 56): string {
  const patterns = CODE128_PATTERNS.split(" ");
  const codes: number[] = [104]; // Start B
  for (const char of value) {
    const code = char.charCodeAt(0) - 32;
    codes.push(code >= 0 && code <= 94 ? code : 0);
  }
  let checksum = codes[0];
  codes.slice(1).forEach((code, index) => {
    checksum += code * (index + 1);
  });
  codes.push(checksum % 103, 106); // checksum + stop

  let x = 0;
  let bars = "";
  for (const code of codes) {
    const pattern = patterns[code];
    for (let i = 0; i < pattern.length; i += 1) {
      const width = Number(pattern[i]);
      if (i % 2 === 0) {
        bars += `<rect x="${x}" y="0" width="${width}" height="${height}"/>`;
      }
      x += width;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x} ${height}" preserveAspectRatio="none" style="width:100%;height:${height}px;display:block"><g fill="#000">${bars}</g></svg>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function row(label: string, value: string, bold = false): string {
  if (!value) return "";
  return `<tr><td class="k">${label}</td><td class="v${bold ? " b" : ""}">${escapeHtml(value)}</td></tr>`;
}

async function labelHtml(
  booking: CourierBookingRow,
  store: CourierLabelStore,
  currencySymbol: string,
  printedAt: string,
): Promise<string> {
  const barcodeValue = booking.consignmentId || booking.trackingCode || booking.invoice;
  const qr = await QRCode.toString(barcodeValue || booking.invoice, {
    type: "svg",
    margin: 0,
    width: 96,
  }).catch(() => "");
  const cod = `${currencySymbol} ${booking.codAmount.toLocaleString("en-US")}`;
  const productName = (booking.productName ?? "").trim();
  const size = (booking.size ?? "").trim();
  return `<section class="label">
  <header>
    <div class="store">${escapeHtml(store.name)}${store.slogan ? `<small>${escapeHtml(store.slogan)}</small>` : ""}</div>
    <div class="merchant">${store.phone ? `Phone: ${escapeHtml(store.phone)}<br>` : ""}${store.address ? escapeHtml(store.address) : ""}</div>
  </header>
  ${productName ? `<div class="item">${escapeHtml(productName)}</div>` : ""}
  <div class="barcode">${code128Svg(barcodeValue, 30)}<div class="barcode-text">${escapeHtml(barcodeValue)}</div></div>
  <div class="main">
    <div class="qr">${qr}</div>
    <table>
      ${row("INVOICE", booking.invoice, true)}
      ${row("SF-ID", booking.consignmentId)}
      ${row("TRACKING", booking.trackingCode)}
      ${row("ORDER", booking.orderId ? `#${booking.orderId}` : "")}
      ${row("SIZE", size)}
    </table>
  </div>
  <table class="customer">
    ${row("NAME", booking.recipientName, true)}
    ${row("PHONE", booking.recipientPhone, true)}
    ${row("ADDRESS", booking.recipientAddress)}
    ${row("NOTE", booking.note ?? "")}
  </table>
  <div class="cod"><span>${booking.codAmount > 0 ? "CASH ON DELIVERY" : "PAID / NO COD"}</span><strong>${cod}</strong></div>
  <footer>Printed: ${escapeHtml(printedAt)}<span>${escapeHtml(store.name)}</span></footer>
</section>`;
}

export async function printCourierLabels(
  bookings: CourierBookingRow[],
  store: CourierLabelStore,
  currencySymbol: string,
): Promise<void> {
  const printedAt = new Date().toLocaleString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  const labels = await Promise.all(
    bookings.map((booking) => labelHtml(booking, store, currencySymbol, printedAt)),
  );
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    throw new Error("Popup blocked. Allow popups to print labels.");
  }
  printWindow.document.write(`<!doctype html><html><head><title>Courier Labels (${bookings.length})</title><style>
    @page { size: 3in 3in; margin: 2mm; }
    * { box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; }
    body { margin: 0; color: #111; }
    .label { width: 72.2mm; height: 72.2mm; page-break-after: always; break-after: page; padding: 1.4mm; border: 1px solid #ccc; display: flex; flex-direction: column; overflow: hidden; }
    .label:last-child { page-break-after: auto; break-after: auto; }
    header { display: flex; justify-content: space-between; gap: 2mm; border-bottom: 1.2px solid #111; padding-bottom: 0.8mm; }
    .store { font-size: 13px; font-weight: 800; line-height: 1.05; }
    .store small { display: block; font-size: 7px; font-weight: 600; color: #444; letter-spacing: .2px; }
    .merchant { font-size: 7px; text-align: right; color: #333; line-height: 1.15; max-width: 34mm; overflow: hidden; }
    .item { margin-top: 0.7mm; font-size: 8.5px; font-weight: 700; line-height: 1.1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .barcode { margin: 1.2mm 0 0.4mm; }
    .barcode-text { text-align: center; font-size: 9px; letter-spacing: 1.5px; font-weight: 700; margin-top: .3mm; }
    .main { display: flex; gap: 2mm; align-items: flex-start; margin-top: 0.8mm; }
    .qr svg { width: 15.5mm; height: 15.5mm; }
    table { border-collapse: collapse; font-size: 8.5px; }
    td { padding: 0.35mm 1mm 0.35mm 0; vertical-align: top; line-height: 1.15; }
    .k { font-size: 7px; font-weight: 700; color: #555; letter-spacing: .2px; white-space: nowrap; }
    .v { font-weight: 600; }
    .b { font-weight: 800; font-size: 9.5px; }
    .customer { margin-top: 1.2mm; border-top: 0.8px solid #ccc; width: 100%; table-layout: fixed; }
    .customer .k { width: 13mm; }
    .customer td { padding: 0.25mm 1mm 0.25mm 0; }
    .customer .v { font-size: 8px; }
    .cod { margin-top: auto; border: 1.2px solid #111; display: flex; justify-content: space-between; align-items: center; padding: 1mm 2mm; }
    .cod span { font-size: 7px; font-weight: 700; letter-spacing: .4px; }
    .cod strong { font-size: 15px; }
    footer { display: flex; justify-content: space-between; gap: 2mm; font-size: 6.5px; color: #555; margin-top: 0.9mm; }
    footer span { font-weight: 700; color: #333; }
    @media screen { body { background: #eee; } .label { background: #fff; margin: 6mm auto; } }
  </style></head><body>${labels.join("")}<script>window.onload=()=>window.print()<\/script></body></html>`);
  printWindow.document.close();
}
