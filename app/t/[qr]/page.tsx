"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowRight,
  LoaderCircle,
  Minus,
  Plus,
  ReceiptText,
  Search,
  ShoppingBag,
  Utensils,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  apiRequest,
  ApiRequestError,
  getCart,
  saveCart,
  saveGuestSession,
  saveOrder,
  type GuestSession,
  type StoredOrder,
} from "@/lib/customer-ordering";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
};

type SessionResponse = {
  session_id: string;
  branch_id: string;
  table_id: string;
  table_number: string;
};

type MenuResponse = {
  menu: {
    category_name: string;
    items: {
      id: string;
      name: string;
      description?: string | null;
      price: number;
      is_available?: boolean;
    }[];
  }[];
};

type OrderResponse = {
  order_id: string;
  order_number: string;
  total: number;
  status: string;
};

const menuImage =
  "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85";
const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-PK").format(value);

export default function CustomerPage() {
  const router = useRouter();
  const params = useParams<{ qr: string }>();
  const qr = Array.isArray(params.qr) ? params.qr[0] : params.qr;
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [session, setSession] = useState<GuestSession | null>(null);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [note, setNote] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [placedOrder, setPlacedOrder] = useState<StoredOrder | null>(null);

  useEffect(() => {
    if (!qr) return;

    const controller = new AbortController();

    async function loadMenu() {
      try {
        const response = await apiRequest<SessionResponse>(
          "/api/v1/public/sessions",
          {
            method: "POST",
            body: JSON.stringify({ qr_public_id: qr }),
            signal: controller.signal,
          },
        );
        const activeSession = {
          sessionId: response.session_id,
          branchId: response.branch_id,
          tableId: response.table_id,
          tableNumber: response.table_number,
        };
        saveGuestSession(qr, activeSession);
        setSession(activeSession);

        const menuResponse = await apiRequest<MenuResponse>(
          `/api/v1/branches/${encodeURIComponent(activeSession.branchId)}/menu`,
          { signal: controller.signal },
        );
        const menuProducts = menuResponse.menu.flatMap((category) =>
          category.items
            .filter((item) => item.is_available !== false)
            .map((item) => ({
              id: item.id,
              name: item.name,
              description: item.description || "",
              price: item.price,
              category: category.category_name,
              image: menuImage,
            })),
        );
        setProducts(menuProducts);
        setCategories([
          "All",
          ...menuResponse.menu.map((category) => category.category_name),
        ]);
        setSelected(
          Object.fromEntries(
            Object.entries(getCart(qr)).filter(([itemId]) =>
              menuProducts.some((product) => product.id === itemId),
            ),
          ),
        );
      } catch (error) {
        if (controller.signal.aborted) return;
        setLoadError(
          error instanceof ApiRequestError && error.status === 404
            ? "Invalid QR Code"
            : error instanceof Error
              ? error.message
              : "Unable to load this menu.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadMenu();
    return () => controller.abort();
  }, [qr]);

  useEffect(() => {
    if (!loading && !loadError && qr) saveCart(qr, selected);
  }, [loading, loadError, qr, selected]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "All" || product.category === activeCategory;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, products, search]);

  const selectedProducts = products.filter((product) => selected[product.id]);
  const totalItems = Object.values(selected).reduce(
    (total, quantity) => total + quantity,
    0,
  );
  const subtotal = selectedProducts.reduce(
    (total, product) => total + product.price * selected[product.id],
    0,
  );

  function updateQuantity(id: string, delta: number) {
    setSelected((current) => {
      const quantity = (current[id] ?? 0) + delta;
      const next = { ...current };
      if (quantity <= 0) delete next[id];
      else next[id] = quantity;
      return next;
    });
  }

  async function placeOrder() {
    if (!session || !totalItems || placingOrder) return;
    setPlacingOrder(true);
    setOrderError("");
    try {
      const response = await apiRequest<OrderResponse>(
        "/api/v1/public/orders",
        {
          method: "POST",
          body: JSON.stringify({
            table_session_id: session.sessionId,
            table_id: session.tableId,
            items: selectedProducts.map((product) => ({
              menu_item_id: product.id,
              quantity: selected[product.id],
              notes: note.trim() || undefined,
            })),
          }),
        },
      );
      const order: StoredOrder = {
        orderId: response.order_id,
        orderNumber: response.order_number,
        total: response.total,
        status: response.status,
        items: selectedProducts.map((product) => ({
          id: product.id,
          name: product.name,
          quantity: selected[product.id],
          price: product.price,
          image: product.image,
        })),
        createdAt: new Date().toISOString(),
      };
      saveOrder(qr, order);
      saveCart(qr, {});
      setPlacedOrder(order);
      setSelected({});
      setCartOpen(false);
    } catch (error) {
      setOrderError(
        error instanceof Error ? error.message : "Unable to place your order.",
      );
    } finally {
      setPlacingOrder(false);
    }
  }

  if (!qr) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-5 text-center">
        <h1 className="font-display text-[28px] font-semibold text-[#3F2C20]">
          Invalid QR Code
        </h1>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white text-[#6B4A32]">
        <div className="flex flex-col items-center gap-3" role="status">
          <LoaderCircle className="animate-spin" size={30} />
          <p className="text-[10px] font-bold uppercase tracking-[0.16em]">
            Validating QR code
          </p>
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-5 text-center text-[#2B211B]">
        <section className="max-w-sm">
          <h1 className="font-display text-[28px] font-semibold text-[#3F2C20]">
            {loadError === "Invalid QR Code" ? loadError : "Menu unavailable"}
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#766B63]">{loadError}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-full bg-[#6B4A32] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-white"
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fbfaf8] pb-32 text-[#2B211B]">
      <header className="sticky top-0 z-40 bg-[#2B211B] text-white shadow-lg">
        <div className="mx-auto flex h-[76px] max-w-[900px] items-center justify-between px-4 sm:px-7">
          <div>
            <p className="font-display text-[21px] font-semibold">Smart Dine</p>
            <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.2em] text-white/70">
              Table {session?.tableNumber || qr}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              aria-label="Your orders"
              title="Your orders"
              onClick={() => router.push(`/t/${qr}/orders`)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25"
            >
              <ShoppingBag size={17} />
            </button>
            <button
              aria-label="Your bill"
              title="Your bill"
              onClick={() => router.push(`/t/${qr}/bill`)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25"
            >
              <ReceiptText size={17} />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[900px] px-4 sm:px-7">
        <section className="border-b border-[#6B4A32]/15 py-7 sm:py-9">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#A8896F]">
            Welcome to the table
          </span>
          <h1 className="mt-2 font-display text-[32px] font-semibold leading-tight text-[#3F2C20] sm:text-[40px]">
            Choose something <span className="text-[#6B4A32]">delicious.</span>
          </h1>
          <p className="mt-2 max-w-lg text-[11px] leading-5 text-[#766B63]">
            Browse the menu and send your selection straight to the kitchen.
          </p>
        </section>

        <div className="sticky top-[76px] z-30 -mx-4 space-y-2 border-b border-[#E8E1DB] bg-[#fbfaf8] px-4 py-3 sm:-mx-7 sm:px-7">
          <label className="flex h-10 items-center gap-2 rounded-full border border-[#E8E1DB] bg-white px-3.5">
            <Search size={15} className="text-[#A8896F]" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search the menu"
              className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-[#A8896F]"
            />
            {search && (
              <button onClick={() => setSearch("")} aria-label="Clear search">
                <X size={14} className="text-[#A8896F]" />
              </button>
            )}
          </label>
          <nav className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 rounded-full border px-3.5 py-2 text-[9px] font-bold transition ${
                  activeCategory === category
                    ? "border-[#6B4A32] bg-[#6B4A32] text-white"
                    : "border-[#E8E1DB] bg-white text-[#766B63]"
                }`}
              >
                {category}
              </button>
            ))}
          </nav>
        </div>

        <section className="py-5">
          <div className="mb-3 flex items-end justify-between">
            <h2 className="font-display text-[23px] font-semibold text-[#3F2C20]">
              {activeCategory === "All" ? "The Menu" : activeCategory}
            </h2>
            <span className="text-[9px] text-[#A8896F]">
              {filteredProducts.length} items
            </span>
          </div>
          {filteredProducts.length ? (
            <div className="space-y-2.5">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="flex min-h-[112px] gap-3 rounded-[18px] border border-[#E8E1DB] bg-white p-2.5"
                >
                  <img
                    src={product.image}
                    alt=""
                    className="h-[94px] w-[94px] shrink-0 rounded-[13px] object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                    <div>
                      <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#A8896F]">
                        {product.category}
                      </p>
                      <h3 className="mt-1 font-display text-[15px] font-semibold leading-tight text-[#3F2C20]">
                        {product.name}
                      </h3>
                      {product.description && (
                        <p className="mt-1 line-clamp-2 text-[9px] leading-4 text-[#766B63]">
                          {product.description}
                        </p>
                      )}
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#6B4A32]">
                        PKR {formatPrice(product.price)}
                      </span>
                      {(selected[product.id] ?? 0) === 0 ? (
                        <button
                          onClick={() => updateQuantity(product.id, 1)}
                          aria-label={`Add ${product.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#6B4A32] text-[#6B4A32]"
                        >
                          <Plus size={14} />
                        </button>
                      ) : (
                        <div className="flex h-8 items-center overflow-hidden rounded-full border border-[#6B4A32]">
                          <button
                            onClick={() => updateQuantity(product.id, -1)}
                            aria-label={`Remove one ${product.name}`}
                            className="flex h-8 w-8 items-center justify-center text-[#6B4A32]"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="min-w-[20px] text-center text-[10px] font-bold">
                            {selected[product.id]}
                          </span>
                          <button
                            onClick={() => updateQuantity(product.id, 1)}
                            aria-label={`Add one ${product.name}`}
                            className="flex h-8 w-8 items-center justify-center text-[#6B4A32]"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-[18px] border border-dashed border-[#D8CDC4] py-12 text-center text-[11px] text-[#766B63]">
              No menu items match your search.
            </p>
          )}
        </section>
      </div>

      {totalItems > 0 && (
        <div className="fixed bottom-4 left-0 right-0 z-40 mx-auto max-w-[900px] px-3 sm:px-7">
          <button
            onClick={() => setCartOpen(true)}
            className="flex min-h-[58px] w-full items-center gap-3 rounded-[18px] bg-[#6B4A32] px-4 text-left text-white shadow-[0_12px_30px_rgba(74,50,34,0.24)]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30">
              <ShoppingBag size={16} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[8px] font-bold uppercase tracking-[0.14em] text-white/70">
                Your selection
              </span>
              <span className="mt-0.5 block text-[11px] font-semibold">
                {totalItems} item{totalItems === 1 ? "" : "s"} · PKR {formatPrice(subtotal)}
              </span>
            </span>
            <ArrowRight size={17} />
          </button>
        </div>
      )}

      <AnimatePresence>
        {cartOpen && (
          <>
            <motion.button
              aria-label="Close cart"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              className="fixed inset-0 z-50 bg-black/30"
            />
            <motion.section
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-[60] mx-auto max-h-[88vh] w-full max-w-[620px] overflow-y-auto rounded-t-[24px] border-t border-[#E8E1DB] bg-white px-5 pb-8 pt-4 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-[#A8896F]">
                    Table {session?.tableNumber || qr}
                  </p>
                  <h2 className="font-display text-[23px] font-semibold text-[#3F2C20]">
                    Review your order
                  </h2>
                </div>
                <button
                  onClick={() => setCartOpen(false)}
                  aria-label="Close cart"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E1DB]"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-2">
                {selectedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 border-b border-[#E8E1DB] py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-[14px] font-semibold text-[#4A3222]">
                        {product.name}
                      </p>
                      <p className="mt-1 text-[9px] text-[#A8896F]">
                        PKR {formatPrice(product.price)} each
                      </p>
                    </div>
                    <div className="flex h-8 items-center overflow-hidden rounded-full border border-[#E8E1DB]">
                      <button
                        onClick={() => updateQuantity(product.id, -1)}
                        aria-label={`Remove one ${product.name}`}
                        className="flex h-8 w-8 items-center justify-center"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="min-w-[20px] text-center text-[10px] font-bold">
                        {selected[product.id]}
                      </span>
                      <button
                        onClick={() => updateQuantity(product.id, 1)}
                        aria-label={`Add one ${product.name}`}
                        className="flex h-8 w-8 items-center justify-center"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <span className="w-[78px] text-right text-[10px] font-bold text-[#6B4A32]">
                      PKR {formatPrice(product.price * selected[product.id])}
                    </span>
                  </div>
                ))}
              </div>
              <label className="mt-4 block text-[8px] font-bold uppercase tracking-[0.15em] text-[#A8896F]">
                Kitchen note
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={2}
                  placeholder="Anything the kitchen should know?"
                  className="mt-2 w-full resize-none rounded-[14px] border border-[#E8E1DB] px-3 py-2.5 text-[10px] font-normal leading-5 text-[#2B211B] outline-none placeholder:text-[#A8896F] focus:border-[#6B4A32]"
                />
              </label>
              {orderError && (
                <p role="alert" className="mt-3 text-[10px] text-red-700">
                  {orderError}
                </p>
              )}
              <div className="mt-4 flex items-center justify-between border-t border-[#E8E1DB] pt-4">
                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#766B63]">
                  Subtotal
                </span>
                <span className="font-display text-[22px] font-semibold text-[#3F2C20]">
                  PKR {formatPrice(subtotal)}
                </span>
              </div>
              <button
                disabled={placingOrder || !totalItems}
                onClick={placeOrder}
                className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#6B4A32] text-[9px] font-bold uppercase tracking-[0.12em] text-white disabled:opacity-60"
              >
                {placingOrder ? (
                  <LoaderCircle className="animate-spin" size={15} />
                ) : (
                  <Utensils size={15} />
                )}
                {placingOrder ? "Sending order" : "Place order"}
              </button>
            </motion.section>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {placedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-white px-5"
          >
            <div className="w-full max-w-[420px] text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#6B4A32] text-white">
                <Utensils size={24} />
              </div>
              <p className="mt-5 text-[8px] font-bold uppercase tracking-[0.2em] text-[#A8896F]">
                Order received
              </p>
              <h2 className="mt-1 font-display text-[30px] font-semibold text-[#3F2C20]">
                Thank you.
              </h2>
              <p className="mt-2 text-[11px] leading-5 text-[#766B63]">
                Your order is on its way to the kitchen.
              </p>
              <div className="mt-5 flex justify-between rounded-[14px] border border-[#E8E1DB] p-4 text-[10px]">
                <span className="text-[#A8896F]">Order {placedOrder.orderNumber}</span>
                <span className="font-bold text-[#6B4A32]">
                  PKR {formatPrice(placedOrder.total)}
                </span>
              </div>
              <button
                onClick={() => router.push(`/t/${qr}/orders`)}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#6B4A32] text-[9px] font-bold uppercase tracking-[0.12em] text-white"
              >
                Track your order <ArrowRight size={15} />
              </button>
              <button
                onClick={() => setPlacedOrder(null)}
                className="mt-4 text-[9px] font-bold uppercase tracking-[0.12em] text-[#A8896F]"
              >
                Continue browsing
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}