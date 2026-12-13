"use client";

import { ChevronRight } from "lucide-react";
import { SectionTitle } from "../shared/ui";

export function SimpleView({title,eyebrow,description,rows}:{title:string;eyebrow:string;description:string;rows:string[]}){return <><SectionTitle eyebrow={eyebrow} title={title} description={description}/><section className="rounded-[22px] border border-[#e8e1db]"><div className="divide-y divide-[#e8e1db]">{rows.map(r=><div key={r} className="flex items-center justify-between px-5 py-5 sm:px-6"><span className="text-[9px] font-semibold">{r}</span><ChevronRight size={14} className="text-[#a8896f]"/></div>)}</div></section></>}
