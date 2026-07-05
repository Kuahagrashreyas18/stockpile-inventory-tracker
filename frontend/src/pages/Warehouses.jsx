import { useEffect, useState } from "react";
import { Building2 } from "lucide-react";
import Spinner from "../components/Spinner";
import EmptyState from "../components/EmptyState";
import { warehouseService } from "../services/warehouseService";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function Warehouses() {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    warehouseService
      .getSummary()
      .then(setWarehouses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">Warehouses</h1>
        <p className="mt-1 text-sm text-slate-500">
          Inventory distribution across warehouse locations.
        </p>
      </div>

      {loading ? (
        <Spinner label="Loading warehouses..." />
      ) : error ? (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      ) : warehouses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <EmptyState
            icon={Building2}
            title="No warehouse data"
            description="Add items with a warehouse location to see them here."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {warehouses.map((warehouse) => (
            <div
              key={warehouse.warehouseLocation}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-50 text-accent-600">
                  <Building2 size={17} strokeWidth={2} />
                </div>
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-900">
                {warehouse.warehouseLocation}
              </p>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Items</dt>
                  <dd className="font-medium text-slate-900">{warehouse.itemCount}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Total quantity</dt>
                  <dd className="font-medium text-slate-900">{warehouse.totalQuantity}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Total value</dt>
                  <dd className="font-medium text-slate-900">
                    {currency.format(warehouse.totalValue)}
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
