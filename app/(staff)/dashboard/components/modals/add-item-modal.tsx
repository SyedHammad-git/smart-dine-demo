"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Utensils, X } from "lucide-react";
import type { AddMenuItemInput } from "../../types";

export function AddItemModal({ onClose, onAdd }: { onClose: () => void; onAdd: (item: AddMenuItemInput) => void }) {
	const [name, setName] = useState("");
	const [category, setCategory] = useState("Main Course");
	const [price, setPrice] = useState("");
	const [description, setDescription] = useState("");
	const [image, setImage] = useState("");
	const [imageName, setImageName] = useState("");
	const [imageError, setImageError] = useState("");

	function handleImage(event: React.ChangeEvent<HTMLInputElement>) {
		const file = event.target.files?.[0];
		if (!file) return;
		if (!file.type.startsWith("image/")) {
			setImageError("Choose a valid image file.");
			return;
		}
		if (file.size > 1_500_000) {
			setImageError("Choose an image smaller than 1.5 MB.");
			return;
		}
		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result !== "string") {
				setImageError("Unable to read this image.");
				return;
			}
			setImage(reader.result);
			setImageName(file.name);
			setImageError("");
		};
		reader.onerror = () => setImageError("Unable to read this image.");
		reader.readAsDataURL(file);
	}

	return (
		<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[110] flex items-end justify-center overflow-y-auto bg-[#2b211b]/20 p-3 sm:items-center sm:p-5">
			<motion.form onSubmit={(event) => { event.preventDefault(); if (name.trim() && Number(price) > 0) onAdd({ name: name.trim(), category, price: Number(price), description: description.trim(), image, available: true }); }} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="my-auto w-full max-w-[560px] rounded-[24px] border border-[#e8e1db] bg-white p-5 shadow-[0_24px_70px_rgba(43,33,27,.16)] sm:p-6">
				<div className="flex justify-between gap-4"><div><p className="text-[8px] font-bold uppercase tracking-[.18em] text-[#a8896f]">Menu Management</p><h3 className="mt-1 font-display text-[25px] font-semibold">Add Menu Item</h3><p className="mt-1 text-[8px] text-[#766b63]">Add the item details guests will see on the menu.</p></div><button type="button" onClick={onClose} aria-label="Close" className="h-9 w-9 shrink-0 rounded-full border border-[#e8e1db] text-[#6b4a32]"><X size={15} className="mx-auto"/></button></div>
				<div className="mt-6 space-y-4">
					<label className="block text-[8px] font-bold uppercase tracking-[.12em] text-[#766b63]">Item Name<input required value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Chicken Karahi" className="mt-1.5 h-11 w-full rounded-[12px] border border-[#e8e1db] px-3 text-[10px] outline-none focus:border-[#6b4a32]"/></label>
					<label className="block text-[8px] font-bold uppercase tracking-[.12em] text-[#766b63]">Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Short description of the dish..." rows={3} className="mt-1.5 w-full resize-none rounded-[12px] border border-[#e8e1db] px-3 py-3 text-[10px] leading-5 outline-none focus:border-[#6b4a32]"/></label>
					<div className="grid gap-4 sm:grid-cols-2"><label className="block text-[8px] font-bold uppercase tracking-[.12em] text-[#766b63]">Category<select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1.5 h-11 w-full rounded-[12px] border border-[#e8e1db] bg-white px-3 text-[10px] outline-none focus:border-[#6b4a32]"><option>Main Course</option><option>BBQ</option><option>Breads</option><option>Rice</option><option>Drinks</option><option>Desserts</option></select></label><label className="block text-[8px] font-bold uppercase tracking-[.12em] text-[#766b63]">Price (PKR)<input required inputMode="numeric" value={price} onChange={(event) => setPrice(event.target.value.replace(/\D/g, ""))} placeholder="e.g. 1450" className="mt-1.5 h-11 w-full rounded-[12px] border border-[#e8e1db] px-3 text-[10px] outline-none focus:border-[#6b4a32]"/></label></div>
					<div><label className="mb-1.5 block text-[8px] font-bold uppercase tracking-[.12em] text-[#766b63]">Item Image</label><label className="group flex min-h-[120px] cursor-pointer items-center gap-4 rounded-[16px] border border-dashed border-[#a8896f] p-3 transition hover:border-[#6B4A32]">{image ? <img src={image} alt="Preview" className="h-[96px] w-[96px] shrink-0 rounded-[12px] object-cover"/> : <div className="flex h-[96px] w-[96px] shrink-0 items-center justify-center rounded-[12px] border border-[#e8e1db] text-[#6b4a32]"><Utensils size={24}/></div>}<div className="min-w-0"><p className="truncate text-[9px] font-semibold text-[#2b211b]">{imageName || "Upload item photo"}</p><p className="mt-1 text-[8px] leading-5 text-[#766b63]">JPG, PNG or WEBP, up to 1.5 MB.</p><span className="mt-2 inline-flex rounded-full border border-[#6b4a32] px-3 py-1.5 text-[7px] font-bold uppercase tracking-[.1em] text-[#6b4a32]">Choose Image</span></div><input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImage} className="sr-only"/></label>{imageError && <p role="alert" className="mt-1 text-[9px] text-red-700">{imageError}</p>}</div>
					<div className="flex gap-3 pt-1"><button type="button" onClick={onClose} className="h-11 flex-1 rounded-full border border-[#e8e1db] text-[8px] font-bold uppercase tracking-[.1em]">Cancel</button><button type="submit" className="h-11 flex-1 rounded-full bg-[#6b4a32] text-[8px] font-bold uppercase tracking-[.1em] text-white">Add Item</button></div>
				</div>
			</motion.form>
		</motion.div>
	);
}
