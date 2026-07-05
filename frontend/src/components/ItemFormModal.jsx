import { useEffect, useState } from "react";
import Modal from "./Modal";

const CATEGORIES = ["Electronics", "Furniture", "Apparel", "Home Goods"];

const EMPTY_FORM = {
  name: "",
  category: CATEGORIES[0],
  sku: "",
  quantity: "",
  unitPrice: "",
  warehouseLocation: "",
};

export default function ItemFormModal({ open, item, onClose, onSubmit }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(
        item
          ? {
              name: item.name,
              category: item.category,
              sku: item.sku,
              quantity: String(item.quantity),
              unitPrice: String(item.unitPrice),
              warehouseLocation: item.warehouseLocation || "",
            }
          : EMPTY_FORM
      );
      setError("");
    }
  }, [open, item]);

  const handleChange = (field) => (event) =>
    setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        category: form.category,
        sku: form.sku.trim(),
        quantity: Number(form.quantity),
        unitPrice: Number(form.unitPrice),
        warehouseLocation: form.warehouseLocation.trim(),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={item ? "Edit Item" : "Add Item"}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="item-form"
            disabled={submitting}
            className="rounded-lg bg-accent-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-700 disabled:opacity-60"
          >
            {submitting ? "Saving..." : item ? "Save changes" : "Add item"}
          </button>
        </>
      }
    >
      <form id="item-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Item name
          </label>
          <input
            required
            value={form.name}
            onChange={handleChange("name")}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
            placeholder="e.g. Wireless Mouse"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Category
            </label>
            <select
              value={form.category}
              onChange={handleChange("category")}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              SKU
            </label>
            <input
              required
              value={form.sku}
              onChange={handleChange("sku")}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
              placeholder="e.g. ELE-1001"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Quantity
            </label>
            <input
              required
              type="number"
              min="0"
              value={form.quantity}
              onChange={handleChange("quantity")}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Unit price ($)
            </label>
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={form.unitPrice}
              onChange={handleChange("unitPrice")}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Warehouse location
          </label>
          <input
            value={form.warehouseLocation}
            onChange={handleChange("warehouseLocation")}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
            placeholder="e.g. Warehouse A - Aisle 3"
          />
        </div>
      </form>
    </Modal>
  );
}
