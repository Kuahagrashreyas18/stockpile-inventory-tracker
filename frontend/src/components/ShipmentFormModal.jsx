import { useEffect, useState } from "react";
import Modal from "./Modal";

const STATUSES = [
  { value: "PENDING", label: "Pending" },
  { value: "IN_TRANSIT", label: "In Transit" },
  { value: "DELIVERED", label: "Delivered" },
];

const emptyForm = (items) => ({
  itemId: items[0]?.id ? String(items[0].id) : "",
  quantity: "",
  status: "PENDING",
  origin: "",
  destination: "",
  shippedDate: "",
  expectedDelivery: "",
});

export default function ShipmentFormModal({ open, shipment, items, onClose, onSubmit }) {
  const [form, setForm] = useState(emptyForm(items));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(
        shipment
          ? {
              itemId: String(shipment.itemId),
              quantity: String(shipment.quantity),
              status: shipment.status,
              origin: shipment.origin,
              destination: shipment.destination,
              shippedDate: shipment.shippedDate || "",
              expectedDelivery: shipment.expectedDelivery || "",
            }
          : emptyForm(items)
      );
      setError("");
    }
  }, [open, shipment, items]);

  const handleChange = (field) => (event) =>
    setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const selectedItem = items.find((item) => String(item.id) === form.itemId);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await onSubmit({
        itemId: Number(form.itemId),
        quantity: Number(form.quantity),
        status: form.status,
        origin: form.origin.trim(),
        destination: form.destination.trim(),
        shippedDate: form.shippedDate || null,
        expectedDelivery: form.expectedDelivery || null,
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
      title={shipment ? "Edit Shipment" : "Add Shipment"}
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
            form="shipment-form"
            disabled={submitting}
            className="rounded-lg bg-accent-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-700 disabled:opacity-60"
          >
            {submitting ? "Saving..." : shipment ? "Save changes" : "Add shipment"}
          </button>
        </>
      }
    >
      <form id="shipment-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Item
          </label>
          <select
            required
            value={form.itemId}
            onChange={handleChange("itemId")}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
          >
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.sku})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Quantity
            </label>
            <input
              required
              type="number"
              min="1"
              value={form.quantity}
              onChange={handleChange("quantity")}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
            />
            {selectedItem && (
              <p className="mt-1 text-xs text-slate-400">{selectedItem.quantity} in stock</p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Status
            </label>
            <select
              value={form.status}
              onChange={handleChange("status")}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
            >
              {STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Origin
            </label>
            <input
              required
              value={form.origin}
              onChange={handleChange("origin")}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
              placeholder="e.g. Shenzhen, CN"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Destination
            </label>
            <input
              required
              value={form.destination}
              onChange={handleChange("destination")}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
              placeholder="e.g. Warehouse A, Chicago"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Shipped date
            </label>
            <input
              type="date"
              value={form.shippedDate}
              onChange={handleChange("shippedDate")}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Expected delivery
            </label>
            <input
              type="date"
              value={form.expectedDelivery}
              onChange={handleChange("expectedDelivery")}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
