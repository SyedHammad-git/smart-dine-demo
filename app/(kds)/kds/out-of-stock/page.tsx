"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { CheckCircle2, Search, UtensilsCrossed } from "lucide-react";
import { KDSShell } from "../../../../components/kds/KDSShell";
import { ConfirmDialog } from "../../../../components/kds/ConfirmDialog";
import { useMenuAvailability } from "../../../../hooks/useMenuAvailability";
import { formatClock } from "../../../../hooks/priority";

const subscribeToNothing = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export default function KDSOutOfStockPage() {
  const { available, unavailable, markUnavailable, restoreAvailability } =
    useMenuAvailability();
  const [search, setSearch] = useState("");
  const hasMounted = useSyncExternalStore(
    subscribeToNothing,
    getClientSnapshot,
    getServerSnapshot,
  );
  const [confirmMarkId, setConfirmMarkId] = useState<string | null>(null);
  const [confirmRestoreId, setConfirmRestoreId] = useState<string | null>(null);

  const filteredAvailable = useMemo(() => {
    const value = search.trim().toLowerCase();
    if (!value) return available;
    return available.filter(
      (item) =>
        item.name.toLowerCase().includes(value) ||
        item.category.toLowerCase().includes(value),
    );
  }, [available, search]);

  const markTarget = available.find((item) => item.id === confirmMarkId);
  const restoreTarget = unavailable.find((item) => item.id === confirmRestoreId);

  return (
    <KDSShell active="out-of-stock">
      <div className="mx-auto max-w-[1920px] px-5 py-6 lg:px-8">
        <div className="mb-6">
          <div className="mb-1 flex items-center gap-2">
            <span className="h-px w-6 bg-[#6b4a32]" />
            <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#6b4a32]">
              Menu Availability
            </span>
          </div>
          <h1 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[#2b211b]">
            Out of Stock
          </h1>
          <p className="mt-1 max-w-lg text-[12px] leading-6 text-[#766b63]">
            Keep unavailable items out of active customer ordering.
          </p>
        </div>

        <div className="relative mb-6 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a8896f]" size={16} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search menu items..."
            className="h-11 w-full rounded-xl border border-[#e8e1db] bg-white pl-10 pr-4 text-sm outline-none transition placeholder:text-[#a8896f] focus:border-[#6b4a32] focus:shadow-[0_0_0_3px_rgba(107,74,50,0.07)]"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Available */}
          <div>
            <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#2b211b]">
              Available
            </h2>
            <div className="space-y-2.5">
              {filteredAvailable.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#e8e1db] bg-white px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f4ede6] text-[#6b4a32]">
                      <UtensilsCrossed size={15} strokeWidth={1.7} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[#2b211b]">
                        {item.name}
                      </p>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#a8896f]">
                        {item.category}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setConfirmMarkId(item.id)}
                    className="shrink-0 rounded-lg border border-[#e8e1db] px-3 py-2 text-[9px] font-bold uppercase tracking-[0.1em] text-[#6b4a32] transition hover:border-[#6b4a32] hover:bg-[#6b4a32] hover:text-white"
                  >
                    Mark Unavailable
                  </button>
                </div>
              ))}

              {filteredAvailable.length === 0 && (
                <p className="rounded-xl border border-dashed border-[#e8e1db] bg-white px-4 py-6 text-center text-[11px] text-[#a8896f]">
                  No matching items.
                </p>
              )}
            </div>
          </div>

          {/* Unavailable */}
          <div>
            <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#2b211b]">
              Currently Unavailable
            </h2>

            {unavailable.length === 0 ? (
              <div className="flex min-h-[140px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#e8e1db] bg-white px-5 text-center">
                <CheckCircle2 size={18} strokeWidth={1.6} className="mb-2 text-[#3f6b46]" />
                <p className="text-[12px] font-medium text-[#2b211b]">
                  All menu items are available
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {unavailable.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#e8e1db] bg-[#fcfbfa] px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#a8896f]">
                        <UtensilsCrossed size={15} strokeWidth={1.7} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-[#766b63]">
                          {item.name}
                        </p>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#a8896f]">
                          {item.category}
                          {hasMounted && item.unavailableSince &&
                            ` · Since ${formatClock(item.unavailableSince)}`}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setConfirmRestoreId(item.id)}
                      className="shrink-0 rounded-lg bg-[#6b4a32] px-3 py-2 text-[9px] font-bold uppercase tracking-[0.1em] text-white transition hover:bg-[#4a3222]"
                    >
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(markTarget)}
        title={`Mark ${markTarget?.name ?? ""} unavailable?`}
        description="Customers will no longer be able to order this item."
        confirmLabel="Mark Unavailable"
        tone="danger"
        onCancel={() => setConfirmMarkId(null)}
        onConfirm={() => {
          if (markTarget) markUnavailable(markTarget.id);
          setConfirmMarkId(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(restoreTarget)}
        title={`Restore ${restoreTarget?.name ?? ""}?`}
        description="This item will become available to customers again."
        confirmLabel="Restore Item"
        onCancel={() => setConfirmRestoreId(null)}
        onConfirm={() => {
          if (restoreTarget) restoreAvailability(restoreTarget.id);
          setConfirmRestoreId(null);
        }}
      />
    </KDSShell>
  );
}
