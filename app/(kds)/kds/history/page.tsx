"use client";

import { useState } from "react";
import { CheckCircle2, History as HistoryIcon, X } from "lucide-react";
import { KDSShell } from "../../../../components/kds/KDSShell";
import { OrderDrawer } from "../../../../components/kds/OrderDrawer";
import { useKitchenHistory, type HistoryRange } from "../../../../hooks/useKitchenHistory";
import { formatClock, formatDuration } from "../../../../hooks/priority";

const rangeLabels: Record<HistoryRange, string> = {
  today: "Today",
  yesterday: "Yesterday",
  week: "This Week",
};

export default function KDSHistoryPage() {
  const { records, range, setRange } = useKitchenHistory();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = records.find((record) => record.id === selectedId) ?? null;

  return (
    <KDSShell active="history">
      <div className="mx-auto max-w-[1920px] px-5 py-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="h-px w-6 bg-[#6b4a32]" />
              <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#6b4a32]">
                Production Record
              </span>
            </div>
            <h1 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[#2b211b]">
              Kitchen History
            </h1>
            <p className="mt-1 max-w-lg text-[12px] leading-6 text-[#766b63]">
              Review completed tickets and preparation timing.
            </p>
          </div>

          <div className="flex overflow-hidden rounded-xl border border-[#e8e1db] bg-white">
            {(Object.keys(rangeLabels) as HistoryRange[]).map((key) => (
              <button
                key={key}
                onClick={() => setRange(key)}
                className={`px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.1em] transition ${
                  range === key
                    ? "bg-[#6b4a32] text-white"
                    : "text-[#766b63] hover:bg-[#fcfbfa]"
                }`}
              >
                {rangeLabels[key]}
              </button>
            ))}
          </div>
        </div>

        {records.length === 0 ? (
          <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#e8e1db] bg-white px-6 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#e8e1db] text-[#a8896f]">
              <HistoryIcon size={17} strokeWidth={1.6} />
            </div>
            <p className="font-display text-[16px] font-medium text-[#6b4a32]">
              No completed kitchen orders
            </p>
            <p className="mt-1 max-w-[260px] text-[10px] leading-5 text-[#a8896f]">
              Completed and cancelled tickets for this range will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-hidden rounded-2xl border border-[#e8e1db] bg-white shadow-[0_10px_30px_rgba(43,33,27,0.05)] lg:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#e8e1db] bg-[#fcfbfa]">
                    {["Order", "Table", "Items", "Prep Time", "Completed", "Status"].map(
                      (heading) => (
                        <th
                          key={heading}
                          className="px-5 py-3 text-[9px] font-bold uppercase tracking-[0.14em] text-[#a8896f]"
                        >
                          {heading}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr
                      key={record.id}
                      onClick={() => setSelectedId(record.id)}
                      className="cursor-pointer border-b border-[#e8e1db] last:border-b-0 transition hover:bg-[#fcfbfa]"
                    >
                      <td className="px-5 py-3.5 font-display text-[15px] font-semibold text-[#2b211b]">
                        #{record.id}
                      </td>
                      <td className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#766b63]">
                        {record.table}
                      </td>
                      <td className="max-w-[260px] px-5 py-3.5 text-[12px] text-[#766b63]">
                        {record.items.map((item) => item.name).join(", ")}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[12px] text-[#766b63]">
                        {formatDuration(record.createdAt, record.completedAt)}
                      </td>
                      <td className="px-5 py-3.5 text-[12px] text-[#766b63]">
                        {formatClock(record.completedAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] ${
                            record.finalStatus === "handed-off"
                              ? "border-[#cfe0cf] bg-[#eef4ee] text-[#3f6b46]"
                              : "border-[#e3b5a4] bg-[#fbeee9] text-[#a4472c]"
                          }`}
                        >
                          {record.finalStatus === "handed-off" ? (
                            <CheckCircle2 size={11} strokeWidth={1.8} />
                          ) : (
                            <X size={11} strokeWidth={1.8} />
                          )}
                          {record.finalStatus === "handed-off" ? "Handed Off" : "Cancelled"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile / tablet cards */}
            <div className="space-y-3 lg:hidden">
              {records.map((record) => (
                <button
                  key={record.id}
                  onClick={() => setSelectedId(record.id)}
                  className="w-full rounded-2xl border border-[#e8e1db] bg-white p-4 text-left shadow-[0_7px_24px_rgba(74,50,34,0.04)] transition hover:border-[#6b4a32]/30"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-[18px] font-semibold text-[#2b211b]">
                      #{record.id}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] ${
                        record.finalStatus === "handed-off"
                          ? "border-[#cfe0cf] bg-[#eef4ee] text-[#3f6b46]"
                          : "border-[#e3b5a4] bg-[#fbeee9] text-[#a4472c]"
                      }`}
                    >
                      {record.finalStatus === "handed-off" ? "Handed Off" : "Cancelled"}
                    </span>
                  </div>
                  <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#a8896f]">
                    Table {record.table}
                  </p>
                  <p className="mt-2 truncate text-[12px] text-[#766b63]">
                    {record.items.map((item) => item.name).join(", ")}
                  </p>
                  <div className="mt-3 flex items-center gap-3 text-[10px] text-[#a8896f]">
                    <span>Prep {formatDuration(record.createdAt, record.completedAt)}</span>
                    <span className="h-3 w-px bg-[#e8e1db]" />
                    <span>{formatClock(record.completedAt)}</span>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {selected && (
        <OrderDrawer
          open={Boolean(selected)}
          onClose={() => setSelectedId(null)}
          orderId={selected.id}
          table={selected.table}
          statusLabel={selected.finalStatus === "handed-off" ? "Handed Off" : "Cancelled"}
          statusTone={selected.finalStatus === "handed-off" ? "done" : "cancelled"}
          elapsedLabel={formatDuration(selected.createdAt, selected.completedAt)}
          items={selected.items}
          note={selected.note}
          timeline={[
            { label: "Order received", timestamp: selected.createdAt },
            {
              label: selected.finalStatus === "handed-off" ? "Handed off" : "Cancelled",
              timestamp: selected.completedAt,
            },
          ]}
        />
      )}
    </KDSShell>
  );
}
