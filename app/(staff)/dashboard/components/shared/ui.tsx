"use client";

import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export function MetricCard({
  icon,
  label,
  value,
  change,
  detail,
  featured = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  change: string;
  detail: string;
  featured?: boolean;
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`rounded-[18px] border p-4 transition ${
        featured
          ? "border-[#6B4A32]/45 border-t-2 bg-[#F7F3EF] shadow-[0_10px_30px_rgba(107,74,50,0.06)]"
          : "border-[#e8e1db]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e1db] text-[#6b4a32] transition hover:border-[#6B4A32] hover:bg-[#F4EEE9]">
          {icon}
        </div>
        <span className="rounded-full border border-[#6B4A32]/35 bg-[#F7F3EF] px-2 py-1 text-[7px] font-bold uppercase tracking-[0.1em] text-[#4A3222]">
          {change}
        </span>
      </div>

      <p className="mt-5 text-[8px] font-bold uppercase tracking-[0.15em] text-[#a8896f]">
        {label}
      </p>
      <p className="mt-1 font-display text-[25px] font-semibold tracking-[-0.025em] text-[#2b211b]">
        {value}
      </p>
      <p className="mt-1 text-[8px] text-[#766b63]">{detail}</p>
    </motion.div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const isStrong = status === "Preparing" || status === "Ready";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[7px] font-bold uppercase tracking-[0.09em] ${
        isStrong
          ? "border-[#6b4a32]/20 text-[#6b4a32]"
          : "border-[#e8e1db] text-[#a8896f]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isStrong ? "bg-[#6B4A32]" : "border border-[#a8896f]"
        }`}
      />
      {status}
    </span>
  );
}

export function FloorLegend({
  label,
  value,
  active = false,
}: {
  label: string;
  value: number;
  active?: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-[#6b4a32]" : "border border-[#a8896f] bg-white"
        }`}
      />
      <span className="text-[7px] uppercase tracking-[0.1em] text-[#766b63]">{label}</span>
      <span className="font-mono text-[8px] font-semibold text-[#6b4a32]">{value}</span>
    </div>
  );
}

export function QuickAction({
  icon,
  title,
  description,
  onClick,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className="group flex items-center gap-4 rounded-[18px] border border-[#e8e1db] bg-white p-4 text-left transition hover:border-[#6B4A32]"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e8e1db] text-[#6b4a32] transition group-hover:border-[#6B4A32]">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="font-display text-[16px] font-semibold text-[#2b211b]">{title}</p>
        <p className="mt-1 text-[7px] uppercase tracking-[0.1em] text-[#a8896f]">
          {description}
        </p>
      </div>
      <ChevronRight
        size={14}
        strokeWidth={1.7}
        className="ml-auto shrink-0 text-[#a8896f] transition group-hover:translate-x-0.5 group-hover:text-[#6B4A32]"
      />
    </motion.button>
  );
}

export function PanelHead({title,sub,action,onClick}:{title:string;sub:string;action?:string;onClick?:()=>void}){return <div className="flex items-center justify-between border-b border-[#e8e1db] px-5 py-4"><div><h3 className="font-display text-[19px] font-semibold">{title}</h3><p className="mt-1 text-[8px] font-bold uppercase tracking-[.16em] text-[#a8896f]">{sub}</p></div>{action&&<button type="button" onClick={onClick} className="text-[8px] font-bold uppercase tracking-[.13em] text-[#6b4a32]">{action} <ChevronRight size={12} className="inline"/></button>}</div>}

export function InfoCard({title,value,detail,progress}:{title:string;value:string;detail:string;progress?:number}) { return <div className="rounded-[18px] border border-[#e8e1db] px-4 py-3.5"><div className="flex items-center justify-between gap-3"><div><p className="text-[8px] font-bold uppercase tracking-[0.14em] text-[#a8896f]">{title}</p><p className="mt-1 text-[8px] text-[#766b63]">{detail}</p></div><p className="font-display text-[21px] font-semibold">{value}</p></div>{progress!==undefined&&<div className="mt-2 h-1 rounded-full bg-[#f1ece8]"><div className="h-full rounded-full bg-[#6B4A32]" style={{width:`${progress}%`}}/></div>}</div> }

export function SectionTitle({eyebrow,title,description,action}:{eyebrow:string;title:string;description:string;action?:ReactNode}){return <div className="mb-7 flex flex-col justify-between gap-5 xl:flex-row xl:items-end"><div><div className="mb-2 flex items-center gap-2"><span className="h-px w-7 bg-[#6B4A32]"/><span className="text-[8px] font-bold uppercase tracking-[.25em] text-[#6b4a32]">{eyebrow}</span></div><h2 className="font-display text-[32px] font-semibold leading-[1.05] sm:text-[40px]">{title}</h2><p className="mt-2 max-w-[600px] text-[10px] leading-6 text-[#766b63] sm:text-[11px]">{description}</p></div>{action}</div>}
