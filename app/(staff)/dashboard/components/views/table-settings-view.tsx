"use client";

import type { Table } from "../../types";

export function TableSettingsView({
  tables,
  blockedTables,
  autoTables,
  onOpenQr,
  onAddTable,
  onToggleBlock,
  onToggleAuto,
  onEdit,
  onDelete,
  onToggleAllAuto,
}: {
  tables: Table[];
  blockedTables: string[];
  autoTables: string[];
  onOpenQr: (id: string) => void;
  onAddTable: () => void;
  onToggleBlock: (id: string) => void;
  onToggleAuto: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleAllAuto: (enabled: boolean) => void;
}) {
  const activeCount = tables.filter((table) => table.status !== "available").length;
  const autoCount = autoTables.length;
  const blockedCount = blockedTables.length;

  const buttonBase =
    "inline-flex h-9 items-center justify-center rounded-lg border px-3 text-xs font-semibold leading-none whitespace-nowrap transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#6B4A32]/20";

  return (
    <section className="w-full space-y-5">
      <div className="flex flex-col gap-4 border-b border-[#E8E1DB] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-px w-7 bg-[#6B4A32]" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A8896F]">Dining floor</p>
          </div>
          <h2 className="font-display text-2xl font-semibold leading-tight text-[#2B211B]">Table Settings</h2>
          <p className="mt-1.5 max-w-xl text-sm leading-5 text-[#766B63]">
            Manage table access, order approval and QR controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleAllAuto(autoCount !== tables.length)}
            className={`${buttonBase} border-[#D8CDC4] bg-white text-[#6B4A32] hover:border-[#6B4A32] hover:bg-[#F8F4F0]`}
          >
            Auto Approve All
          </button>
          <button
            type="button"
            onClick={onAddTable}
            className={`${buttonBase} border-[#6B4A32] bg-[#6B4A32] text-white shadow-sm hover:bg-[#4A3222]`}
          >
            + Add Table
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-[#E8E1DB] bg-white sm:grid-cols-4">
        {[
          ["Tables", tables.length],
          ["Active", activeCount],
          ["Auto Approve", autoCount],
          ["Blocked", blockedCount],
        ].map(([label, value], index) => (
          <div
            key={String(label)}
            className={`px-4 py-4 ${index > 0 ? "border-l border-[#E8E1DB]" : ""} ${index > 1 ? "border-t sm:border-t-0" : ""}`}
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8896F]">{label}</p>
            <p className="mt-1 text-xl font-semibold leading-none text-[#2B211B]">{value}</p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E8E1DB] bg-white shadow-[0_8px_28px_rgba(107,74,50,0.05)]">
        <div className="min-w-[1120px]">
          <div className="grid grid-cols-[220px_110px_170px_170px_1fr] items-center gap-3 border-b border-[#E8E1DB] bg-[#FFF9F5] px-5 py-3.5">
            {["Table", "Status", "Approval", "Table Access", "Management"].map((label) => (
              <span key={label} className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8B7666]">
                {label}
              </span>
            ))}
          </div>

          {tables.map((table, index) => {
            const isAuto = autoTables.includes(table.id);
            const isBlocked = blockedTables.includes(table.id);

            return (
              <div
                key={table.id}
                className={`grid grid-cols-[220px_110px_170px_170px_1fr] items-center gap-3 px-5 py-4 transition-colors hover:bg-[#FFF9F5] ${
                  index !== tables.length - 1 ? "border-b border-[#EEE8E3]" : ""
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E7D9CE] bg-[#FFF9F5] font-display text-sm font-semibold text-[#6B4A32]">
                    {table.name?.replace(/^Table\s*/i, "") || table.id.replace("T-", "")}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#2B211B]">
                      {table.name || `Table ${table.id.replace("T-", "")}`}
                    </p>
                    <p className="mt-0.5 text-xs text-[#A8896F]">{table.seats} seats</p>
                  </div>
                </div>

                <span className={`text-xs font-semibold capitalize ${
                  table.status === "occupied"
                    ? "text-[#6B4A32]"
                    : table.status === "reserved"
                      ? "text-[#A8896F]"
                      : "text-emerald-700"
                }`}>
                  {table.status}
                </span>

                <button
                  type="button"
                  onClick={() => onToggleAuto(table.id)}
                  title={isAuto ? "Turn off automatic approval" : "Enable automatic approval"}
                  className={`${buttonBase} w-[150px] ${
                    isAuto
                      ? "border-[#6B4A32] bg-[#6B4A32] text-white hover:bg-[#4A3222]"
                      : "border-[#E7D9CE] bg-white text-[#6B4A32] hover:border-[#6B4A32] hover:bg-[#FFF1E8]"
                  }`}
                >
                  {isAuto ? "Auto Approve On" : "Manual Approval"}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleBlock(table.id)}
                  title={isBlocked ? "Allow orders for this table" : "Block orders for this table"}
                  className={`${buttonBase} w-[150px] ${
                    isBlocked
                      ? "border-[#D94B3D] bg-[#D94B3D] text-white hover:bg-[#B83A2F]"
                      : "border-[#E7D9CE] bg-white text-[#6B4A32] hover:border-[#6B4A32] hover:bg-[#FFF1E8]"
                  }`}
                >
                  {isBlocked ? "Order Blocked" : "Orders Allowed"}
                </button>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(table.id)}
                    className={`${buttonBase} min-w-[110px] border-[#6B4A32] bg-[#6B4A32] text-white hover:bg-[#4A3222]`}
                  >
                    Edit Table
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenQr(table.id)}
                    className={`${buttonBase} min-w-[135px] border-[#6B4A32] bg-[#6B4A32] text-white shadow-sm hover:bg-[#4A3222]`}
                  >
                    QR Management
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(table.id)}
                    className={`${buttonBase} min-w-[125px] border-[#D94B3D] bg-white text-[#D94B3D] hover:bg-[#D94B3D] hover:text-white`}
                  >
                    Delete Table
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
