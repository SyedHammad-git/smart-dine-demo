"use client";

import { useEffect, useMemo, useState } from "react";
import { useGetMenuQuery } from "../../../../store/apiSlice";
import { useRestaurantBranch } from "../../../../hooks/useRestaurantBranch";
import { motion } from "framer-motion";
import { Search, UtensilsCrossed, X } from "lucide-react";
import { RunnerHeader } from "../RunnerHeader";
import { RunnerBottomNav } from "../RunnerBottomNav";
import { cardBase } from "../design-system";

const initialNow = Date.now();

/* ------------------------------------------------------------------ */
/* Data — menu items as the app already stores them: name, category,   */
/* price, availability and an image URL. If a real image URL isn't     */
/* available for an item, a warm placeholder icon is shown instead of  */
/* an unrelated stock photo.                                            */
/* ------------------------------------------------------------------ */

export default function MenuPage() {
  const { branchId } = useRestaurantBranch();
  const menuQuery = useGetMenuQuery(branchId ?? "", { skip: !branchId, pollingInterval: 30000 });
  const menuItems = useMemo(
    () => (menuQuery.data?.menu ?? []).flatMap((categoryItem) =>
      categoryItem.items.map((item) => ({
        id: item.id,
        name: item.name,
        category: categoryItem.category_name,
        price: item.price,
        available: item.is_available,
        description: item.description ?? "",
        image: item.image_url ?? "",
      })),
    ),
    [menuQuery.data],
  );
  const [now, setNow] = useState(initialNow);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const filtered = useMemo(() => {
    const value = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (!value) return true;
      return item.name.toLowerCase().includes(value);
    });
  }, [menuItems, category, search]);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(menuItems.map((item) => item.category)))],
    [menuItems],
  );

  return (
    <main className="min-h-screen bg-[#FCFBFA] pb-28 text-[#2B211B] sm:pb-32">
      <RunnerHeader now={now} online />

      <section className="mx-auto max-w-[1600px] px-4 py-6 sm:px-8 sm:py-8 lg:px-10">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-px w-8 bg-[#6B4A32]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#6B4A32]">
                Restaurant Menu
              </span>
            </div>
            <h1 className="font-display text-[30px] font-semibold leading-[1.05] tracking-[-0.02em] text-[#2B211B] sm:text-[36px]">
              Menu
            </h1>
            <p className="mt-2 max-w-[440px] text-[12px] leading-[1.7] text-[#766B63]">
              What guests can order right now, by category.
            </p>
          </div>

          <button
            onClick={() => setShowSearch((v) => !v)}
            className="flex h-10 w-10 shrink-0 items-center justify-center self-start rounded-[12px] border border-[#E8E1DB] bg-white text-[#6B4A32] transition hover:border-[#6B4A32] hover:bg-[#6B4A32] hover:text-white sm:self-auto"
            aria-label="Search menu"
          >
            <Search size={16} strokeWidth={1.7} />
          </button>
        </div>

        {showSearch && (
          <div className="relative mb-5">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A8896F]" />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search menu items..."
              className="h-11 w-full rounded-[12px] border border-[#E8E1DB] bg-white pl-9 pr-9 text-[13px] outline-none placeholder:text-[#A8896F] focus:border-[#6B4A32] focus:ring-2 focus:ring-[#6B4A32]/10"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#766B63]"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>
        )}

        <div className="mb-6 flex flex-wrap gap-2">
            {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full border px-4 py-2 text-[9.5px] font-bold uppercase tracking-[0.14em] transition ${
                category === c
                  ? "border-[#6B4A32] bg-[#6B4A32] text-white"
                  : "border-[#E8E1DB] bg-white text-[#6B4A32] hover:border-[#6B4A32]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <motion.article
              key={item.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`overflow-hidden ${cardBase} ${!item.available ? "opacity-60" : ""}`}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F4EEE9]">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt={item.name} className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-[#A8896F]">
                    <UtensilsCrossed size={28} strokeWidth={1.4} />
                  </div>
                )}
                {!item.available && (
                  <span className="absolute right-3 top-3 rounded-full bg-[#2B211B]/85 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-white">
                    Unavailable
                  </span>
                )}
              </div>

              <div className="p-4">
                <p className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#A8896F]">
                  {item.category}
                </p>
                <div className="mt-1 flex items-start justify-between gap-2">
                  <h3 className="font-display text-[17px] font-semibold leading-tight text-[#2B211B]">
                    {item.name}
                  </h3>
                  <span className="shrink-0 font-mono text-[13px] font-semibold text-[#6B4A32]">
                    Rs. {item.price}
                  </span>
                </div>
                {item.description && (
                  <p className="mt-1.5 text-[11px] leading-[1.6] text-[#766B63]">
                    {item.description}
                  </p>
                )}
              </div>
            </motion.article>
          ))}
        </div>

        {menuQuery.isLoading && <p role="status" className="py-8 text-center text-[10px] text-[#766B63]">Loading menu…</p>}
        {menuQuery.isError && <p role="alert" className="py-8 text-center text-[10px] text-red-700">Unable to load menu items.</p>}

        {!menuQuery.isLoading && !menuQuery.isError && filtered.length === 0 && (
          <div className="flex min-h-[190px] flex-col items-center justify-center rounded-[18px] border border-dashed border-[#E8E1DB] bg-white px-5 text-center">
            <p className="font-display text-[16px] font-medium text-[#6B4A32]">
              No items found
            </p>
            <p className="mt-1 max-w-[260px] text-[9px] leading-5 text-[#A8896F]">
              Try a different category or search term.
            </p>
          </div>
        )}
      </section>

      <RunnerBottomNav active="menu" />
    </main>
  );
}
