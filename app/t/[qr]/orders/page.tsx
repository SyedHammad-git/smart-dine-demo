"use client";

import {
  ArrowLeft,
  Check,
  ChefHat,
  Clock3,
  PackageCheck,
  ReceiptText,
  ShoppingBag,
  Utensils,
} from "lucide-react";
import { motion } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiRequest, getGuestSession, type StoredOrder } from "@/lib/customer-ordering";

export default function OrdersPage() {
  const router = useRouter();
  const params = useParams();

  const qr = String(params?.qr ?? "");
  const [latestOrder, setLatestOrder] = useState<StoredOrder | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!qr) return;
    let cancelled = false;
    const loadOrders = async () => {
      const session = getGuestSession(qr);
      if (!session) {
        setLatestOrder(null);
        setLoaded(true);
        return;
      }
      try {
        const response = await apiRequest<{
          orders: {
            order_number: string;
            total: number;
            status: string;
            created_at: string | null;
            items: { id: string; name: string; quantity: number; unit_price: number }[];
          }[];
        }>(`/api/v1/public/sessions/${encodeURIComponent(session.sessionId)}/orders`);
        if (cancelled) return;
        const order = response.orders.at(-1);
        setLatestOrder(order ? {
          orderId: "",
          orderNumber: order.order_number,
          total: order.total,
          status: order.status,
          createdAt: order.created_at ?? "",
          items: order.items.map((item) => ({
            id: item.id,
            name: item.name,
            quantity: item.quantity,
            price: item.unit_price,
            image: "",
          })),
        } : null);
        setLoadError("");
      } catch (error) {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : "Unable to load orders.");
      } finally {
        if (!cancelled) setLoaded(true);
      }
    };
    void loadOrders();
    const refresh = window.setInterval(() => void loadOrders(), 5000);
    return () => {
      cancelled = true;
      window.clearInterval(refresh);
    };
  }, [qr]);

  const orderItems = latestOrder?.items ?? [];
  const subtotal = latestOrder?.total ?? 0;
  const totalQuantity = orderItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  if (!loaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fbfaf8]">
        <span
          role="status"
          aria-label="Loading order"
          className="h-8 w-8 animate-spin rounded-full border-2 border-[#E8E1DB] border-t-[#6B4A32]"
        />
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fbfaf8] px-5 text-center text-[#2B211B]">
        <section>
          <h1 className="font-display text-[25px] font-semibold text-[#3F2C20]">Orders unavailable</h1>
          <p role="alert" className="mt-2 text-[11px] text-[#766B63]">{loadError}</p>
          <button onClick={() => window.location.reload()} className="mt-5 rounded-full bg-[#6B4A32] px-5 py-3 text-[9px] font-bold uppercase text-white">Try again</button>
        </section>
      </main>
    );
  }

  if (!latestOrder) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fbfaf8] px-5 text-center text-[#2B211B]">
        <section>
          <ShoppingBag className="mx-auto text-[#A8896F]" size={28} />
          <h1 className="mt-3 font-display text-[25px] font-semibold text-[#3F2C20]">
            No orders yet
          </h1>
          <p className="mt-2 text-[11px] text-[#766B63]">
            Your placed orders for this table will appear here.
          </p>
          <button
            onClick={() => router.push(`/t/${qr}`)}
            className="mt-5 rounded-full bg-[#6B4A32] px-5 py-3 text-[9px] font-bold uppercase tracking-[0.12em] text-white"
          >
            Browse menu
          </button>
        </section>
      </main>
    );
  }

  const orderStatus = latestOrder.status.replaceAll("_", " ");
  const statusSteps = ["NEW", "ACCEPTED", "PREPARING", "READY", "DELIVERED"];
  const statusIndex = Math.max(
    0,
    statusSteps.indexOf(latestOrder.status.toUpperCase()),
  );

  return (
    <main className="min-h-screen bg-[#fbfaf8] text-[#2B211B]">
      <div className="mx-auto min-h-screen w-full max-w-[820px] bg-[#fbfaf8]">
        {/* Header */}
        <motion.header
          initial={{ y: -18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="sticky top-0 z-40 border-b border-[#6B4A32]/15 bg-white/95 shadow-[0_5px_22px_rgba(74,50,34,0.04)] backdrop-blur-xl"
        >
          <div className="flex h-[76px] items-center gap-3 px-4 sm:px-7">
            <button
              onClick={() => router.back()}
              aria-label="Go back"
              className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#6B4A32]/20 bg-white text-[#4A3222] transition-all duration-300 hover:border-[#6B4A32] hover:bg-[#6B4A32] hover:text-white"
            >
              <ArrowLeft
                size={17}
                strokeWidth={1.8}
                className="transition-transform duration-300 group-hover:-translate-x-0.5"
              />
            </button>

            <div className="min-w-0 flex-1">
              <p className="text-[8px] font-bold uppercase tracking-[0.22em] text-[#A8896F]">
                Table {qr}
              </p>

              <h1 className="mt-0.5 font-display text-[23px] font-semibold leading-tight text-[#3F2C20]">
                Your Orders
              </h1>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#6B4A32]/15 bg-white text-[#6B4A32]">
              <ReceiptText size={17} strokeWidth={1.7} />
            </div>
          </div>
        </motion.header>

        <div className="px-4 pb-12 pt-5 sm:px-7 sm:pt-7">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-4 flex items-center justify-between rounded-[18px] border border-[#6B4A32]/12 bg-white px-4 py-3 shadow-[0_8px_24px_rgba(74,50,34,0.035)]"
          >
            <div>
              <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#A8896F]">
                Active order
              </p>
              <p className="mt-0.5 text-[12px] font-semibold text-[#4A3222]">
                {latestOrder.orderNumber} · {totalQuantity} items
              </p>
            </div>
            <span className="rounded-full border border-[#6B4A32]/20 bg-[#F8F4F0] px-3 py-1.5 text-[8px] font-bold uppercase tracking-[0.08em] text-[#6B4A32]">
              {orderStatus}
            </span>
          </motion.div>

          {/* Current order */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="rounded-[22px] border border-[#6B4A32]/18 bg-white p-5 shadow-[0_12px_35px_rgba(74,50,34,0.055)] sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[8px] font-bold uppercase tracking-[0.22em] text-[#A8896F]">
                  Current order
                </span>

                <h2 className="mt-1 font-display text-[27px] font-semibold leading-tight text-[#3F2C20]">
                  Order {latestOrder.orderNumber}
                </h2>
              </div>

              <span className="rounded-full border border-[#6B4A32]/25 bg-white px-3 py-1.5 text-[8px] font-bold uppercase tracking-[0.08em] text-[#6B4A32]">
                {orderStatus}
              </span>
            </div>

            {/* Order progress */}
            <div className="mt-8">
              <div className="relative flex justify-between">
                <div className="absolute left-[8%] right-[8%] top-4 h-px bg-[#E8E1DB]" />

                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(statusIndex, 3) * 28}%` }}
                  transition={{
                    delay: 0.35,
                    duration: 0.8,
                    ease: "easeOut",
                  }}
                  className="absolute left-[8%] top-4 h-px bg-[#6B4A32]"
                />

                <StatusStep
                  icon={<Check size={13} strokeWidth={2.2} />}
                  title="Received"
                  active={statusIndex >= 0}
                />

                <StatusStep
                  icon={<ChefHat size={14} strokeWidth={1.8} />}
                  title="Preparing"
                  active={statusIndex >= 2}
                />

                <StatusStep
                  icon={<PackageCheck size={14} strokeWidth={1.8} />}
                  title="Ready"
                />

                <StatusStep
                  icon={<Utensils size={14} strokeWidth={1.8} />}
                  title="Delivered"
                />
              </div>
            </div>

            {/* Preparation time */}
            <div className="mt-8 flex items-center gap-3 border-t border-[#6B4A32]/10 pt-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#6B4A32]/15 text-[#6B4A32]">
                <Clock3 size={14} strokeWidth={1.7} />
              </div>

              <div>
                <p className="text-[9px] font-medium text-[#766B63]">
                  Estimated preparation time
                </p>

                <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-[#A8896F]">
                  Current status: {orderStatus}
                </p>
              </div>

              <span className="ml-auto whitespace-nowrap font-display text-[17px] font-semibold text-[#4A3222]">
                12–18 min
              </span>
            </div>
          </motion.section>

          {/* Order details */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.1,
              duration: 0.45,
              ease: "easeOut",
            }}
            className="mt-4 rounded-[22px] border border-[#6B4A32]/18 bg-white p-5 sm:p-6"
          >
            <div className="flex items-end justify-between gap-4">
              <div>
                <span className="text-[8px] font-bold uppercase tracking-[0.22em] text-[#A8896F]">
                  Order details
                </span>

                <h2 className="mt-1 font-display text-[23px] font-semibold text-[#3F2C20]">
                  Your selection
                </h2>
              </div>

              <span className="pb-1 text-[9px] font-medium text-[#A8896F]">
                {totalQuantity} items
              </span>
            </div>

            <div className="mt-5">
              {orderItems.map((item, index) => (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: 0.18 + index * 0.07,
                    duration: 0.35,
                  }}
                  className="flex items-center justify-between gap-4 border-b border-[#6B4A32]/10 py-4 first:pt-0 last:border-0 last:pb-0"
                >
                  <div className="h-[58px] w-[58px] shrink-0 overflow-hidden rounded-[15px] border border-[#6B4A32]/10 bg-[#F7F3EF]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-[16px] font-semibold text-[#4A3222]">
                      {item.name}
                    </h3>

                    <p className="mt-1 text-[9px] text-[#A8896F]">
                      Quantity × {item.quantity}
                    </p>
                  </div>

                  <span className="shrink-0 text-[11px] font-bold text-[#6B4A32]">
                    PKR {(item.price * item.quantity).toLocaleString("en-PK")}
                  </span>
                </motion.div>
              ))}
            </div>

            <div className="mt-5 border-t border-[#6B4A32]/15 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-medium uppercase tracking-[0.08em] text-[#766B63]">
                  Subtotal
                </span>

                <span className="font-display text-[22px] font-semibold text-[#3F2C20]">
                  PKR {subtotal.toLocaleString("en-PK")}
                </span>
              </div>
            </div>
          </motion.section>

          {/* Kitchen update */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.2,
              duration: 0.45,
              ease: "easeOut",
            }}
            className="mt-4 rounded-[22px] border border-[#6B4A32]/18 bg-white p-5 sm:p-6"
          >
            <div className="flex gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#6B4A32]/18 text-[#6B4A32]">
                <ChefHat size={17} strokeWidth={1.7} />
              </div>

              <div className="min-w-0">
                <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-[#6B4A32]">
                  Kitchen update
                </p>

                <p className="mt-1.5 text-[10px] leading-5 text-[#766B63]">
                  Your order status is {orderStatus.toLowerCase()}.
                </p>
              </div>
            </div>
          </motion.section>

          {/* Continue dining */}
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.28,
              duration: 0.4,
            }}
            whileTap={{ scale: 0.985 }}
            onClick={() => router.push(`/t/${qr}`)}
            className="group mt-6 flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#6B4A32] text-[9px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_10px_24px_rgba(107,74,50,0.16)] transition-all duration-300 hover:bg-[#4A3222] hover:shadow-[0_12px_28px_rgba(107,74,50,0.2)]"
          >
            <Utensils
              size={15}
              strokeWidth={1.8}
              className="transition-transform duration-300 group-hover:-rotate-6"
            />

            Continue Dining
          </motion.button>

          <p className="mt-4 text-center text-[8px] font-medium uppercase tracking-[0.16em] text-[#A8896F]">
            Smart Dine · Table {qr}
          </p>
        </div>
      </div>
    </main>
  );
}

function StatusStep({
  icon,
  title,
  active = false,
}: {
  icon: React.ReactNode;
  title: string;
  active?: boolean;
}) {
  return (
    <div className="relative z-10 flex w-[25%] flex-col items-center text-center">
      <motion.div
        initial={{ scale: 0.75, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{
          duration: 0.35,
          ease: "easeOut",
        }}
        className={`flex h-8 w-8 items-center justify-center rounded-full border-[1.5px] ${
          active
            ? "border-[#6B4A32] bg-[#6B4A32] text-white"
            : "border-[#E8E1DB] bg-white text-[#A8896F]"
        }`}
      >
        {icon}
      </motion.div>

      <span
        className={`mt-2 text-[8px] font-bold ${
          active ? "text-[#6B4A32]" : "text-[#A8896F]"
        }`}
      >
        {title}
      </span>
    </div>
  );
}