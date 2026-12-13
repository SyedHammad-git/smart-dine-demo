"use client";

import { useState } from "react";
import { CheckCircle2, Clock3, Grid2X2, LayoutGrid, ListChecks } from "lucide-react";
import { Dining } from "../dining/dining-floor";
import { FloorPlan } from "../dining/floor-plan";
import { MetricCard, SectionTitle } from "../shared/ui";
import type { FloorCounts, Table } from "../../types";

export function TablesView({
  tables,
  tableCounts,
  occupancy,
  cycleTable,
  onQr,
  onAddTable,
  blockedTables,
  toggleBlock,
  onEdit,
  onMoveTable,
}: {
  tables: Table[];
  tableCounts: FloorCounts;
  occupancy: number;
  cycleTable: (id: string) => void;
  onQr: (id: string) => void;
  onAddTable: () => void;
  blockedTables: string[];
  toggleBlock: (id: string) => void;
  onEdit: (id: string) => void;
  onMoveTable: (id: string, x: number, y: number) => void;
}) {
  const [mapView, setMapView] = useState(true);
  return (
    <>
      <SectionTitle
        eyebrow="Floor · Main Branch"
        title="Tables."
        description="Monitor table occupancy and current dining-floor states."
        action={
          <div className="flex h-11 items-center gap-1 rounded-full border border-[#E8E1DB] bg-white p-1">
            <button type="button" onClick={() => setMapView(true)} className={`flex h-full items-center gap-1.5 rounded-full px-4 text-[8px] font-bold uppercase tracking-[0.1em] transition ${mapView ? "bg-[#6B4A32] text-white" : "text-[#6B4A32]"}`}><LayoutGrid size={12}/>Map View</button>
            <button type="button" onClick={() => setMapView(false)} className={`flex h-full items-center gap-1.5 rounded-full px-4 text-[8px] font-bold uppercase tracking-[0.1em] transition ${!mapView ? "bg-[#6B4A32] text-white" : "text-[#6B4A32]"}`}><ListChecks size={12}/>List View</button>
          </div>
        }
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard icon={<Grid2X2 size={17}/>} label="Occupied" value={String(tableCounts.occupied)} change={`${occupancy}%`} detail="current occupancy" featured/>
        <MetricCard icon={<CheckCircle2 size={17}/>} label="Available" value={String(tableCounts.available)} change="Ready" detail="for new guests"/>
        <MetricCard icon={<Clock3 size={17}/>} label="Reserved" value={String(tableCounts.reserved)} change="Today" detail="reserved tables"/>
      </div>
      {mapView ? (
        <FloorPlan tables={tables} onQr={onQr} onAddTable={onAddTable} blockedTables={blockedTables} onEdit={onEdit} onMove={onMoveTable} />
      ) : (
        <Dining tables={tables} counts={tableCounts} cycle={cycleTable} onQr={onQr} onAddTable={onAddTable} blockedTables={blockedTables} toggleBlock={toggleBlock} onEdit={onEdit}/>
      )}
    </>
  );
}
