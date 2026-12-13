"use client";

import { useCallback, useRef, useState } from "react";
import { Check, Grid2X2, GripVertical, LayoutGrid, Move, Pencil, Plus } from "lucide-react";
import type { Table } from "../../types";

export function FloorPlan({
  tables,
  onQr,
  onAddTable,
  blockedTables,
  onEdit,
  onMove,
}: {
  tables: Table[];
  onQr: (id: string) => void;
  onAddTable: () => void;
  blockedTables: string[];
  onEdit?: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
}) {
  const [editMode, setEditMode] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const floorRef = useRef<HTMLDivElement>(null);

  const handlePointerDown = useCallback(
    (tableId: string) => (event: React.PointerEvent<HTMLButtonElement>) => {
      if (!editMode) return;
      event.preventDefault();
      (event.target as HTMLElement).setPointerCapture(event.pointerId);
      setDraggingId(tableId);
    },
    [editMode],
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!draggingId || !floorRef.current) return;
      const rect = floorRef.current.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      onMove(draggingId, x, y);
    },
    [draggingId, onMove],
  );

  const stopDragging = useCallback(() => setDraggingId(null), []);

  return (
    <section className="mt-6 overflow-hidden rounded-[24px] border border-[#E8E1DB] bg-white shadow-[0_12px_40px_rgba(43,33,27,0.045)]">
      <div className="border-b border-[#E8E1DB] px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[#6B4A32]/20 text-[#6B4A32]">
              <LayoutGrid size={16} />
            </div>
            <div>
              <h3 className="font-display text-[22px] font-semibold leading-none text-[#2B211B]">Floor Plan</h3>
              <p className="mt-1.5 text-[8px] font-bold uppercase tracking-[0.14em] text-[#A8896F]">
                {editMode ? "Drag tables to match your real floor layout" : "Live occupancy across the dining floor"}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full border border-[#E8E1DB] px-3 py-2 text-[7px] font-bold uppercase tracking-[0.1em] text-[#766B63]">
              <span className="h-2.5 w-2.5 rounded-[4px] border border-[#D8CFC6] bg-white" /> Available
            </span>
            <span className="flex items-center gap-1.5 rounded-full border border-[#E8E1DB] px-3 py-2 text-[7px] font-bold uppercase tracking-[0.1em] text-[#766B63]">
              <span className="h-2.5 w-2.5 rounded-[4px] bg-emerald-500" /> Occupied
            </span>
            <span className="flex items-center gap-1.5 rounded-full border border-[#E8E1DB] px-3 py-2 text-[7px] font-bold uppercase tracking-[0.1em] text-[#766B63]">
              <span className="h-2.5 w-2.5 rounded-[4px] bg-[#A8896F]" /> Reserved
            </span>
            <button
              type="button"
              onClick={() => setEditMode((value) => !value)}
              className={`flex h-10 items-center gap-2 rounded-full px-4 text-[8px] font-bold uppercase tracking-[0.1em] transition ${
                editMode
                  ? "bg-[#6B4A32] text-white hover:bg-[#4A3222]"
                  : "border border-[#6B4A32] text-[#6B4A32] hover:bg-[#6B4A32] hover:text-white"
              }`}
            >
              {editMode ? <Check size={13} /> : <Move size={13} />}
              {editMode ? "Done Arranging" : "Edit Layout"}
            </button>
            <button type="button" onClick={() => onAddTable()} className="flex h-10 items-center gap-2 rounded-full bg-[#6B4A32] px-4 text-[8px] font-bold uppercase tracking-[0.1em] text-white transition hover:bg-[#4A3222]">
              <Plus size={13} />Add Table + QR
            </button>
          </div>
        </div>

        {editMode && (
          <div className="mt-3 flex items-center gap-2 rounded-[12px] border border-[#6B4A32]/25 bg-[#FBF7F3] px-3 py-2.5 text-[8px] font-semibold leading-4 text-[#6B4A32]">
            <GripVertical size={13} className="shrink-0" />
            Press and drag any table to reposition it on the blueprint. Positions save automatically.
          </div>
        )}
      </div>

      <div className="p-4 sm:p-6">
        <div
          ref={floorRef}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDragging}
          onPointerLeave={stopDragging}
          className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-[#E8E1DB] bg-[#FBF9F6] [background-image:linear-gradient(#EFE7DF_1px,transparent_1px),linear-gradient(90deg,#EFE7DF_1px,transparent_1px)] [background-size:5%_8.333%]"
        >
          {tables.map((table) => {
            const blocked = blockedTables.includes(table.id);
            const locked = Boolean(table.orderLocked);
            const displayNumber = table.id.replace("T-", "");
            const label = table.name || `Table ${displayNumber}`;
            const isDragging = draggingId === table.id;

            const fill = blocked
              ? "bg-white border-2 border-dashed border-[#D94B3D] text-[#D94B3D]"
              : locked || table.status === "occupied"
                ? "border-emerald-600 bg-emerald-500 text-white shadow-[0_10px_24px_rgba(16,185,129,0.35)]"
                : table.status === "reserved"
                  ? "border-[#A8896F] bg-[#A8896F] text-white"
                  : "border-[#D8CFC6] bg-white text-[#2B211B] hover:border-[#6B4A32]";

            return (
              <button
                key={table.id}
                type="button"
                onPointerDown={handlePointerDown(table.id)}
                onClick={() => !editMode && onQr(table.id)}
                title={editMode ? `Drag to move ${label}` : `${label} · ${blocked ? "Blocked" : locked ? "Order active" : table.status}`}
                style={{
                  left: `${table.x}%`,
                  top: `${table.y}%`,
                  touchAction: editMode ? "none" : undefined,
                }}
                className={`absolute flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-[14px] border-2 text-[10px] font-bold transition-shadow ${fill} ${
                  editMode ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
                } ${isDragging ? "z-20 scale-110 shadow-[0_16px_32px_rgba(43,33,27,0.28)]" : "z-10"}`}
              >
                {editMode && (
                  <GripVertical size={10} className="mb-0.5 opacity-60" />
                )}
                <span className="font-display text-[16px] leading-none">{displayNumber}</span>
                <span className="mt-0.5 text-[6px] font-semibold uppercase tracking-[0.06em] opacity-80">
                  {table.seats} seats
                </span>
                {!editMode && onEdit && (
                  <span
                    role="button"
                    tabIndex={-1}
                    onClick={(event) => {
                      event.stopPropagation();
                      onEdit(table.id);
                    }}
                    className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#E8E1DB] bg-white text-[#6B4A32] shadow-sm"
                    aria-label={`Edit ${label}`}
                  >
                    <Pencil size={9} />
                  </span>
                )}
              </button>
            );
          })}

          {tables.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E8E1DB] text-[#6B4A32]"><Grid2X2 size={17} /></div>
              <p className="text-[9px] font-semibold text-[#2B211B]">No tables on the floor yet</p>
              <p className="text-[8px] text-[#A8896F]">Add a table to place it on the blueprint.</p>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-[#E8E1DB] px-5 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[7px] font-bold uppercase tracking-[0.1em] text-[#A8896F]">
          <span>{tables.length} total tables</span>
          <span>Tap a table to open its QR card</span>
          <span>Drag in edit mode to rearrange</span>
        </div>
      </div>
    </section>
  );
}
