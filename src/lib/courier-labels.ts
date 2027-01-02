import QRCode from "qrcode";
import type { CourierBookingRow } from "@/types";
import type { AppSettings } from "@/lib/settings/app-settings";
import { normalizeSize } from "@/lib/size";

// UPDATE 2: Every parcel prints on EXACTLY ONE 3in x 3in label (@page 3in 3in).
// Barcode and QR sizes never shrink so they remain scannable. An inline
// auto-fit script measures the real rendered height before window.print() and
// progressively shrinks item lines and address/text spacing step by step, only
// truncating long product names — never size, qty, phone, address, or COD.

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

export function code128Svg(value: string, height = 30): string {
  const patterns = CODE128_PATTERNS.split(" ");
  const codes: number[] = [104];
  for (const char of value) {
    const code = char.charCodeAt(0) - 32;
    codes.push(code >= 0 && code <= 94 ? code : 0);
  }
  let checksum = codes[0];
  codes.slice(1).forEach((code, index) => {
    checksum += code * (index + 1);
  });
  codes.push(checksum % 103, 106);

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

function row(label: string, value: string, cls = ""): string {
  if (!value) return "";
  return `<tr class="${cls}"><td class="k">${label}</td><td class="v">${escapeHtml(value)}</td></tr>`;
}

function formatCodBlock(
  booking: CourierBookingRow,
  currencySymbol: string,
): { label: string; value: string } {
  if (booking.codKnown === false) {
    return { label: "COD AMOUNT", value: "UNKNOWN" };
  }
  if (booking.codAmount > 0) {
    return {
      label: "CASH ON DELIVERY",
      value: `${currencySymbol} ${booking.codAmount.toLocaleString("en-US")}`,
    };
  }
  return {
    label: "PAID / NO COD",
    value: `${currencySymbol} 0`,
  };
}

function itemsListHtml(booking: CourierBookingRow): string {
  const structured = (booking.items ?? []).filter((item) => item.quantity > 0);
  if (structured.length > 0) {
    return `<div class="items">${structured
      .map((item) => {
        const size = normalizeSize(item.size);
        return `<div class="item-line"><span class="p-name">${escapeHtml(item.name)}</span>${
          size ? `<span class="p-size">${escapeHtml(size)}</span>` : ""
        }<span class="p-qty">×${item.quantity}</span></div>`;
      })
      .join("")}</div>`;
  }
  const productName = (booking.productName ?? "").trim();
  const size = normalizeSize(booking.size);
  if (!productName && !size) return "";
  return `<div class="items"><div class="item-line"><span class="p-name">${escapeHtml(
    productName || "Item",
  )}</span>${size ? `<span class="p-size">${escapeHtml(size)}</span>` : ""}</div></div>`;
}

export async function buildCourierLabelHtml(
  booking: CourierBookingRow,
  store: CourierLabelStore,
  currencySymbol: string,
  printedAt: string,
): Promise<string> {
  const barcodeValue =
    booking.consignmentId || booking.trackingCode || booking.invoice;
  const qr = await QRCode.toString(barcodeValue || booking.invoice, {
    type: "svg",
    margin: 0,
    width: 96,
  }).catch(() => "");
  const cod = formatCodBlock(booking, currencySymbol);

  return `<section class="label">
  <header>
    <div class="store">${escapeHtml(store.name)}${store.slogan ? `<small>${escapeHtml(store.slogan)}</small>` : ""}</div>
    <div class="merchant">${store.phone ? `Phone: ${escapeHtml(store.phone)}<br>` : ""}${store.address ? escapeHtml(store.address) : ""}</div>
  </header>
  ${itemsListHtml(booking)}
  <div class="barcode">${code128Svg(barcodeValue, 30)}<div class="barcode-text">${escapeHtml(barcodeValue)}</div></div>
  <div class="main">
    <div class="qr">${qr}</div>
    <table class="meta">
      ${row("INVOICE", booking.invoice, "bold")}
      ${row("SF-ID", booking.consignmentId)}
      ${row("TRACKING", booking.trackingCode)}
      ${row("ORDER", booking.orderId ? `#${booking.orderId}` : "")}
    </table>
  </div>
  <table class="customer">
    ${row("NAME", booking.recipientName, "bold")}
    ${row("PHONE", booking.recipientPhone, "bold")}
    ${row("ADDRESS", booking.recipientAddress, "addr")}
    ${row("NOTE", booking.note ?? "", "note")}
  </table>
  <div class="cod"><span>${escapeHtml(cod.label)}</span><strong>${escapeHtml(cod.value)}</strong></div>
  <footer>Printed: ${escapeHtml(printedAt)}<span>${escapeHtml(store.name)}</span></footer>
</section>`;
}

export const AUTO_FIT_LABEL_SCRIPT = `(function(){
  function overflows(el){ return el.scrollHeight > el.clientHeight + 0.5; }
  function fitLabel(el){
    var steps = [
      { item: 7.5, addr: 7.5, meta: 8, pad: 1.2, lh: 1.12 },
      { item: 6.8, addr: 6.8, meta: 7.4, pad: 1.0, lh: 1.08 },
      { item: 6.2, addr: 6.2, meta: 6.9, pad: 0.85, lh: 1.05 },
      { item: 5.6, addr: 5.7, meta: 6.4, pad: 0.7, lh: 1.02 },
      { item: 5.1, addr: 5.3, meta: 6.0, pad: 0.6, lh: 1.0 },
      { item: 4.7, addr: 5.0, meta: 5.6, pad: 0.5, lh: 0.98 },
      { item: 4.3, addr: 4.6, meta: 5.2, pad: 0.4, lh: 0.96 },
      { item: 3.9, addr: 4.2, meta: 4.8, pad: 0.3, lh: 0.94 }
    ];
    for (var i = 0; i < steps.length && overflows(el); i++) {
      var s = steps[i];
      el.style.padding = s.pad + 'mm';
      var items = el.querySelectorAll('.item-line');
      for (var j = 0; j < items.length; j++) {
        items[j].style.fontSize = s.item + 'px';
        items[j].style.lineHeight = String(s.lh);
      }
      var addrs = el.querySelectorAll('tr.addr .v, tr.note .v');
      for (var k = 0; k < addrs.length; k++) {
        addrs[k].style.fontSize = s.addr + 'px';
        addrs[k].style.lineHeight = String(s.lh);
      }
      var metas = el.querySelectorAll('.meta td, .customer td');
      for (var m = 0; m < metas.length; m++) {
        metas[m].style.fontSize = s.meta + 'px';
        metas[m].style.lineHeight = String(s.lh);
        metas[m].style.paddingTop = '0.15mm';
        metas[m].style.paddingBottom = '0.15mm';
      }
      var names = el.querySelectorAll('.p-name');
      for (var n = 0; n < names.length; n++) {
        names[n].style.whiteSpace = 'nowrap';
        names[n].style.overflow = 'hidden';
        names[n].style.textOverflow = 'ellipsis';
      }
    }
    var footer = el.querySelector('footer');
    if (overflows(el) && footer) footer.style.marginTop = '0.3mm';
    if (overflows(el)) {
      var cod = el.querySelector('.cod strong');
      if (cod) cod.style.fontSize = '12px';
    }
  }
  function run(){
    var labels = document.querySelectorAll('.label');
    for (var i = 0; i < labels.length; i++) fitLabel(labels[i]);
    window.print();
  }
  if (document.readyState === 'complete') setTimeout(run, 30);
  else window.addEventListener('load', function(){ setTimeout(run, 30); });
})();`;

export async function printCourierLabels(
  bookings: CourierBookingRow[],
  store: CourierLabelStore,
  currencySymbol: string,
  targetWindow?: Window | null,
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
    bookings.map((booking) =>
      buildCourierLabelHtml(booking, store, currencySymbol, printedAt),
    ),
  );
  const printWindow = targetWindow ?? window.open("", "_blank");
  if (!printWindow) {
    throw new Error("Popup blocked. Allow popups to print labels.");
  }
  printWindow.document.write(`<!doctype html><html><head><title>Courier Labels (${bookings.length})</title><style>
    @page { size: 3in 3in; margin: 2mm; }
    * { box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; }
    body { margin: 0; color: #111; }
    .label { width: 72.2mm; height: 72.2mm; page-break-after: always; break-after: page; padding: 1.4mm; border: 1px solid #ccc; display: flex; flex-direction: column; overflow: hidden; }
    .label:last-child { page-break-after: auto; break-after: auto; }
    header { display: flex; justify-content: space-between; gap: 2mm; border-bottom: 1.2px solid #111; padding-bottom: 0.7mm; flex-shrink: 0; }
    .store { font-size: 12px; font-weight: 800; line-height: 1.05; }
    .store small { display: block; font-size: 6.5px; font-weight: 600; color: #444; letter-spacing: .2px; }
    .merchant { font-size: 6.5px; text-align: right; color: #333; line-height: 1.12; max-width: 34mm; overflow: hidden; }
    .items { margin-top: 0.6mm; display: flex; flex-direction: column; gap: 0.3mm; }
    .item-line { display: flex; align-items: baseline; gap: 1.5mm; font-size: 8px; font-weight: 700; line-height: 1.12; }
    .p-name { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
    .p-size { flex: 0 0 auto; font-weight: 800; white-space: nowrap; border: 0.6px solid #444; padding: 0 0.8mm; border-radius: 0.8mm; font-size: 0.9em; }
    .p-qty { flex: 0 0 auto; font-weight: 800; white-space: nowrap; }
    .barcode { margin: 0.9mm 0 0.3mm; flex-shrink: 0; }
    .barcode-text { text-align: center; font-size: 8.5px; letter-spacing: 1.2px; font-weight: 700; margin-top: .2mm; }
    .main { display: flex; gap: 2mm; align-items: flex-start; margin-top: 0.6mm; flex-shrink: 0; }
    .qr { flex: 0 0 15.5mm; }
    .qr svg { width: 15.5mm; height: 15.5mm; display: block; }
    table { border-collapse: collapse; font-size: 8.2px; }
    td { padding: 0.25mm 1mm 0.25mm 0; vertical-align: top; line-height: 1.12; }
    .k { font-size: 6.8px; font-weight: 700; color: #555; letter-spacing: .2px; white-space: nowrap; }
    .v { font-weight: 600; overflow-wrap: anywhere; }
    .bold .v { font-weight: 800; }
    .customer { margin-top: 0.8mm; border-top: 0.8px solid #ccc; width: 100%; table-layout: fixed; }
    .customer .k { width: 13mm; }
    .customer td { padding: 0.22mm 0.8mm 0.22mm 0; }
    .customer .v { font-size: 7.8px; }
    .cod { margin-top: auto; border: 1.2px solid #111; display: flex; justify-content: space-between; align-items: center; padding: 0.8mm 1.8mm; flex-shrink: 0; }
    .cod span { font-size: 6.8px; font-weight: 700; letter-spacing: .4px; }
    .cod strong { font-size: 14px; white-space: nowrap; }
    footer { display: flex; justify-content: space-between; gap: 2mm; font-size: 6px; color: #555; margin-top: 0.6mm; flex-shrink: 0; }
    footer span { font-weight: 700; color: #333; }
    @media screen { body { background: #eee; } .label { background: #fff; margin: 6mm auto; } }
  </style></head><body>${labels.join("")}<script>${AUTO_FIT_LABEL_SCRIPT}<\/script></body></html>`);
  printWindow.document.close();
}
