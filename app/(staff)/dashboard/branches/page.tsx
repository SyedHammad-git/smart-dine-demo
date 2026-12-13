"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useCreateBranchMutation, useGetBranchesQuery, useUpdateBranchMutation, type BranchDto } from "../../../../store/apiSlice";
import { useRestaurantBranch } from "../../../../hooks/useRestaurantBranch";
import RoleGuard from "@/components/auth/RoleGuard";
import {
  BarChart3,
  Bell,
  Check,
  ChevronRight,
  ClipboardList,
  Grid2X2,
  LayoutDashboard,
  MapPin,
  Menu,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
  QrCode,
  Settings,
  Store,
  UserRound,
  Users,
  Utensils,
  WalletCards,
  X,
} from "lucide-react";

type BranchStatus = "Active" | "Inactive";

type Branch = {
  id: string;
  name: string;
  status: BranchStatus;
  address: string;
  contact: string;
  manager: string;
  staff: number;
  tables: number;
  todayOrders: number;
  code: string;
};

type BranchForm = {
  name: string;
  address: string;
  contact: string;
  manager: string;
  tables: string;
  status: BranchStatus;
  code: string;
};

const emptyForm: BranchForm = {
  name: "",
  address: "",
  contact: "",
  manager: "",
  tables: "",
  status: "Active",
  code: "",
};

const adminNav = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Branches", href: "/dashboard/branches", icon: Store },
  { label: "Floors & Tables", href: "/dashboard", icon: Grid2X2 },
  { label: "Menu", href: "/dashboard", icon: Utensils },
  { label: "Orders / Kitchen", href: "/dashboard", icon: ClipboardList },
  { label: "Team", href: "/dashboard", icon: Users },
  { label: "Billing", href: "/dashboard", icon: WalletCards },
  { label: "Reports / Inventory", href: "/dashboard", icon: BarChart3 },
  { label: "QR Management", href: "/dashboard", icon: QrCode },
  { label: "Settings", href: "/dashboard", icon: Settings },
];

export default function BranchesPage() {
  const { restaurantId } = useRestaurantBranch();
  const branchesQuery = useGetBranchesQuery(restaurantId ?? "", { skip: !restaurantId });
  const [createBranch, { isLoading: isCreatingBranch }] = useCreateBranchMutation();
  const [updateBranch, { isLoading: isUpdatingBranch }] = useUpdateBranchMutation();
  const branches: Branch[] = (branchesQuery.data?.branches ?? []).map((branch: BranchDto) => ({
    id: branch.id,
    name: branch.name,
    status: branch.status === "ACTIVE" ? "Active" : "Inactive",
    address: branch.address ?? "",
    contact: branch.contact ?? "",
    manager: branch.manager_name ?? "Not Assigned",
    staff: branch.staff_count,
    tables: branch.tables_count,
    todayOrders: branch.today_orders,
    code: branch.code,
  }));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BranchForm>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof BranchForm, string>>>({});
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState("");

  const selectedBranch = branches.find((branch) => branch.id === selectedId) ?? null;

  const overview = useMemo(
    () => ({
      total: branches.length,
      active: branches.filter((branch) => branch.status === "Active").length,
      tables: branches.reduce((sum, branch) => sum + branch.tables, 0),
      orders: branches.reduce((sum, branch) => sum + branch.todayOrders, 0),
    }),
    [branches],
  );

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setSubmitError("");
    setModalMode("add");
    setOpenMenuId(null);
  }

  function openEdit(branch: Branch) {
    setEditingId(branch.id);
    setForm({
      name: branch.name,
      code: branch.code,
      address: branch.address,
      contact: branch.contact,
      manager: branch.manager === "Not Assigned" ? "" : branch.manager,
      tables: String(branch.tables),
      status: branch.status,
    });
    setErrors({});
    setSubmitError("");
    setModalMode("edit");
    setOpenMenuId(null);
  }

  function closeModal() {
    setModalMode(null);
    setEditingId(null);
    setErrors({});
  }

  function validate(next: BranchForm) {
    const nextErrors: Partial<Record<keyof BranchForm, string>> = {};
    if (!next.name.trim()) nextErrors.name = "Branch name is required.";
    if (next.contact.trim() && !/^[\d+\s-]{8,20}$/.test(next.contact.trim())) {
      nextErrors.contact = "Enter a valid contact number.";
    }
    if (next.tables.trim() && (!Number.isInteger(Number(next.tables)) || Number(next.tables) < 0)) {
      nextErrors.tables = "Enter zero or more tables.";
    }
    return nextErrors;
  }

  async function submitForm(event: React.FormEvent) {
    event.preventDefault();
    const payload = {
      restaurantId,
      name: form.name,
      code: form.code,
      status: form.status,
      address: form.address,
      contact: form.contact,
      manager: form.manager,
      tables: form.tables,
      mode: modalMode,
      editingId,
    };
    console.log("Form payload:", payload);
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    if (!restaurantId) {
      setSubmitError("Restaurant information is not available.");
      return;
    }

    setSubmitError("");
    try {
      const data = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase() || form.name.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 12) || "BRANCH",
        status: form.status === "Active" ? "ACTIVE" as const : "INACTIVE" as const,
        address: form.address.trim(),
        contact: form.contact.trim(),
        manager_name: form.manager.trim() || undefined,
        tables_count: Math.max(0, Number(form.tables) || 0),
      };
      if (modalMode === "edit" && editingId) {
        await updateBranch({ branchId: editingId, data }).unwrap();
      } else {
        await createBranch({ restaurantId, data }).unwrap();
      }
      setForm(emptyForm);
      closeModal();
    } catch (error) {
      console.error("[submitForm] branch save failed", error);
      setSubmitError(error instanceof Error ? error.message : "Unable to save branch.");
    }
  }

  return (
    <RoleGuard allowedRoles={["OWNER"]}>
    <main className="min-h-screen bg-white text-[#2b211b]">
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-[80] bg-[#2b211b]/35 backdrop-blur-[2px]"
              aria-label="Close menu"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              className="fixed inset-y-0 left-0 z-[90] w-[300px] border-r border-[#6B4A32]/20 bg-white shadow-[18px_0_50px_rgba(43,33,27,0.14)]"
            >
              <div className="flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-[#e8e1db] px-5 py-5">
                  <Brand />
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e1db] text-[#6b4a32] transition hover:border-[#6B4A32] hover:bg-[#F4EEE9]"
                    aria-label="Close navigation"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <AdminNavigation />
                </div>
                <div className="border-t border-[#e8e1db] p-4">
                  <div className="flex items-center gap-3 rounded-[16px] border border-[#e8e1db] p-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#6b4a32] text-white">
                      <UserRound size={14} strokeWidth={1.7} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[9px] font-bold text-[#2b211b]">Restaurant Owner</p>
                      <p className="mt-0.5 text-[7px] uppercase tracking-[0.1em] text-[#a8896f]">Admin</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-50 w-full border-b border-[#4A3222] bg-[#6B4A32] text-white shadow-[0_8px_30px_rgba(107,74,50,0.18)]">
        <div className="flex min-h-[62px] w-full items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-white/30 bg-white/10 text-white transition hover:border-white/60 hover:bg-white/20"
              aria-label="Open navigation"
            >
              <Menu size={17} strokeWidth={1.7} />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="hidden h-px w-5 bg-white/40 sm:block" />
                <p className="truncate text-[8px] font-bold uppercase tracking-[0.22em] text-white/75">
                  Restaurant Admin
                </p>
              </div>
              <h1 className="mt-1 truncate font-display text-[23px] font-semibold tracking-[-0.02em] text-white sm:text-[25px]">
                Branches
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <div className="hidden items-center gap-2 md:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/25" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
              <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-white/80">Open</span>
            </div>

            <button
              onClick={() => setShowNotifications((value) => !value)}
              className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition hover:border-white hover:bg-white/15"
              aria-label="Notifications"
            >
              <Bell size={18} strokeWidth={1.7} />
              <span aria-hidden="true" className="absolute right-[6px] top-[6px] h-2 w-2 rounded-full border-2 border-[#6B4A32] bg-white" />
            </button>

            <div className="hidden h-7 w-px bg-white/25 sm:block" />

            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/35 bg-white/10 text-white">
                <Store size={14} strokeWidth={1.7} />
              </div>
              <div>
                <p className="text-[9px] font-bold text-white">{selectedBranch?.name ?? "All Branches"}</p>
                <p className="mt-0.5 text-[8px] text-white/70">{selectedBranch?.address ?? ""}</p>
              </div>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showNotifications && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              className="absolute right-4 top-[64px] w-[300px] rounded-[18px] border border-[#e8e1db] bg-white p-4 shadow-[0_18px_50px_rgba(43,33,27,0.10)] sm:right-8 lg:right-10"
            >
              <p className="font-display text-[17px] font-semibold text-[#6b4a32]">Notifications</p>
              <p className="mt-0.5 text-[8px] uppercase tracking-[0.13em] text-[#a8896f]">Branch administration</p>
              <p className="mt-4 rounded-[12px] border border-[#e8e1db] p-3 text-[9px] text-[#766b63]">No branch notifications.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <section className="w-full bg-[#FFF9F5] px-4 py-7 sm:px-7 sm:py-8 lg:px-10 lg:py-9">
        <div className="mx-auto max-w-[1500px]">
          <div className="mb-7 flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="h-px w-7 bg-[#6B4A32]" />
                <span className="text-[8px] font-bold uppercase tracking-[0.25em] text-[#6b4a32]">Locations · Restaurant</span>
              </div>
              <h2 className="font-display text-[32px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[40px]">
                Branches
              </h2>
              <p className="mt-2 max-w-[540px] text-[10px] leading-6 text-[#766b63] sm:text-[11px]">
                Manage your restaurant locations, branch details, staff and operational overview.
              </p>
            </div>
            <button
              type="button"
              onClick={openAdd}
              className="flex h-11 items-center gap-2 self-start rounded-full bg-[#6B4A32] px-5 text-[8px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#4A3222] xl:self-auto"
            >
              <Plus size={14} />
              Add Branch
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard icon={<Store size={17} />} label="Total Branches" value={String(overview.total)} detail="Registered locations" featured />
            <MetricCard icon={<Check size={17} />} label="Active Branches" value={String(overview.active)} detail="Currently operating" />
            <MetricCard icon={<Grid2X2 size={17} />} label="Total Tables" value={String(overview.tables)} detail="Across all branches" />
            <MetricCard icon={<ClipboardList size={17} />} label="Today's Orders" value={String(overview.orders)} detail="Combined for today" />
          </div>

          {branchesQuery.isLoading ? (
            <p role="status" className="mt-8 text-center text-[10px] text-[#766b63]">Loading branches...</p>
          ) : branchesQuery.isError ? (
            <p role="alert" className="mt-8 text-center text-[10px] text-red-700">Unable to load branches.</p>
          ) : branches.length === 0 ? (
            <p className="mt-8 text-center text-[10px] text-[#766b63]">No items found</p>
          ) : null}

          {selectedBranch && (
            <div className="mt-5 flex flex-col gap-3 rounded-[18px] border border-[#6B4A32]/45 border-t-2 bg-white px-4 py-4 shadow-[0_10px_30px_rgba(107,74,50,0.06)] sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="min-w-0">
                <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#a8896f]">Selected branch</p>
                <p className="mt-1 font-display text-[20px] font-semibold text-[#2b211b]">{selectedBranch.name}</p>
                <p className="mt-1 text-[9px] text-[#766b63]">{selectedBranch.address}</p>
              </div>
              <Link
                href="/dashboard"
                className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#6B4A32] px-5 text-[8px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#4A3222]"
              >
                Continue to Branch
                <ChevronRight size={13} />
              </Link>
            </div>
          )}

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {branches.map((branch) => {
              const selected = selectedId === branch.id;
              return (
                <article
                  key={branch.id}
                  className={`relative rounded-[22px] border bg-white p-5 shadow-[0_12px_40px_rgba(43,33,27,0.045)] transition ${
                    selected ? "border-[#6B4A32] ring-1 ring-[#6B4A32]/25" : "border-[#e8e1db]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[#6B4A32]/20 text-[#6B4A32]">
                          <Store size={16} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-[21px] font-semibold leading-tight text-[#2B211B]">
                            {branch.name}
                          </h3>
                          {selected && (
                            <p className="mt-1 text-[7px] font-bold uppercase tracking-[0.14em] text-[#6B4A32]">
                              Currently selected
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <StatusBadge status={branch.status} />
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setOpenMenuId((current) => (current === branch.id ? null : branch.id))}
                          className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#e8e1db] text-[#6B4A32] transition hover:border-[#6B4A32]"
                          aria-label={`More actions for ${branch.name}`}
                        >
                          <MoreHorizontal size={14} />
                        </button>
                        {openMenuId === branch.id && (
                          <div className="absolute right-0 z-10 mt-2 w-[150px] rounded-[14px] border border-[#e8e1db] bg-white p-1.5 shadow-[0_18px_50px_rgba(43,33,27,0.10)]">
                            <button
                              type="button"
                              onClick={() => openEdit(branch)}
                              className="flex h-9 w-full items-center gap-2 rounded-[10px] px-2.5 text-left text-[8px] font-bold uppercase tracking-[0.08em] text-[#6B4A32] hover:bg-[#faf9f8]"
                            >
                              <Pencil size={12} /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedId(branch.id);
                                setOpenMenuId(null);
                              }}
                              className="flex h-9 w-full items-center gap-2 rounded-[10px] px-2.5 text-left text-[8px] font-bold uppercase tracking-[0.08em] text-[#6B4A32] hover:bg-[#faf9f8]"
                            >
                              <Check size={12} /> Select
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2.5">
                    <p className="flex items-start gap-2 text-[10px] leading-5 text-[#766b63]">
                      <MapPin size={13} className="mt-0.5 shrink-0 text-[#6B4A32]" />
                      {branch.address}
                    </p>
                    <p className="flex items-center gap-2 text-[10px] text-[#766b63]">
                      <Phone size={13} className="shrink-0 text-[#6B4A32]" />
                      {branch.contact}
                    </p>
                    <p className="flex items-center gap-2 text-[10px] text-[#766b63]">
                      <UserRound size={13} className="shrink-0 text-[#6B4A32]" />
                      Manager · {branch.manager}
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#F0ECE8] pt-4">
                    <Stat label="Staff" value={String(branch.staff)} />
                    <Stat label="Tables" value={String(branch.tables)} />
                    <Stat label="Today" value={String(branch.todayOrders)} />
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(branch.id);
                        setOpenMenuId(null);
                      }}
                      className={`flex h-11 items-center justify-center rounded-full text-[8px] font-bold uppercase tracking-[0.1em] transition ${
                        selected
                          ? "bg-[#6B4A32] text-white"
                          : "border border-[#6B4A32] text-[#6B4A32] hover:bg-[#6B4A32] hover:text-white"
                      }`}
                    >
                      {selected ? "Selected" : "Select Branch"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(branch)}
                      className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#e8e1db] text-[8px] font-bold uppercase tracking-[0.1em] text-[#6B4A32] transition hover:border-[#6B4A32]"
                    >
                      <Pencil size={13} />
                      Edit
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#D9B49A] bg-white">
        <div className="flex min-h-[58px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6B4A32]" />
            <span className="text-[7px] font-bold uppercase tracking-[0.16em] text-[#766b63]">
              Restaurant system operational
            </span>
          </div>
          <span className="hidden text-[7px] uppercase tracking-[0.13em] text-[#a8896f] sm:block">
            Smart Dine · Restaurant Admin
          </span>
        </div>
      </footer>

      <AnimatePresence>
        {modalMode && (
          <BranchModal
            mode={modalMode}
            form={form}
            errors={errors}
            submitError={submitError}
            isSubmitting={isCreatingBranch || isUpdatingBranch}
            onClose={closeModal}
            onChange={setForm}
            onSubmit={submitForm}
          />
        )}
      </AnimatePresence>
    </main>
    </RoleGuard>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#6B4A32] bg-[#F4EEE9] text-[#6b4a32]">
        <Utensils size={16} strokeWidth={1.7} />
      </div>
      <div>
        <p className="font-display text-[21px] font-semibold leading-none text-[#6b4a32]">Smart Dine</p>
        <p className="mt-1 text-[7px] font-bold uppercase tracking-[0.2em] text-[#a8896f]">Restaurant Admin</p>
      </div>
    </div>
  );
}

function AdminNavigation() {
  return (
    <div className="px-3 py-6">
      <p className="mb-3 px-3 text-[7px] font-bold uppercase tracking-[0.22em] text-[#a8896f]">Workspace</p>
      <nav className="space-y-1">
        {adminNav.map((item) => {
          const Icon = item.icon;
          const active = item.label === "Branches";
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`group relative flex h-11 w-full items-center gap-3 rounded-[12px] px-3 text-left transition ${
                active
                  ? "bg-[#6b4a32] text-white shadow-[0_7px_18px_rgba(107,74,50,0.12)] ring-1 ring-inset ring-[#6B4A32]/35"
                  : "text-[#766b63] hover:bg-[#faf9f8] hover:text-[#6b4a32]"
              }`}
            >
              <Icon size={15} strokeWidth={1.7} />
              <span className="text-[9px] font-semibold tracking-[0.03em]">{item.label}</span>
              {active && <ChevronRight size={12} className="ml-auto" strokeWidth={1.8} />}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  detail,
  featured = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
  featured?: boolean;
}) {
  return (
    <div
      className={`rounded-[18px] border p-4 ${
        featured
          ? "border-[#6B4A32]/45 border-t-2 bg-[#F7F3EF] shadow-[0_10px_30px_rgba(107,74,50,0.06)]"
          : "border-[#e8e1db] bg-white"
      }`}
    >
      <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e1db] text-[#6b4a32]">
        {icon}
      </div>
      <p className="mt-5 text-[8px] font-bold uppercase tracking-[0.15em] text-[#a8896f]">{label}</p>
      <p className="mt-1 font-display text-[25px] font-semibold tracking-[-0.025em] text-[#2b211b]">{value}</p>
      <p className="mt-1 text-[8px] text-[#766b63]">{detail}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: BranchStatus }) {
  const active = status === "Active";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[7px] font-bold uppercase tracking-[0.09em] ${
        active ? "border-[#6b4a32]/20 text-[#6b4a32]" : "border-[#e8e1db] text-[#a8896f]"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-[#6B4A32]" : "border border-[#a8896f]"}`} />
      {status}
    </span>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[12px] border border-[#e8e1db] px-2 py-2.5 text-center">
      <p className="text-[7px] font-bold uppercase tracking-[0.12em] text-[#a8896f]">{label}</p>
      <p className="mt-1 font-display text-[18px] font-semibold text-[#2b211b]">{value}</p>
    </div>
  );
}

function BranchModal({
  mode,
  form,
  errors,
  submitError,
  isSubmitting,
  onClose,
  onChange,
  onSubmit,
}: {
  mode: "add" | "edit";
  form: BranchForm;
  errors: Partial<Record<keyof BranchForm, string>>;
  submitError: string;
  isSubmitting: boolean;
  onClose: () => void;
  onChange: (form: BranchForm) => void;
  onSubmit: (event: React.FormEvent) => void;
}) {
  function update<K extends keyof BranchForm>(key: K, value: BranchForm[K]) {
    onChange({ ...form, [key]: value });
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[110] flex items-end justify-center overflow-y-auto bg-[#2b211b]/20 p-3 sm:items-center sm:p-5"
    >
      <motion.form
        onSubmit={onSubmit}
        noValidate
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="my-auto w-full max-w-[560px] rounded-[24px] border border-[#e8e1db] bg-white p-5 shadow-[0_24px_70px_rgba(43,33,27,.16)] sm:p-6"
      >
        <div className="flex justify-between gap-3">
          <div>
            <p className="text-[8px] font-bold uppercase tracking-[.18em] text-[#a8896f]">Restaurant Admin</p>
            <h3 className="mt-1 font-display text-[25px] font-semibold">
              {mode === "add" ? "Add Branch" : "Edit Branch"}
            </h3>
            <p className="mt-1 text-[8px] text-[#766b63]">
              {mode === "add"
                ? "Create a new restaurant location with the details your team will use."
                : "Update this location's details. Changes appear immediately."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 shrink-0 rounded-full border border-[#e8e1db] text-[#6b4a32]"
            aria-label="Close"
          >
            <X size={15} className="mx-auto" />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <Field label="Branch Name" error={errors.name}>
            <input
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="e.g. Main Branch"
              className="h-11 w-full rounded-[12px] border border-[#e8e1db] px-3 text-[10px] outline-none focus:border-[#6b4a32]"
            />
          </Field>
          <Field label="Branch Code">
            <input
              value={form.code}
              onChange={(event) => update("code", event.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ""))}
              placeholder="e.g. MAIN-01"
              className="h-11 w-full rounded-[12px] border border-[#e8e1db] px-3 text-[10px] outline-none focus:border-[#6b4a32]"
            />
          </Field>
          <Field label="Address" error={errors.address}>
            <input
              value={form.address}
              onChange={(event) => update("address", event.target.value)}
              placeholder="Street, city"
              className="h-11 w-full rounded-[12px] border border-[#e8e1db] px-3 text-[10px] outline-none focus:border-[#6b4a32]"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Contact Number" error={errors.contact}>
              <input
                value={form.contact}
                onChange={(event) => update("contact", event.target.value)}
                placeholder="+92 3XX XXXXXXX"
                className="h-11 w-full rounded-[12px] border border-[#e8e1db] px-3 text-[10px] outline-none focus:border-[#6b4a32]"
              />
            </Field>
            <Field label="Manager">
              <input
                value={form.manager}
                onChange={(event) => update("manager", event.target.value)}
                placeholder="Optional"
                className="h-11 w-full rounded-[12px] border border-[#e8e1db] px-3 text-[10px] outline-none focus:border-[#6b4a32]"
              />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Number of Tables" error={errors.tables}>
              <input
                inputMode="numeric"
                value={form.tables}
                onChange={(event) => update("tables", event.target.value.replace(/\D/g, ""))}
                placeholder="e.g. 18"
                className="h-11 w-full rounded-[12px] border border-[#e8e1db] px-3 text-[10px] outline-none focus:border-[#6b4a32]"
              />
            </Field>
            <Field label="Status">
              <select
                value={form.status}
                onChange={(event) => update("status", event.target.value as BranchStatus)}
                className="h-11 w-full rounded-[12px] border border-[#e8e1db] bg-white px-3 text-[10px] outline-none focus:border-[#6b4a32]"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </Field>
          </div>
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-11 flex-1 rounded-full border border-[#e8e1db] text-[8px] font-bold uppercase tracking-[.1em]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-11 flex-1 rounded-full bg-[#6b4a32] text-[8px] font-bold uppercase tracking-[.1em] text-white"
            >
              {isSubmitting ? "Saving..." : mode === "add" ? "Add Branch" : "Save Changes"}
            </button>
          </div>
          {submitError && <p role="alert" className="text-[9px] text-red-700">{submitError}</p>}
        </div>
      </motion.form>
    </motion.div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[8px] font-bold uppercase tracking-[.12em] text-[#766b63]">{label}</label>
      {children}
      {error && <p className="mt-1.5 text-[8px] text-[#6b4a32]">{error}</p>}
    </div>
  );
}
