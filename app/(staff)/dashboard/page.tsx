"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

import { Brand, SidebarContent, SidebarNavigation } from "./components/sidebar";
import { Header } from "./components/header";
import { OverviewView } from "./components/views/overview-view";
import { OrdersView } from "./components/views/orders-view";
import { TablesView } from "./components/views/tables-view";
import { QrManagementView } from "./components/views/qr-management-view";
import { TableSettingsView } from "./components/views/table-settings-view";
import { MenuView } from "./components/views/menu-view";
import { StaffView } from "./components/views/staff-view";
import { SettingsView } from "./components/views/settings-view";
import { SimpleView } from "./components/views/simple-view";
import { QrModal } from "./components/modals/qr-modal";
import { TableEditModal } from "./components/modals/table-edit-modal";
import { AddItemModal } from "./components/modals/add-item-modal";
import { DeleteTableModal } from "./components/modals/delete-table-modal";
import RoleGuard from "@/components/auth/RoleGuard";
import type { ApprovalOrder, OrderApprovalMode, Table, TableStatus } from "./types";
import {
  useAddMenuItemMutation,
  useCreateCategoryMutation,
  useCreateTableMutation,
  useGetBranchesQuery,
  useGetBranchOrdersQuery,
  useGetMenuQuery,
  useGetTablesQuery,
  useToggleTableStatusMutation,
  useUpdateOrderStatusMutation,
  type BranchOrder,
  type BranchTable,
} from "../../../store/apiSlice";
import { useRestaurantBranch } from "../../../hooks/useRestaurantBranch";

function dashboardTableStatus(status: BranchTable["status"]): TableStatus {
  if (status === "AVAILABLE") return "available";
  if (status === "OCCUPIED") return "occupied";
  return "reserved";
}

function dashboardOrderState(status: BranchOrder["status"]): Table["orderState"] {
  if (status === "NEW") return "pending";
  if (status === "READY") return "ready";
  if (status === "DELIVERED") return "delivered";
  return "preparing";
}

export default function DashboardPage({
  initialSection,
}: {
  initialSection?: string;
} = {}) {
  const { branchId: statusBranchId, restaurantId, restaurant, role } = useRestaurantBranch();
  const branchesQuery = useGetBranchesQuery(restaurantId ?? "", { skip: !restaurantId });
  const branchId = statusBranchId ?? branchesQuery.data?.branches[0]?.id;
  const tablesQuery = useGetTablesQuery(branchId ?? "", {
    skip: !branchId,
    pollingInterval: 10000,
    refetchOnFocus: true,
  });
  const ordersQuery = useGetBranchOrdersQuery(
    { branchId: branchId ?? "", activeOnly: false },
    { skip: !branchId, pollingInterval: 5000, refetchOnFocus: true },
  );
  const menuQuery = useGetMenuQuery(branchId ?? "", {
    skip: !branchId,
    pollingInterval: 30000,
  });
  const [createTable, { isLoading: isCreatingTable }] = useCreateTableMutation();
  const [toggleTableStatus] = useToggleTableStatusMutation();
  const [updateOrderStatus] = useUpdateOrderStatusMutation();
  const [createCategory, { isLoading: isCreatingCategory }] = useCreateCategoryMutation();
  const [addMenuItem, { isLoading: isAddingMenuItem }] = useAddMenuItemMutation();
  const [selectedSection, setSelectedSection] = useState(initialSection);
  const activeSection =
    selectedSection ??
    (role === "WAITER" ? "Tables" : role === "KITCHEN" || role === "CASHIER" ? "Orders" : "Overview");
  const [floorPositions, setFloorPositions] = useState<Record<string, { x: number; y: number }>>({});
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addItemOpen, setAddItemOpen] = useState(false);
  const [addTableOpen, setAddTableOpen] = useState(false);
  const [tableCapacity, setTableCapacity] = useState("4");
  const [tableSubmitError, setTableSubmitError] = useState("");
  const [menuSubmitError, setMenuSubmitError] = useState("");
  const [qrOpen, setQrOpen] = useState(false);
  const [qrTableId, setQrTableId] = useState("T-01");
  const [approvalMode, setApprovalMode] = useState<OrderApprovalMode>("manual");
  const [autoApproveTables, setAutoApproveTables] = useState<string[]>([]);
  const [tableEditOpen, setTableEditOpen] = useState(false);
  const [editingTableId, setEditingTableId] = useState("T-01");
  const [deleteTableId, setDeleteTableId] = useState<string | null>(null);
  const [createdTableForQr, setCreatedTableForQr] = useState<Table | null>(null);
  const lastPendingCount = useRef(0);
  const backendOrders = ordersQuery.data?.orders ?? [];

  const tables = useMemo<Table[]>(
    () =>
      (tablesQuery.data?.tables ?? []).map((table, index) => {
        const tableId = `T-${table.table_number}`;
        const activeOrder = backendOrders.find((order) => order.table_id === table.id && !["DELIVERED", "CANCELLED", "VOIDED"].includes(order.status));
        return {
          id: tableId,
          backendId: table.id,
          qrPublicId: table.qr_public_id,
          isActive: table.is_active,
          name: `Table ${table.table_number}`,
          seats: table.capacity,
          status: dashboardTableStatus(table.status),
          order: activeOrder?.order_number,
          orderLocked: Boolean(activeOrder),
          orderState: activeOrder ? dashboardOrderState(activeOrder.status) : undefined,
          ...(floorPositions[tableId] ?? {
            x: 10 + (index % 4) * 24,
            y: 14 + Math.floor(index / 4) * 28,
          }),
        };
      }),
    [backendOrders, floorPositions, tablesQuery.data],
  );
  const approvalOrders = useMemo<ApprovalOrder[]>(
    () => backendOrders.map((order) => ({
      id: order.order_number,
      backendId: order.id,
      table: `T-${order.table_number}`,
      amount: order.total,
      items: order.items.map((item) => `${item.name} ×${item.quantity}`),
      status: order.status === "NEW" ? "pending" : ["CANCELLED", "VOIDED"].includes(order.status) ? "blocked" : "approved",
    })),
    [backendOrders],
  );
  const recentOrderRows = useMemo(
    () => backendOrders.slice(0, 5).map((order) => ({
      id: order.order_number,
      table: `T-${order.table_number}`,
      amount: order.total,
      status: order.status === "NEW" ? "New" : order.status === "READY" ? "Ready" : order.status === "DELIVERED" ? "Delivered" : "Preparing",
      time: order.created_at ? new Date(order.created_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "—",
    })),
    [backendOrders],
  );
  const overviewStats = useMemo(() => {
    const today = new Date().toDateString();
    const todaysOrders = backendOrders.filter((order) =>
      order.created_at && new Date(order.created_at).toDateString() === today &&
      !["CANCELLED", "VOIDED"].includes(order.status),
    );
    return {
      todayOrders: todaysOrders.length,
      todayRevenue: todaysOrders.reduce((total, order) => total + order.total, 0),
      preparingOrders: backendOrders.filter((order) => ["NEW", "ACCEPTED", "PREPARING"].includes(order.status)).length,
    };
  }, [backendOrders]);
  const menuItems = useMemo(
    () => menuQuery.data?.menu.flatMap((category) => category.items.map((item) => ({
      id: item.id,
      name: item.name,
      category: category.category_name,
      price: item.price,
      available: item.is_available,
      description: item.description ?? "",
      image: item.image_url ?? "",
    }))) ?? [],
    [menuQuery.data],
  );
  const blockedTables = useMemo(
    () => (tablesQuery.data?.tables ?? []).filter((table) => !table.is_active).map((table) => `T-${table.table_number}`),
    [tablesQuery.data],
  );
  const qrTable = createdTableForQr ?? tables.find((item) => item.id === qrTableId) ?? tables[0];

  const tableCounts = useMemo(
    () => ({
      occupied: tables.filter((table) => table.status === "occupied").length,
      available: tables.filter((table) => table.status === "available").length,
      reserved: tables.filter((table) => table.status === "reserved").length,
    }),
    [tables],
  );

  const occupancy = tables.length ? Math.round((tableCounts.occupied / tables.length) * 100) : 0;

  function selectSection(section: string) {
    setSelectedSection(section);
    setMobileMenuOpen(false);
  }

  function addTableAndGenerateQr() {
    setTableCapacity("4");
    setTableSubmitError("");
    setAddTableOpen(true);
  }

  async function submitNewTable(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      branchId,
      table_number: String(tables.reduce((max, table) => Math.max(max, Number(table.id.replace("T-", "")) || 0), 0) + 1).padStart(2, "0"),
      capacity: Number(tableCapacity),
    };
    console.log("Form payload:", payload);
    if (!branchId) {
      setTableSubmitError("Branch information is still loading. Try again shortly.");
      return;
    }
    const seats = Number(tableCapacity);
    if (!Number.isInteger(seats) || seats < 1 || seats > 30) {
      setTableSubmitError("Enter a capacity from 1 to 30.");
      return;
    }
    const nextNumber = tables.reduce((max, table) => Math.max(max, Number(table.id.replace("T-", "")) || 0), 0) + 1;
    setTableSubmitError("");
    try {
      const result = await createTable({
        branchId,
        table_number: String(nextNumber).padStart(2, "0"),
        capacity: seats,
      }).unwrap();
      const number = result.table.table_number;
      const displayId = `T-${number}`;
      setCreatedTableForQr({
        id: displayId,
        backendId: result.table.id,
        qrPublicId: result.table.qr_id,
        isActive: true,
        name: `Table ${number}`,
        seats,
        status: "available",
        x: 8,
        y: 8,
      });
      setQrTableId(displayId);
      setQrOpen(true);
      setAddTableOpen(false);
      setTableCapacity("4");
      setSelectedSection("QR Management");
    } catch (error) {
      console.error("[submitNewTable] failed", error);
      setTableSubmitError(error instanceof Error ? error.message : "Unable to create table.");
    }
  }

  function moveTable(tableId: string, x: number, y: number) {
    setFloorPositions((current) => ({
      ...current,
      [tableId]: { x: Math.min(96, Math.max(0, x)), y: Math.min(92, Math.max(0, y)) },
    }));
  }

  function openTableQr(id: string) {
    setQrTableId(id);
    setQrOpen(true);
  }

  function requestDeleteTable(id: string) {
    setDeleteTableId(id);
  }

  function confirmDeleteTable() {
    if (!deleteTableId) return;
    const table = tables.find((item) => item.id === deleteTableId);
    if (table?.backendId) {
      void toggleTableStatus({ tableId: table.backendId, status: "OUT_OF_SERVICE" });
    }
    if (qrTableId === deleteTableId) setQrOpen(false);
    setDeleteTableId(null);
  }

  function toggleAllAutoApprove(enabled: boolean) {
    setAutoApproveTables(enabled ? tables.map((table) => table.id) : []);
  }

  function approveOrder(orderId: string) {
    const order = approvalOrders.find((item) => item.id === orderId);
    if (!order || blockedTables.includes(order.table)) return;
    void updateOrderStatus({ orderId: order.backendId ?? order.id, status: "ACCEPTED" });
  }

  function blockOrder(orderId: string) {
    const order = approvalOrders.find((item) => item.id === orderId);
    if (!order) return;
    void updateOrderStatus({ orderId: order.backendId ?? order.id, status: "CANCELLED" });
  }

  function rejectOrder(orderId: string) {
    blockOrder(orderId);
  }

  function toggleTableBlock(tableId: string) {
    const table = tables.find((item) => item.id === tableId);
    if (table?.backendId) void toggleTableStatus({ tableId: table.backendId });
  }

  function toggleAutoTable(tableId: string) {
    setAutoApproveTables((current) => current.includes(tableId) ? current.filter((id) => id !== tableId) : [...current, tableId]);
  }

  useEffect(() => {
    if (approvalMode === "manual") return;
    approvalOrders.filter((order) => order.status === "pending" && !blockedTables.includes(order.table)).forEach((order) => {
      const shouldApprove = approvalMode === "all" || autoApproveTables.includes(order.table);
      if (shouldApprove) approveOrder(order.id);
    });
  }, [approvalMode, autoApproveTables, blockedTables]);

  useEffect(() => {
    const pendingCount = approvalOrders.filter((order) => order.status === "pending").length;
    if (pendingCount > lastPendingCount.current) {
      try {
        const audioWindow = window as Window & { webkitAudioContext?: typeof AudioContext };
        const AudioCtx = window.AudioContext || audioWindow.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(880, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.16);
          gain.gain.setValueAtTime(0.0001, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.24);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.25);
          window.setTimeout(() => ctx.close(), 350);
        }
      } catch {}
    }
    lastPendingCount.current = pendingCount;
  }, [approvalOrders]);

  function openTableEdit(tableId: string) {
    setEditingTableId(tableId);
    setTableEditOpen(true);
  }

  function saveTableSettings(settings: { name: string; seats: number; status: TableStatus }) {
    const table = tables.find((item) => item.id === editingTableId);
    if (table?.backendId && !table.orderLocked) {
      const status = settings.status === "available" ? "AVAILABLE" : settings.status === "occupied" ? "OCCUPIED" : "SETTLING";
      void toggleTableStatus({ tableId: table.backendId, status });
    }
    setTableEditOpen(false);
  }

  function cycleTable(tableId: string) {
    const table = tables.find((item) => item.id === tableId);
    if (!table?.backendId || table.orderLocked) return;
    const status = table.status === "available"
      ? "OCCUPIED"
      : table.status === "occupied"
        ? "BILL_REQUESTED"
        : "AVAILABLE";
    void toggleTableStatus({ tableId: table.backendId, status });
  }

  async function createMenuItem(item: {
    name: string;
    category: string;
    price: number;
    description: string;
    image?: string;
  }): Promise<boolean> {
    const payload = { branchId, item };
    console.log("Form payload:", payload);
    if (!branchId) {
      setMenuSubmitError("Branch information is still loading. Try again shortly.");
      return false;
    }
    setMenuSubmitError("");
    try {
      let category = menuQuery.data?.menu.find(
        (entry) => entry.category_name.toLowerCase() === item.category.toLowerCase(),
      );
      if (!category) {
        const created = await createCategory({ branchId, name: item.category }).unwrap();
        category = {
          category_id: created.category.id,
          category_name: created.category.name,
          items: [],
        };
      }
      await addMenuItem({
        branchId,
        data: {
          name: item.name,
          description: item.description,
          image_url: item.image || null,
          price: item.price,
          category_id: category.category_id,
        },
      }).unwrap();
      setAddItemOpen(false);
      setSelectedSection("Menu");
      return true;
    } catch (error) {
      console.error("[createMenuItem] failed", error);
      setMenuSubmitError(error instanceof Error ? error.message : "Unable to create menu item.");
      return false;
    }
  }

  function openAddMenuItem() {
    setMenuSubmitError("");
    setAddItemOpen(true);
  }

  return (
    <RoleGuard allowedRoles={["OWNER", "MANAGER", "WAITER", "KITCHEN", "CASHIER"]}>
    <main className="flex min-h-screen w-full bg-white text-[#2b211b]">
      {/* 
        ======================================================================
        DESKTOP SIDEBAR (FIXED)
        Yeh code gayab tha jiski wajah se aapko screen par menu nazar nahi aaraha tha.
        ======================================================================
      */}
      <aside className="hidden w-[280px] shrink-0 flex-col border-r border-[#e8e1db] bg-white lg:flex">
        <SidebarContent activeSection={activeSection} onSelect={selectSection} role={role} />
      </aside>

      {/* 
        ======================================================================
        MOBILE SIDEBAR
        ======================================================================
      */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-[80] bg-[#2b211b]/35 backdrop-blur-[2px] lg:hidden"
              aria-label="Close menu"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              className="fixed inset-y-0 left-0 z-[90] w-[300px] border-r border-[#6B4A32]/20 bg-white shadow-[18px_0_50px_rgba(43,33,27,0.14)] lg:hidden"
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
                <div className="flex-1">
                  <SidebarNavigation activeSection={activeSection} onSelect={selectSection} />
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* 
        ======================================================================
        MAIN CONTENT AREA
        ======================================================================
      */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <Header
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          showNotifications={showNotifications}
          onToggleNotifications={() => setShowNotifications((value) => !value)}
          approvalOrders={approvalOrders}
          onApprove={approveOrder}
          onReject={rejectOrder}
        />

        {/* Active workspace */}
        <section className="flex-1 w-full bg-[#FFF9F5] px-4 py-7 sm:px-7 sm:py-8 lg:px-10 lg:py-9">
          <div className="mx-auto max-w-[1500px]">
            {activeSection === "Overview" && (
              <OverviewView occupancy={occupancy} tableCounts={tableCounts} tables={tables} orders={recentOrderRows} stats={overviewStats} cycleTable={cycleTable} onAdd={openAddMenuItem} onSelect={selectSection} onQr={openTableQr} onAddTable={addTableAndGenerateQr} blockedTables={blockedTables} toggleBlock={toggleTableBlock} />
            )}
            {activeSection === "Orders" && <OrdersView orders={recentOrderRows} onSelect={selectSection} />}
            {activeSection === "Tables" && <TablesView tables={tables} tableCounts={tableCounts} occupancy={occupancy} cycleTable={cycleTable} onQr={openTableQr} onAddTable={addTableAndGenerateQr} blockedTables={blockedTables} toggleBlock={toggleTableBlock} onEdit={openTableEdit} onMoveTable={moveTable} />}
            {activeSection === "QR Management" && <QrManagementView tables={tables} onGenerate={() => addTableAndGenerateQr()} onOpen={openTableQr} />}
            {activeSection === "Table Settings" && <TableSettingsView tables={tables} blockedTables={blockedTables} autoTables={autoApproveTables} onOpenQr={openTableQr} onAddTable={()=>addTableAndGenerateQr()} onToggleBlock={toggleTableBlock} onToggleAuto={toggleAutoTable} onEdit={openTableEdit} onDelete={requestDeleteTable} onToggleAllAuto={toggleAllAutoApprove} />}
            {activeSection === "Menu" && <MenuView items={menuItems} onAdd={openAddMenuItem} />}
            {activeSection === "Staff" && <StaffView />}
            {activeSection === "Analytics" && <SimpleView title="Reports & Analytics" eyebrow="Insights · Today" description="Review sales, order volume, average order value, top items and dining activity." rows={["Sales · Rs. 214,600 · Today","Orders · 128 · Today","Average Order Value · Rs. 1,676","Top Item · Butter Chicken Karahi"]} />}
            {activeSection === "Billing" && <SimpleView title="Billing & Plans" eyebrow="Billing · Restaurant" description="Review your Smart Dine subscription, invoices and restaurant billing activity." rows={["Growth Plan · Rs. 18,000 / month","Next renewal · Oct 1, 2026","INV-1042 · Rs. 18,000 · Paid","INV-1031 · Rs. 18,000 · Paid"]} />}
            {activeSection === "Settings" && <SettingsView />}
          </div>
        </section>

        <AnimatePresence>
          {qrOpen && qrTable && <QrModal table={qrTable} restaurantName={restaurant?.name ?? ""} branchName={restaurant?.branch_name ?? ""} onClose={() => { setQrOpen(false); setCreatedTableForQr(null); }} />}
        </AnimatePresence>

        <AnimatePresence>
          {addTableOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[110] flex items-end justify-center bg-[#2B211B]/25 p-4 sm:items-center">
              <motion.form noValidate onSubmit={submitNewTable} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full max-w-[440px] space-y-4 rounded-[20px] border border-[#E8E1DB] bg-white p-5 shadow-[0_24px_70px_rgba(43,33,27,0.18)]">
                <div className="flex items-start justify-between gap-3">
                  <div><p className="text-[8px] font-bold uppercase tracking-[0.18em] text-[#A8896F]">Dining floor</p><h2 className="mt-1 font-display text-[24px] font-semibold text-[#2B211B]">Add Table</h2><p className="mt-1 text-[9px] text-[#766B63]">Table {String(tables.reduce((max, table) => Math.max(max, Number(table.id.replace("T-", "")) || 0), 0) + 1).padStart(2, "0")} will receive a new QR identity.</p></div>
                  <button type="button" onClick={() => setAddTableOpen(false)} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E1DB] text-[#6B4A32]"><X size={15} /></button>
                </div>
                <label htmlFor="new-table-capacity" className="block text-[8px] font-bold uppercase tracking-[0.12em] text-[#766B63]">Seats</label>
                <input id="new-table-capacity" type="number" min="1" max="30" required value={tableCapacity} onChange={(event) => setTableCapacity(event.target.value)} className="h-11 w-full rounded-[12px] border border-[#E8E1DB] px-3 text-[11px] outline-none focus:border-[#6B4A32]" />
                {tableSubmitError && <p role="alert" className="text-[9px] text-red-700">{tableSubmitError}</p>}
                <div className="flex gap-3 pt-1"><button type="button" onClick={() => setAddTableOpen(false)} className="h-11 flex-1 rounded-full border border-[#E8E1DB] text-[8px] font-bold uppercase">Cancel</button><button type="submit" disabled={isCreatingTable} className="h-11 flex-1 rounded-full bg-[#6B4A32] text-[8px] font-bold uppercase text-white disabled:cursor-wait disabled:opacity-60">{isCreatingTable ? "Creating…" : "Create Table"}</button></div>
              </motion.form>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {tableEditOpen && <TableEditModal table={tables.find((item) => item.id === editingTableId) ?? tables[0]} onClose={() => setTableEditOpen(false)} onSave={saveTableSettings} />}
        </AnimatePresence>

        <AnimatePresence>
          {addItemOpen && (
            <AddItemModal
              onClose={() => setAddItemOpen(false)}
              onAdd={createMenuItem}
            />
          )}
        </AnimatePresence>
        {addItemOpen && menuSubmitError && (
          <p role="alert" className="fixed bottom-5 left-1/2 z-[150] w-[min(92vw,420px)] -translate-x-1/2 rounded-xl border border-red-200 bg-white px-4 py-3 text-center text-[10px] text-red-700 shadow-lg">
            {menuSubmitError}{isCreatingCategory || isAddingMenuItem ? " Saving…" : ""}
          </p>
        )}

        <footer className="border-t border-[#D9B49A] bg-white">
          <div className="flex min-h-[58px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6B4A32]" />
              <span className="text-[7px] font-bold uppercase tracking-[0.16em] text-[#766b63]">
                Restaurant system operational
              </span>
            </div>
            <span className="hidden text-[7px] uppercase tracking-[0.13em] text-[#a8896f] sm:block">
              Smart Dine · Restaurant Console
            </span>
          </div>
        </footer>
      </div>


      <DeleteTableModal
        open={Boolean(deleteTableId)}
        onCancel={() => setDeleteTableId(null)}
        onConfirm={confirmDeleteTable}
      />
    </main>
    </RoleGuard>
  );
}
