import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Spinner from "../components/Spinner";
import { reportService } from "../services/reportService";
import { itemService } from "../services/itemService";
import { shipmentService } from "../services/shipmentService";

const CATEGORY_COLORS = ["#2a78d6", "#1baf7a", "#eda100", "#008300", "#4a3aa7"];

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

function CategoryTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-md">
      <p className="font-medium text-slate-900">{item.category}</p>
      <p className="text-slate-500">
        {item.itemCount} items &middot; {item.totalQuantity} units
      </p>
    </div>
  );
}

function TimeSeriesTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-md">
      <p className="font-medium text-slate-900">{label}</p>
      <p className="text-slate-500">{payload[0].value} shipments</p>
    </div>
  );
}

export default function Reports() {
  const [categoryData, setCategoryData] = useState([]);
  const [timeSeriesData, setTimeSeriesData] = useState([]);
  const [topItems, setTopItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [dateRange, setDateRange] = useState({ startDate: "", endDate: "" });

  const loadReports = (showFullLoading = false) => {
    if (showFullLoading) setLoading(true);
    else setRefreshing(true);

    return Promise.all([
      reportService.getInventoryByCategory(),
      reportService.getShipmentsOverTime(dateRange),
      reportService.getTopItemsByShipmentVolume(dateRange),
    ])
      .then(([categories, timeSeries, top]) => {
        setCategoryData(categories);
        setTimeSeriesData(
          timeSeries.map((point) => ({
            ...point,
            label: shortDate.format(new Date(point.date + "T00:00:00")),
          }))
        );
        setTopItems(top);
      })
      .catch((err) => setError(err.message))
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    loadReports(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (loading) return;
    loadReports(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange]);

  const handleDateChange = (field) => (event) =>
    setDateRange((prev) => ({ ...prev, [field]: event.target.value }));

  const handleClearRange = () => setDateRange({ startDate: "", endDate: "" });

  if (loading) return <Spinner label="Loading reports..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">Reports</h1>
          <p className="mt-1 text-sm text-slate-500">
            Detailed analytics across inventory and shipment activity.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => itemService.exportCsv()}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
          >
            <Download size={16} />
            Items CSV
          </button>
          <button
            type="button"
            onClick={() => shipmentService.exportCsv()}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
          >
            <Download size={16} />
            Shipments CSV
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <label className="text-sm font-medium text-slate-600">Shipment date range:</label>
        <input
          type="date"
          value={dateRange.startDate}
          onChange={handleDateChange("startDate")}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
        />
        <span className="text-slate-300">&ndash;</span>
        <input
          type="date"
          value={dateRange.endDate}
          onChange={handleDateChange("endDate")}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
        />
        {(dateRange.startDate || dateRange.endDate) && (
          <button
            type="button"
            onClick={handleClearRange}
            className="text-sm font-medium text-slate-500 hover:text-slate-700"
          >
            Clear
          </button>
        )}
        <p className="text-xs text-slate-400">
          Applies to shipments-over-time and top-items below. Leave blank for the last 30 days.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div
        className={
          refreshing
            ? "space-y-6 opacity-60 transition-opacity"
            : "space-y-6 transition-opacity"
        }
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="text-sm font-semibold text-slate-900">Shipments Over Time</h2>
            <p className="mt-1 text-sm text-slate-500">
              Daily shipment volume for the selected range.
            </p>
            <div className="mt-6 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeSeriesData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#e5e7eb" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={{ stroke: "#c3c2b7" }}
                    tick={{ fill: "#898781", fontSize: 11 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#898781", fontSize: 12 }}
                    width={24}
                  />
                  <Tooltip content={<TimeSeriesTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#2a78d6"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">Category Breakdown</h2>
            <p className="mt-1 text-sm text-slate-500">Current item count by category.</p>
            <div className="mt-4 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="itemCount"
                    nameKey="category"
                    innerRadius={45}
                    outerRadius={68}
                    paddingAngle={2}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={entry.category}
                        fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CategoryTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 space-y-1.5">
              {categoryData.map((entry, index) => (
                <div key={entry.category} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-600">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: CATEGORY_COLORS[index % CATEGORY_COLORS.length] }}
                    />
                    {entry.category}
                  </span>
                  <span className="font-medium text-slate-900">
                    {entry.itemCount} items &middot; {entry.totalQuantity} units
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Top Items by Shipment Volume</h2>
          <p className="mt-1 text-sm text-slate-500">
            Ranked by total units shipped in the selected range.
          </p>
          <table className="mt-4 w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                <th className="py-2 pr-4 font-medium">#</th>
                <th className="py-2 pr-4 font-medium">Item</th>
                <th className="py-2 pr-4 font-medium">SKU</th>
                <th className="py-2 pr-4 font-medium">Shipments</th>
                <th className="py-2 font-medium">Units Shipped</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {topItems.map((item, index) => (
                <tr key={item.itemId}>
                  <td className="py-2.5 pr-4 text-slate-400">{index + 1}</td>
                  <td className="py-2.5 pr-4 font-medium text-slate-900">{item.name}</td>
                  <td className="py-2.5 pr-4 font-mono text-xs text-slate-500">{item.sku}</td>
                  <td className="py-2.5 pr-4 text-slate-600">{item.shipmentCount}</td>
                  <td className="py-2.5 text-slate-600">{item.totalQuantityShipped}</td>
                </tr>
              ))}
              {topItems.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-slate-400">
                    No shipment data in this range.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
