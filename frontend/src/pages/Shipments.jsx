import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Ship, Download } from "lucide-react";
import Spinner from "../components/Spinner";
import EmptyState from "../components/EmptyState";
import StatusBadge from "../components/StatusBadge";
import ShipmentFormModal from "../components/ShipmentFormModal";
import ConfirmDialog from "../components/ConfirmDialog";
import Pagination from "../components/Pagination";
import SortableHeader from "../components/SortableHeader";
import FilterBar from "../components/FilterBar";
import MultiSelectDropdown from "../components/MultiSelectDropdown";
import { useAuth } from "../context/AuthContext";
import { shipmentService } from "../services/shipmentService";
import { itemService } from "../services/itemService";

const STATUS_OPTIONS = [
  { value: "PENDING", label: "Pending" },
  { value: "IN_TRANSIT", label: "In Transit" },
  { value: "DELIVERED", label: "Delivered" },
];

const EMPTY_FILTERS = {
  statuses: [],
  origin: "",
  destination: "",
  shippedFrom: "",
  shippedTo: "",
};

const EMPTY_PAGE = { content: [], totalPages: 0, totalElements: 0, number: 0 };

function formatDate(value) {
  if (!value) return "—";
  return new Date(value + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function Shipments() {
  const { isAdmin } = useAuth();
  const [pageData, setPageData] = useState(EMPTY_PAGE);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState({ field: "shippedDate", direction: "desc" });
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingShipment, setEditingShipment] = useState(null);
  const [deletingShipment, setDeletingShipment] = useState(null);

  const activeFilterCount = useMemo(
    () =>
      (filters.statuses.length > 0 ? 1 : 0) +
      ["origin", "destination", "shippedFrom", "shippedTo"].filter((k) => filters[k] !== "")
        .length,
    [filters]
  );

  const loadShipments = (showFullLoading = false) => {
    if (showFullLoading) setLoading(true);
    else setRefreshing(true);

    return shipmentService
      .search({
        status: filters.statuses,
        origin: filters.origin,
        destination: filters.destination,
        shippedFrom: filters.shippedFrom,
        shippedTo: filters.shippedTo,
        page,
        size: pageSize,
        sort: `${sort.field},${sort.direction}`,
      })
      .then(setPageData)
      .catch((err) => setError(err.message))
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([
      shipmentService.search({ page: 0, size: pageSize, sort: `${sort.field},${sort.direction}` }),
      itemService.getAll(),
    ])
      .then(([shipmentPage, itemData]) => {
        setPageData(shipmentPage);
        setItems(itemData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (loading) return;
    loadShipments(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, sort, page, pageSize]);

  const handleFilterChange = (field) => (event) => {
    setFilters((prev) => ({ ...prev, [field]: event.target.value }));
    setPage(0);
  };

  const handleStatusChange = (statuses) => {
    setFilters((prev) => ({ ...prev, statuses }));
    setPage(0);
  };

  const handleClearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setPage(0);
  };

  const handleSort = (field) => {
    setSort((prev) =>
      prev.field === field
        ? { field, direction: prev.direction === "asc" ? "desc" : "asc" }
        : { field, direction: "asc" }
    );
  };

  const openAddModal = () => {
    setEditingShipment(null);
    setModalOpen(true);
  };

  const openEditModal = (shipment) => {
    setEditingShipment(shipment);
    setModalOpen(true);
  };

  const handleSubmit = async (payload) => {
    if (editingShipment) {
      await shipmentService.update(editingShipment.id, payload);
    } else {
      await shipmentService.create(payload);
    }
    setModalOpen(false);
    const freshItems = await itemService.getAll();
    setItems(freshItems);
    await loadShipments();
  };

  const handleDelete = async () => {
    await shipmentService.remove(deletingShipment.id);
    setDeletingShipment(null);
    const freshItems = await itemService.getAll();
    setItems(freshItems);
    await loadShipments();
  };

  const shipments = pageData.content;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Shipments
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track inbound and outbound shipments by status.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shipmentService.exportCsv()}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
          >
            <Download size={16} />
            Export CSV
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={openAddModal}
              disabled={items.length === 0}
              className="flex items-center gap-2 rounded-lg bg-accent-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus size={16} />
              Add Shipment
            </button>
          )}
        </div>
      </div>

      <FilterBar activeCount={activeFilterCount} onClear={handleClearFilters}>
        <MultiSelectDropdown
          label="Status"
          options={STATUS_OPTIONS}
          selected={filters.statuses}
          onChange={handleStatusChange}
        />
        <input
          value={filters.origin}
          onChange={handleFilterChange("origin")}
          placeholder="Origin"
          className="w-36 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
        />
        <input
          value={filters.destination}
          onChange={handleFilterChange("destination")}
          placeholder="Destination"
          className="w-36 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
        />
        <div className="flex items-center gap-1.5">
          <input
            type="date"
            value={filters.shippedFrom}
            onChange={handleFilterChange("shippedFrom")}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
          />
          <span className="text-slate-300">&ndash;</span>
          <input
            type="date"
            value={filters.shippedTo}
            onChange={handleFilterChange("shippedTo")}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
          />
        </div>
      </FilterBar>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <Spinner label="Loading shipments..." />
        ) : error ? (
          <div className="px-4 py-6 text-sm text-red-700">{error}</div>
        ) : shipments.length === 0 ? (
          <EmptyState
            icon={Ship}
            title="No shipments found"
            description="Try adjusting your filters, or add a new shipment."
          />
        ) : (
          <div className={refreshing ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3 font-medium">Item</th>
                  <th className="px-5 py-3 font-medium">Qty</th>
                  <SortableHeader label="Status" sortKey="status" sort={sort} onSort={handleSort} />
                  <SortableHeader label="Origin" sortKey="origin" sort={sort} onSort={handleSort} />
                  <SortableHeader label="Destination" sortKey="destination" sort={sort} onSort={handleSort} />
                  <SortableHeader label="Shipped" sortKey="shippedDate" sort={sort} onSort={handleSort} />
                  <SortableHeader label="Expected" sortKey="expectedDelivery" sort={sort} onSort={handleSort} />
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shipments.map((shipment) => (
                  <tr key={shipment.id} className="transition-colors hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-900">{shipment.itemName}</div>
                      <div className="font-mono text-xs text-slate-400">{shipment.itemSku}</div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{shipment.quantity}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={shipment.status} />
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{shipment.origin}</td>
                    <td className="px-5 py-3.5 text-slate-600">{shipment.destination}</td>
                    <td className="px-5 py-3.5 text-slate-600">{formatDate(shipment.shippedDate)}</td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {formatDate(shipment.expectedDelivery)}
                    </td>
                    <td className="px-5 py-3.5">
                      {isAdmin && (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(shipment)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                            aria-label={`Edit shipment for ${shipment.itemName}`}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingShipment(shipment)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                            aria-label={`Delete shipment for ${shipment.itemName}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination
              page={pageData.number}
              totalPages={pageData.totalPages}
              totalElements={pageData.totalElements}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(0);
              }}
            />
          </div>
        )}
      </div>

      <ShipmentFormModal
        open={modalOpen}
        shipment={editingShipment}
        items={items}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={Boolean(deletingShipment)}
        title="Delete shipment"
        message={`Are you sure you want to delete the shipment for "${deletingShipment?.itemName}"? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeletingShipment(null)}
      />
    </div>
  );
}
