import { useEffect, useState } from "react";
import {
  Package,
  AlertTriangle,
  Clock,
  CheckCircle2,
  DollarSign,
  History,
  Truck,
  Activity,
} from "lucide-react";
import {
  Bar,
  BarChart,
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
import StatCard from "../components/StatCard";
import Spinner from "../components/Spinner";
import { reportService } from "../services/reportService";

const STATUS_META = {
  PENDING: { label: "Pending", color: "#d97706" },
  IN_TRANSIT: { label: "In Transit", color: "#2563eb" },
  DELIVERED: { label: "Delivered", color: "#059669" },
};

const CATEGORY_COLORS = ["#2a78d6", "#1baf7a", "#eda100", "#008300", "#4a3aa7"];

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

const relativeTime = (isoString) => {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const minutes = Math.round(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
};

function StatusChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-md">
      <p className="font-medium text-slate-900">{item.label}</p>
      <p className="text-slate-500">{item.count} shipments</p>
    </div>
  );
}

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

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [categoryData, setCategoryData] = useState([]);
  const [timeSeriesData, setTimeSeriesData] = useState([]);
  const [topItems, setTopItems] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      reportService.getDashboardSummary(),
      reportService.getInventoryByCategory(),
      reportService.getShipmentsOverTime(),
      reportService.getTopItemsByShipmentVolume(),
      reportService.getRecentActivity(),
    ])
      .then(([summaryData, categories, timeSeries, top, recentActivity]) => {
        setSummary(summaryData);
        setCategoryData(categories);
        setTimeSeriesData(
          timeSeries.map((point) => ({
            ...point,
            label: shortDate.format(new Date(point.date + "T00:00:00")),
          }))
        );
        setTopItems(top);
        setActivity(recentActivity);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading dashboard..." />;
  if (error) {
    return (
      <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const statusChartData = (summary.shipmentsByStatus || []).map((entry) => ({
    status: entry.status,
    label: STATUS_META[entry.status]?.label || entry.status,
    count: entry.count,
    color: STATUS_META[entry.status]?.color || "#64748b",
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Overview of inventory levels and shipment activity.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total Items" value={summary.totalItems} icon={Package} tone="neutral" />
        <StatCard
          label="Low Stock Alerts"
          value={summary.lowStockCount}
          icon={AlertTriangle}
          tone="warning"
        />
        <StatCard
          label="Pending Shipments"
          value={summary.pendingShipments}
          icon={Clock}
          tone="info"
        />
        <StatCard
          label="Delivered This Month"
          value={summary.deliveredThisMonth}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Total Inventory Value"
          value={currency.format(summary.totalInventoryValue)}
          icon={DollarSign}
          tone="neutral"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-900">Shipments by Status</h2>
          <p className="mt-1 text-sm text-slate-500">
            Distribution of all shipments across their current status.
          </p>
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#e5e7eb" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={{ stroke: "#c3c2b7" }}
                  tick={{ fill: "#898781", fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#898781", fontSize: 12 }}
                  width={28}
                />
                <Tooltip cursor={{ fill: "rgba(148, 163, 184, 0.1)" }} content={<StatusChartTooltip />} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={64}>
                  {statusChartData.map((entry) => (
                    <Cell key={entry.status} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex items-center gap-5">
            {statusChartData.map((entry) => (
              <div key={entry.status} className="flex items-center gap-2 text-sm text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                {entry.label}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Inventory by Category</h2>
          <p className="mt-1 text-sm text-slate-500">Item count distribution.</p>
          <div className="mt-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="itemCount"
                  nameKey="category"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={2}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={entry.category} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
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
                <span className="font-medium text-slate-900">{entry.itemCount}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-900">Shipments Over Time</h2>
          <p className="mt-1 text-sm text-slate-500">Daily shipment volume, last 30 days.</p>
          <div className="mt-6 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeSeriesData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#e5e7eb" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={{ stroke: "#c3c2b7" }}
                  tick={{ fill: "#898781", fontSize: 11 }}
                  interval={4}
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
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Activity size={15} className="text-slate-400" />
            Recent Activity
          </h2>
          <p className="mt-1 text-sm text-slate-500">Latest stock and shipment events.</p>
          <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto">
            {activity.length === 0 && (
              <li className="text-sm text-slate-400">No recent activity yet.</li>
            )}
            {activity.map((event, index) => {
              const Icon = event.type === "SHIPMENT" ? Truck : History;
              return (
                <li key={index} className="flex gap-3">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    <Icon size={13} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm leading-snug text-slate-700">{event.description}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{relativeTime(event.timestamp)}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">Top 5 Items by Shipment Volume</h2>
        <p className="mt-1 text-sm text-slate-500">Ranked by total units shipped.</p>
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
                  No shipment data yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
