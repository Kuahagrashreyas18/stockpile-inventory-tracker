import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, PackageSearch, Search, Download, History } from "lucide-react";
import Spinner from "../components/Spinner";
import EmptyState from "../components/EmptyState";
import StockBadge from "../components/StockBadge";
import ItemFormModal from "../components/ItemFormModal";
import ConfirmDialog from "../components/ConfirmDialog";
import Pagination from "../components/Pagination";
import SortableHeader from "../components/SortableHeader";
import FilterBar from "../components/FilterBar";
import StockHistoryPanel from "../components/StockHistoryPanel";
import { useAuth } from "../context/AuthContext";
import { itemService } from "../services/itemService";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const CATEGORIES = ["Electronics", "Furniture", "Apparel", "Home Goods"];

const EMPTY_FILTERS = {
  category: "",
  warehouseLocation: "",
  minQuantity: "",
  maxQuantity: "",
  minPrice: "",
  maxPrice: "",
};

const EMPTY_PAGE = { content: [], totalPages: 0, totalElements: 0, number: 0 };

export default function Inventory() {
  const { isAdmin } = useAuth();
  const [pageData, setPageData] = useState(EMPTY_PAGE);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState({ field: "name", direction: "asc" });
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [historyItem, setHistoryItem] = useState(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(0);
    }, 350);
    return () => clearTimeout(timeout);
  }, [search]);

  const activeFilterCount = useMemo(
    () => Object.values(filters).filter((v) => v !== "").length,
    [filters]
  );

  const loadItems = (showFullLoading = false) => {
    if (showFullLoading) setLoading(true);
    else setRefreshing(true);

    return itemService
      .search({
        name: debouncedSearch,
        ...filters,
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
    loadItems(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadItems(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, filters, sort, page, pageSize]);

  const handleFilterChange = (field) => (event) => {
    setFilters((prev) => ({ ...prev, [field]: event.target.value }));
    setPage(0);
  };

  const handleClearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setSearch("");
    setDebouncedSearch("");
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
    setEditingItem(null);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleSubmit = async (payload) => {
    if (editingItem) {
      await itemService.update(editingItem.id, payload);
    } else {
      await itemService.create(payload);
    }
    setModalOpen(false);
    await loadItems();
  };

  const handleDelete = async () => {
    await itemService.remove(deletingItem.id);
    setDeletingItem(null);
    await loadItems();
  };

  const items = pageData.content;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Inventory
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage stock levels across all warehouse locations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => itemService.exportCsv()}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
          >
            <Download size={16} />
            Export CSV
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={openAddModal}
              className="flex items-center gap-2 rounded-lg bg-accent-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-accent-700"
            >
              <Plus size={16} />
              Add Item
            </button>
          )}
        </div>
      </div>

      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search items by name..."
          className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
        />
      </div>

      <FilterBar activeCount={activeFilterCount} onClear={handleClearFilters}>
        <select
          value={filters.category}
          onChange={handleFilterChange("category")}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <input
          value={filters.warehouseLocation}
          onChange={handleFilterChange("warehouseLocation")}
          placeholder="Warehouse location"
          className="w-44 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
        />

        <div className="flex items-center gap-1.5">
          <input
            type="number"
            value={filters.minQuantity}
            onChange={handleFilterChange("minQuantity")}
            placeholder="Min qty"
            className="w-24 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
          />
          <span className="text-slate-300">&ndash;</span>
          <input
            type="number"
            value={filters.maxQuantity}
            onChange={handleFilterChange("maxQuantity")}
            placeholder="Max qty"
            className="w-24 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <input
            type="number"
            value={filters.minPrice}
            onChange={handleFilterChange("minPrice")}
            placeholder="Min $"
            className="w-24 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
          />
          <span className="text-slate-300">&ndash;</span>
          <input
            type="number"
            value={filters.maxPrice}
            onChange={handleFilterChange("maxPrice")}
            placeholder="Max $"
            className="w-24 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
          />
        </div>
      </FilterBar>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <Spinner label="Loading inventory..." />
        ) : error ? (
          <div className="px-4 py-6 text-sm text-red-700">{error}</div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title="No items found"
            description="Try adjusting your search or filters."
          />
        ) : (
          <div className={refreshing ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <SortableHeader label="Name" sortKey="name" sort={sort} onSort={handleSort} />
                  <SortableHeader label="Category" sortKey="category" sort={sort} onSort={handleSort} />
                  <th className="px-5 py-3 font-medium">SKU</th>
                  <SortableHeader label="Quantity" sortKey="quantity" sort={sort} onSort={handleSort} />
                  <SortableHeader label="Price" sortKey="unitPrice" sort={sort} onSort={handleSort} />
                  <th className="px-5 py-3 font-medium">Location</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setHistoryItem(item)}
                    className="cursor-pointer transition-colors hover:bg-slate-50/60"
                  >
                    <td className="px-5 py-3.5 font-medium text-slate-900">{item.name}</td>
                    <td className="px-5 py-3.5 text-slate-600">{item.category}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{item.sku}</td>
                    <td className="px-5 py-3.5">
                      <StockBadge quantity={item.quantity} lowStock={item.lowStock} />
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {currency.format(item.unitPrice)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{item.warehouseLocation}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setHistoryItem(item);
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                          aria-label={`View history for ${item.name}`}
                        >
                          <History size={15} />
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                openEditModal(item);
                              }}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                              aria-label={`Edit ${item.name}`}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                setDeletingItem(item);
                              }}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                              aria-label={`Delete ${item.name}`}
                            >
                              <Trash2 size={15} />
                            </button>
                          </>
                        )}
                      </div>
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

      <ItemFormModal
        open={modalOpen}
        item={editingItem}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={Boolean(deletingItem)}
        title="Delete item"
        message={`Are you sure you want to delete "${deletingItem?.name}"? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeletingItem(null)}
      />

      <StockHistoryPanel item={historyItem} onClose={() => setHistoryItem(null)} />
    </div>
  );
}
