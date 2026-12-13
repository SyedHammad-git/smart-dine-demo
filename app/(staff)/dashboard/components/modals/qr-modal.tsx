"use client";

import { useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { Download, Printer, Share2, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import type { Table } from "../../types";
import { downloadQrCard } from "../../lib/qr-card";

function subscribeToLocation() {
  return () => {};
}

function getLocationOrigin() {
  return window.location.origin;
}

function getServerLocationOrigin() {
  return process.env.NEXT_PUBLIC_APP_URL ?? "";
}

export function QrModal({
  table,
  restaurantName: restaurantNameProp,
  branchName,
  onClose,
}: {
  table: Table;
  restaurantName: string;
  branchName: string;
  onClose: () => void;
}) {
  const restaurantName = restaurantNameProp;
  const tableNumber = table.id.replace("T-", "");
  const tableName = table.name || `Table ${tableNumber}`;
  const locationOrigin = useSyncExternalStore(
    subscribeToLocation,
    getLocationOrigin,
    getServerLocationOrigin,
  );
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? locationOrigin;
  const value = `${appUrl}/t/${table.qrPublicId ?? table.id}`;

  function printQrCard() {
    const qrElement = document.getElementById("smart-dine-qr-svg");
    if (!qrElement) return;
    const popup = window.open("", "_blank", "width=760,height=980");
    if (!popup) return;
    popup.document.write(`<!doctype html><html><head><title>${restaurantName} — ${tableName}</title><style>*{box-sizing:border-box}body{margin:0;background:#fff;color:#2B211B;font-family:Arial,sans-serif}.page{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:28px}.card{width:560px;border:1.5px solid #6B4A32;border-radius:28px;padding:42px;background:#fff;text-align:center}.brand{font-size:10px;font-weight:700;letter-spacing:.28em;text-transform:uppercase;color:#6B4A32}.branch{margin-top:7px;font-size:10px;color:#A8896F;letter-spacing:.12em;text-transform:uppercase}.restaurant{margin-top:24px;font-family:Georgia,serif;font-size:34px;font-weight:700}.table{margin-top:8px;font-family:Georgia,serif;font-size:25px;color:#6B4A32}.hint{margin:12px auto 0;max-width:390px;font-size:12px;line-height:1.7;color:#766B63}.qr{margin:28px auto 18px;width:310px;height:310px;display:flex;align-items:center;justify-content:center;border:1px solid #E8E1DB;border-radius:20px}.qr svg{width:270px;height:270px}.scan{font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#6B4A32}.url{margin-top:12px;font-size:8px;color:#A8896F;word-break:break-all}.footer{margin-top:25px;padding-top:15px;border-top:1px solid #E8E1DB;font-size:8px;color:#766B63}@media print{.page{min-height:auto;padding:0}.card{box-shadow:none}}</style></head><body><div class="page"><div class="card"><div class="brand">Smart Dine</div><div class="branch">${branchName}</div><div class="restaurant">${restaurantName}</div><div class="table">${tableName}</div><div class="hint">Scan this QR code with your phone to open the menu for this table.</div><div class="qr">${qrElement.outerHTML}</div><div class="scan">Scan to Order</div><div class="url">${value}</div><div class="footer">Table ${tableNumber} · Please keep this card on the table.</div></div></div><script>window.onload=function(){window.print();}</script></body></html>`);
    popup.document.close();
  }

  async function shareQrCard() {
    const qrElement = document.getElementById("smart-dine-qr-svg");
    if (!qrElement) return;
    try {
      const svgText = new XMLSerializer().serializeToString(qrElement);
      const blob = new Blob([svgText], { type: "image/svg+xml" });
      const file = new File([blob], `${tableName.replace(/\s+/g, "-")}-Smart-Dine-QR.svg`, { type: "image/svg+xml" });
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        await navigator.share({ title: `${restaurantName} — ${tableName}`, text: `Smart Dine QR card for ${restaurantName}, ${branchName}, ${tableName}.`, files: [file] });
        return;
      }
      if (navigator.share) {
        await navigator.share({ title: `${restaurantName} — ${tableName}`, text: `Smart Dine ordering QR for ${tableName}.`, url: value });
        return;
      }
      await navigator.clipboard.writeText(value);
      window.alert("Ordering link copied. You can share it with the printer operator.");
    } catch {}
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[120] flex items-end justify-center bg-[#2B211B]/20 p-3 sm:items-center sm:p-5">
      <motion.div initial={{ y: 25, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="max-h-[94vh] w-full max-w-[590px] overflow-y-auto rounded-[28px] border border-[#E8E1DB] bg-white p-4 shadow-[0_24px_70px_rgba(43,33,27,0.16)] sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#A8896F]">Table QR Studio</p>
            <h3 className="mt-1 font-display text-[29px] font-semibold text-[#2B211B]">{tableName}</h3>
            <p className="mt-1 text-[8px] leading-5 text-[#766B63]">Print-ready identity card for this exact physical table. Scan opens the customer menu directly.</p>
          </div>
          <button type="button" onClick={onClose} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E8E1DB] text-[#6B4A32]"><X size={15}/></button>
        </div>

        <div className="mt-5 overflow-hidden rounded-[26px] border border-[#6B4A32] bg-white p-5 sm:p-7">
          <div className="text-center">
            <p className="text-[7px] font-bold uppercase tracking-[0.25em] text-[#6B4A32]">Smart Dine</p>
            <p className="mt-1 text-[7px] font-bold uppercase tracking-[0.13em] text-[#A8896F]">{branchName}</p>
            <h4 className="mt-5 font-display text-[31px] font-semibold leading-tight text-[#2B211B]">{restaurantName}</h4>
            <div className="mx-auto mt-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#6B4A32] text-[11px] font-bold text-[#6B4A32]">T{tableNumber}</div>
            <p className="mt-2 font-display text-[19px] font-medium text-[#6B4A32]">{tableName}</p>
            <p className="mx-auto mt-2 max-w-[350px] text-[8px] leading-5 text-[#766B63]">Scan to open the menu for this table. The table number is carried in the QR link automatically.</p>
          </div>
          <div className="mx-auto mt-6 flex w-fit items-center justify-center rounded-[22px] border border-[#E8E1DB] bg-white p-4"><QRCodeSVG id="smart-dine-qr-svg" value={value} size={238} bgColor="#FFFFFF" fgColor="#6B4A32" includeMargin/></div>
          <div className="mt-4 text-center"><p className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#6B4A32]">Scan to Order</p><p className="mt-2 break-all text-[7px] leading-4 text-[#A8896F]">{value}</p></div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button type="button" onClick={() => downloadQrCard(table)} className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#6B4A32] text-[8px] font-bold uppercase tracking-[0.1em] text-white transition hover:bg-[#4A3222]"><Download size={13}/>Save QR</button>
          <button type="button" onClick={printQrCard} className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#6B4A32] text-[8px] font-bold uppercase tracking-[0.1em] text-[#6B4A32] transition hover:bg-[#6B4A32] hover:text-white"><Printer size={13}/>Print Card</button>
          <button type="button" onClick={shareQrCard} className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#E8E1DB] text-[8px] font-bold uppercase tracking-[0.1em] text-[#6B4A32] transition hover:border-[#6B4A32]"><Share2 size={13}/>Share Card</button>
        </div>
        <p className="mt-3 text-center text-[7px] leading-5 text-[#A8896F]">Save as PDF opens the computer print dialog — choose <strong>Save as PDF</strong> and select any folder on the hard drive. Share Card uses the device share sheet when supported.</p>
      </motion.div>
    </motion.div>
  );
}
