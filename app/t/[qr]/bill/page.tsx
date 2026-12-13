"use client";

import {
  ArrowLeft,
  Check,
  Clock3,
  ReceiptText,
  Utensils,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  apiRequest,
  getGuestSession,
  saveBill,
  type GuestSession,
  type StoredBill,
  type StoredOrderItem,
} from "@/lib/customer-ordering";

export default function BillPage() {
  const router = useRouter();
  const params = useParams();

  const qr = String(params?.qr ?? "");
  const [session, setSession] = useState<GuestSession | null>(null);
  const [orderItems, setOrderItems] = useState<StoredOrderItem[]>([]);
  const [bill, setBill] = useState<StoredBill | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [billError, setBillError] = useState("");
  const [requestingBill, setRequestingBill] = useState(false);

  const [billRequested, setBillRequested] = useState(false);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    if (!qr) return;
    let cancelled = false;
    const loadBillData = async () => {
      const currentSession = getGuestSession(qr);
      if (!currentSession) {
        router.replace(`/t/${qr}`);
        return;
      }
      setSession(currentSession);
      try {
        const [ordersResponse, billResponse] = await Promise.all([
          apiRequest<{
            orders: { items: { id: string; name: string; quantity: number; unit_price: number }[] }[];
          }>(`/api/v1/public/sessions/${encodeURIComponent(currentSession.sessionId)}/orders`),
          apiRequest<{ bill: Omit<StoredBill, "sessionId"> | null }>(
            `/api/v1/public/sessions/${encodeURIComponent(currentSession.sessionId)}/bill`,
          ),
        ]);
        if (cancelled) return;
        setOrderItems(ordersResponse.orders.flatMap((order) => order.items.map((item) => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.unit_price,
          image: "",
        }))));
        if (billResponse.bill) {
          const savedBill: StoredBill = {
            sessionId: currentSession.sessionId,
            ...billResponse.bill,
          };
          setBill(savedBill);
          setBillRequested(true);
        }
      } catch (error) {
        if (!cancelled) {
          setBillError(error instanceof Error ? error.message : "Unable to load this bill.");
        }
      } finally {
        if (!cancelled) setSessionLoading(false);
      }
    };
    void loadBillData();
    return () => {
      cancelled = true;
    };
  }, [qr, router]);

  const subtotal = bill?.subtotal ?? orderItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  const serviceCharge = bill?.tax ?? 0;
  const grandTotal = bill?.total ?? subtotal + serviceCharge;

  const goToOrders = () => {
    router.push(`/t/${qr}/orders`);
  };

  const goToMenu = () => {
    router.push(`/t/${qr}`);
  };

  const requestBill = async () => {
    if (billRequested || requestingBill || !session) return;
    setRequestingBill(true);
    setBillError("");
    try {
      const response = await apiRequest<{
        bill_id: string;
        bill_number?: string;
        subtotal: number;
        tax: number;
        total: number;
        status?: string;
      }>("/api/v1/public/bills", {
        method: "POST",
        body: JSON.stringify({ table_session_id: session.sessionId }),
      });
      const summary: StoredBill = {
        sessionId: session.sessionId,
        billId: response.bill_id,
        billNumber: response.bill_number,
        subtotal: response.subtotal,
        tax: response.tax,
        total: response.total,
        status: response.status,
      };
      saveBill(qr, summary);
      setBill(summary);
      setBillRequested(true);
      setShowNotification(true);
      window.setTimeout(() => setShowNotification(false), 3500);
    } catch (error) {
      setBillError(
        error instanceof Error ? error.message : "Unable to request the bill.",
      );
    } finally {
      setRequestingBill(false);
    }
  };

  if (!qr) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-5 text-center">
        <h1 className="font-display text-[26px] font-semibold text-[#3F2C20]">
          Invalid QR Code
        </h1>
      </main>
    );
  }

  if (sessionLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white">
        <span
          role="status"
          aria-label="Loading table session"
          className="h-8 w-8 animate-spin rounded-full border-2 border-[#E8E1DB] border-t-[#6B4A32]"
        />
      </main>
    );
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-5 text-center">
        <section>
          <h1 className="font-display text-[26px] font-semibold text-[#3F2C20]">
            Invalid QR Code
          </h1>
          <p className="mt-2 text-[11px] text-[#766B63]">
            Return to the table QR code to start a session.
          </p>
          <button
            onClick={goToMenu}
            className="mt-5 rounded-full bg-[#6B4A32] px-5 py-3 text-[9px] font-bold uppercase tracking-[0.12em] text-white"
          >
            Return to menu
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-[#2B211B]">
      {/* RESPONSIVE SUCCESS NOTIFICATION */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{
              opacity: 0,
              y: -18,
              scale: 0.97,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: -12,
              scale: 0.98,
            }}
            transition={{
              duration: 0.28,
              ease: "easeOut",
            }}
            className="
              fixed
              left-1/2
              top-3
              z-[100]
              w-[calc(100%-24px)]
              max-w-[390px]
              -translate-x-1/2
              sm:top-5
              sm:w-[calc(100%-32px)]
            "
          >
            <div
              className="
                flex
                min-h-[54px]
                items-center
                gap-3
                rounded-[16px]
                border
                border-[#6B4A32]/20
                bg-white
                px-3.5
                py-2.5
                shadow-[0_14px_35px_rgba(43,33,27,0.14)]
                sm:min-h-[58px]
                sm:rounded-[18px]
                sm:px-4
              "
            >
              <div
                className="
                  flex
                  h-8
                  w-8
                  shrink-0
                  items-center
                  justify-center
                  rounded-full
                  bg-[#6B4A32]
                  text-white
                  sm:h-9
                  sm:w-9
                "
              >
                <Check
                  size={15}
                  strokeWidth={2.4}
                  className="sm:h-4 sm:w-4"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p
                  className="
                    text-[10px]
                    font-bold
                    leading-4
                    text-[#3F2C20]
                    sm:text-[11px]
                    sm:leading-5
                  "
                >
                  Bill requested
                </p>

                <p
                  className="
                    text-[8px]
                    leading-3.5
                    text-[#766B63]
                    sm:text-[9px]
                    sm:leading-4
                  "
                >
                  The restaurant has received your request.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowNotification(false)}
                aria-label="Close notification"
                className="
                  flex
                  h-7
                  w-7
                  shrink-0
                  items-center
                  justify-center
                  rounded-full
                  text-[#8B735F]
                  transition
                  hover:bg-[#6B4A32]/8
                  hover:text-[#4A3222]
                "
              >
                <X size={13} strokeWidth={2} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto min-h-screen w-full max-w-[760px] bg-white">
        {/* HEADER */}
        <motion.header
          initial={{ y: -18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{
            duration: 0.45,
            ease: "easeOut",
          }}
          className="
            sticky
            top-0
            z-40
            border-b
            border-[#6B4A32]/15
            bg-white/95
            backdrop-blur-md
          "
        >
          <div
            className="
              flex
              h-[70px]
              items-center
              gap-3
              px-4
              sm:h-[76px]
              sm:px-7
            "
          >
            <button
              onClick={goToOrders}
              aria-label="Back to orders"
              className="
                group
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-full
                border
                border-[#6B4A32]/20
                bg-white
                text-[#4A3222]
                transition-all
                duration-300
                hover:border-[#6B4A32]
                hover:bg-[#6B4A32]
                hover:text-white
                sm:h-10
                sm:w-10
              "
            >
              <ArrowLeft
                size={16}
                strokeWidth={1.8}
                className="
                  transition-transform
                  duration-300
                  group-hover:-translate-x-0.5
                  sm:h-[17px]
                  sm:w-[17px]
                "
              />
            </button>

            <div className="min-w-0 flex-1">
              <p
                className="
                  text-[7px]
                  font-bold
                  uppercase
                  tracking-[0.2em]
                  text-[#A8896F]
                  sm:text-[8px]
                  sm:tracking-[0.22em]
                "
              >
                Table {qr}
              </p>

              <h1
                className="
                  mt-0.5
                  truncate
                  font-display
                  text-[21px]
                  font-semibold
                  leading-tight
                  text-[#3F2C20]
                  sm:text-[23px]
                "
              >
                Your Bill
              </h1>
            </div>

            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-full
                border
                border-[#6B4A32]/15
                bg-white
                text-[#6B4A32]
                sm:h-10
                sm:w-10
              "
            >
              <ReceiptText
                size={16}
                strokeWidth={1.7}
                className="sm:h-[17px] sm:w-[17px]"
              />
            </div>
          </div>
        </motion.header>

        <div
          className="
            px-4
            pb-10
            pt-5
            sm:px-7
            sm:pb-12
            sm:pt-6
          "
        >
          {/* BILL SUMMARY */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.45,
              ease: "easeOut",
            }}
            className="
              rounded-[20px]
              border
              border-[#6B4A32]/18
              bg-white
              p-4
              shadow-[0_12px_35px_rgba(74,50,34,0.055)]
              sm:rounded-[22px]
              sm:p-6
            "
          >
            <div className="text-center">
              <div
                className="
                  mx-auto
                  flex
                  h-11
                  w-11
                  items-center
                  justify-center
                  rounded-full
                  border
                  border-[#6B4A32]/20
                  text-[#6B4A32]
                  sm:h-12
                  sm:w-12
                "
              >
                <ReceiptText
                  size={19}
                  strokeWidth={1.6}
                  className="sm:h-5 sm:w-5"
                />
              </div>

              <p
                className="
                  mt-3.5
                  text-[7px]
                  font-bold
                  uppercase
                  tracking-[0.2em]
                  text-[#A8896F]
                  sm:mt-4
                  sm:text-[8px]
                  sm:tracking-[0.22em]
                "
              >
                Dining summary
              </p>

              <h2
                className="
                  mt-1
                  font-display
                  text-[26px]
                  font-semibold
                  text-[#3F2C20]
                  sm:text-[29px]
                "
              >
                Table {qr}
              </h2>

              <p className="mt-1 text-[8px] text-[#766B63] sm:text-[9px]">
                {bill?.billNumber ?? "Session summary"} · Bill
              </p>
            </div>
          </motion.section>

          {/* ORDER DETAILS */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.08,
              duration: 0.45,
              ease: "easeOut",
            }}
            className="
              mt-4
              rounded-[20px]
              border
              border-[#6B4A32]/18
              bg-white
              p-4
              sm:rounded-[22px]
              sm:p-6
            "
          >
            <div className="flex items-end justify-between gap-3">
              <div>
                <span
                  className="
                    text-[7px]
                    font-bold
                    uppercase
                    tracking-[0.2em]
                    text-[#A8896F]
                    sm:text-[8px]
                    sm:tracking-[0.22em]
                  "
                >
                  Order details
                </span>

                <h2
                  className="
                    mt-1
                    font-display
                    text-[21px]
                    font-semibold
                    text-[#3F2C20]
                    sm:text-[23px]
                  "
                >
                  Items
                </h2>
              </div>

              <span className="text-[8px] text-[#A8896F] sm:text-[9px]">
                {orderItems.reduce((total, item) => total + item.quantity, 0)} items
              </span>
            </div>

            <div className="mt-4 sm:mt-5">
              {orderItems.map((item, index) => (
                <motion.div
                  key={`${item.id}-${index}`}
                  initial={{
                    opacity: 0,
                    x: -8,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  transition={{
                    delay: 0.15 + index * 0.07,
                    duration: 0.35,
                  }}
                  className="
                    flex
                    items-center
                    justify-between
                    gap-3
                    border-b
                    border-[#6B4A32]/10
                    py-3.5
                    first:pt-0
                    last:border-0
                    last:pb-0
                    sm:gap-4
                    sm:py-4
                  "
                >
                  <div className="min-w-0">
                    <h3
                      className="
                        truncate
                        font-display
                        text-[14px]
                        font-semibold
                        text-[#4A3222]
                        sm:text-[16px]
                      "
                    >
                      {item.name}
                    </h3>

                    <p className="mt-1 text-[8px] text-[#A8896F] sm:text-[9px]">
                      PKR {item.price.toLocaleString("en-PK")} ×{" "}
                      {item.quantity}
                    </p>
                  </div>

                  <span
                    className="
                      shrink-0
                      text-[10px]
                      font-bold
                      text-[#6B4A32]
                      sm:text-[11px]
                    "
                  >
                    PKR{" "}
                    {(item.price * item.quantity).toLocaleString("en-PK")}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* PAYMENT SUMMARY */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.16,
              duration: 0.45,
              ease: "easeOut",
            }}
            className="
              mt-4
              rounded-[20px]
              border
              border-[#6B4A32]/18
              bg-white
              p-4
              sm:rounded-[22px]
              sm:p-6
            "
          >
            <span
              className="
                text-[7px]
                font-bold
                uppercase
                tracking-[0.2em]
                text-[#A8896F]
                sm:text-[8px]
                sm:tracking-[0.22em]
              "
            >
              Payment summary
            </span>

            <div className="mt-4 space-y-3 sm:mt-5">
              <div className="flex items-center justify-between">
                <span className="text-[9px] text-[#766B63] sm:text-[10px]">
                  Subtotal
                </span>

                <span className="text-[10px] font-semibold text-[#4A3222] sm:text-[11px]">
                  PKR {subtotal.toLocaleString("en-PK")}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[9px] text-[#766B63] sm:text-[10px]">
                  Tax
                </span>

                <span className="text-[10px] font-semibold text-[#4A3222] sm:text-[11px]">
                  PKR {serviceCharge.toLocaleString("en-PK")}
                </span>
              </div>
            </div>

            <div className="mt-4 border-t border-[#6B4A32]/15 pt-4 sm:mt-5 sm:pt-5">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p
                    className="
                      text-[7px]
                      font-bold
                      uppercase
                      tracking-[0.15em]
                      text-[#A8896F]
                      sm:text-[8px]
                    "
                  >
                    Total payable
                  </p>

                  <p className="mt-1 text-[8px] text-[#766B63] sm:text-[9px]">
                    Payment at counter
                  </p>
                </div>

                <span
                  className="
                    font-display
                    text-[25px]
                    font-semibold
                    text-[#3F2C20]
                    sm:text-[28px]
                  "
                >
                  PKR {grandTotal.toLocaleString("en-PK")}
                </span>
              </div>
            </div>
          </motion.section>

          {/* PAYMENT STATUS */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.24,
              duration: 0.45,
              ease: "easeOut",
            }}
            className="
              mt-4
              rounded-[20px]
              border
              border-[#6B4A32]/18
              bg-white
              p-4
              sm:rounded-[22px]
              sm:p-6
            "
          >
            <div className="flex gap-3">
              <div
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-full
                  bg-[#6B4A32]
                  text-white
                  sm:h-10
                  sm:w-10
                "
              >
                <Clock3 size={16} strokeWidth={1.7} />
              </div>

              <div className="min-w-0">
                <p
                  className="
                    text-[7px]
                    font-bold
                    uppercase
                    tracking-[0.17em]
                    text-[#6B4A32]
                    sm:text-[8px]
                    sm:tracking-[0.18em]
                  "
                >
                  Payment status
                </p>

                <h3
                  className="
                    mt-1
                    font-display
                    text-[16px]
                    font-semibold
                    text-[#3F2C20]
                    sm:text-[17px]
                  "
                >
                  {bill ? "Awaiting payment" : "Bill not requested"}
                </h3>

                <p
                  className="
                    mt-1.5
                    text-[9px]
                    leading-4
                    text-[#766B63]
                    sm:text-[10px]
                    sm:leading-5
                  "
                >
                  {bill
                    ? "Your bill is ready. Please complete payment at the restaurant counter."
                    : "Request your bill when you are ready to settle."}
                </p>
              </div>
            </div>
          </motion.section>

          {billError && (
            <p role="alert" className="mt-4 text-center text-[10px] text-red-700">
              {billError}
            </p>
          )}

          {/* REQUEST BILL */}
          <motion.button
            initial={{
              opacity: 0,
              y: 10,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.3,
              duration: 0.4,
            }}
            whileTap={{
              scale: 0.985,
            }}
            onClick={requestBill}
            disabled={billRequested || requestingBill}
            className={`
              group
              mt-5
              flex
              h-[48px]
              w-full
              items-center
              justify-center
              gap-2
              rounded-full
              text-[8px]
              font-bold
              uppercase
              tracking-[0.14em]
              text-white
              shadow-[0_10px_24px_rgba(107,74,50,0.16)]
              transition-all
              duration-300
              sm:mt-6
              sm:h-[50px]
              sm:text-[9px]
              ${
                billRequested || requestingBill
                  ? "cursor-default bg-[#8B735F]"
                  : "bg-[#6B4A32] hover:bg-[#4A3222]"
              }
            `}
          >
            <Check
              size={14}
              strokeWidth={2}
              className="
                transition-transform
                duration-300
                group-hover:scale-110
              "
            />

            {requestingBill
              ? "Generating Bill"
              : billRequested
                ? "Bill Requested"
                : "Request Bill"}
          </motion.button>

          {/* BACK TO ORDERS */}
          <button
            onClick={goToOrders}
            className="
              mt-3
              flex
              h-[46px]
              w-full
              items-center
              justify-center
              gap-2
              rounded-full
              border
              border-[#6B4A32]/25
              bg-white
              text-[8px]
              font-bold
              uppercase
              tracking-[0.14em]
              text-[#6B4A32]
              transition-all
              duration-300
              hover:border-[#6B4A32]
              hover:bg-[#6B4A32]
              hover:text-white
              sm:h-[48px]
              sm:text-[9px]
            "
          >
            <ArrowLeft size={14} strokeWidth={1.8} />
            Back to Orders
          </button>

          {/* CONTINUE DINING */}
          <button
            onClick={goToMenu}
            className="
              mt-3
              flex
              h-[46px]
              w-full
              items-center
              justify-center
              gap-2
              rounded-full
              border
              border-[#6B4A32]/25
              bg-white
              text-[8px]
              font-bold
              uppercase
              tracking-[0.14em]
              text-[#6B4A32]
              transition-all
              duration-300
              hover:border-[#6B4A32]
              hover:bg-[#6B4A32]
              hover:text-white
              sm:h-[48px]
              sm:text-[9px]
            "
          >
            <Utensils size={14} strokeWidth={1.8} />
            Continue Dining
          </button>

          <p
            className="
              mt-4
              text-center
              text-[7px]
              font-medium
              uppercase
              tracking-[0.15em]
              text-[#A8896F]
              sm:text-[8px]
              sm:tracking-[0.16em]
            "
          >
            Smart Dine · Table {qr}
          </p>
        </div>
      </div>
    </main>
  );
}