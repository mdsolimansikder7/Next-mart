"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  BadgeCheck,
  BadgeDollarSign,
  CircleAlert,
  Mail,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
  UserCog,
  Users,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiRequest, formatApiError, isRecord } from "@/lib/api";

type Role = "buyer" | "seller" | "admin";
type DataPoint = Record<string, string | number>;
type OverviewResponse = {
  metrics: Record<string, string | number>;
  monthlySales?: DataPoint[];
  monthlyRevenue?: DataPoint[];
  registrations?: DataPoint[];
  categories?: DataPoint[];
  bestSellers?: DataPoint[];
};

const chartColors = [
  "var(--primary, #5b4df5)",
  "#7c6cf6",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#64748b",
];

const metricDefinitions: Record<
  Role,
  { label: string; key: string; icon: typeof ShoppingBag; format?: "currency" }[]
> = {
  buyer: [
    { label: "Purchases", key: "purchases", icon: ShoppingBag },
    { label: "Total spent", key: "totalSpent", icon: BadgeDollarSign, format: "currency" },
    { label: "My reviews", key: "reviews", icon: PackageCheck },
  ],
  seller: [
    { label: "Total sales", key: "totalSales", icon: ShoppingBag },
    { label: "Net earnings", key: "netEarnings", icon: BadgeDollarSign, format: "currency" },
    { label: "Active products", key: "activeProducts", icon: PackageCheck },
  ],
  admin: [
    { label: "Total users", key: "users", icon: Users },
    { label: "Sellers", key: "sellers", icon: Users },
    { label: "Buyers", key: "buyers", icon: Users },
    { label: "Products", key: "products", icon: PackageCheck },
    { label: "Pending review", key: "pending", icon: PackageCheck },
    { label: "Paid orders", key: "orders", icon: ShoppingBag },
    { label: "Revenue", key: "revenue", icon: BadgeDollarSign, format: "currency" },
  ],
};

function getRole(user: object): Role {
  if (!("role" in user)) return "buyer";
  return user.role === "seller" || user.role === "admin" ? user.role : "buyer";
}

function isDataPoint(value: unknown): value is DataPoint {
  return (
    isRecord(value) &&
    Object.values(value).every((item) => typeof item === "string" || typeof item === "number")
  );
}

function toNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : Number(value) || 0;
}

function parseOverview(value: unknown, role: Role): OverviewResponse {
  const payload = isRecord(value) && isRecord(value.data) ? value.data : value;
  if (!isRecord(payload)) {
    throw new Error("The dashboard API returned an unexpected response.");
  }

  if (isRecord(payload.metrics)) {
    const arrays = [
      "monthlySales",
      "monthlyRevenue",
      "registrations",
      "categories",
      "bestSellers",
    ] as const;
    for (const key of arrays) {
      if (
        payload[key] !== undefined &&
        (!Array.isArray(payload[key]) || !payload[key].every(isDataPoint))
      ) {
        throw new Error(`The dashboard API returned invalid ${key} data.`);
      }
    }
    return payload as OverviewResponse;
  }

  const totals = isRecord(payload.totals) ? payload.totals : payload;

  if (role === "buyer") {
    const monthly = Array.isArray(payload.monthlySpending)
      ? payload.monthlySpending.filter(isRecord).map((row) => ({
          month: String(row.month ?? ""),
          spend: toNumber(row.spent ?? row.spend),
        }))
      : [];
    const categories = Array.isArray(payload.categoryDistribution)
      ? payload.categoryDistribution.filter(isRecord).map((row) => ({
          category: String(row.category ?? row.name ?? "General"),
          products: toNumber(row.purchasedCount ?? row.count ?? row.products),
        }))
      : [];
    return {
      metrics: {
        purchases: toNumber(totals.purchasedProducts ?? totals.paidOrders ?? totals.totalOrders),
        totalSpent: toNumber(totals.totalSpent),
        reviews: toNumber(totals.reviewsWritten),
      },
      monthlySales: monthly,
      categories,
    };
  }

  if (role === "seller") {
    const rawMonthly = Array.isArray(payload.monthlySalesRevenue)
      ? payload.monthlySalesRevenue
      : Array.isArray(payload.monthlyRevenue)
        ? payload.monthlyRevenue
        : [];
    const monthly = rawMonthly.filter(isRecord).map((row) => ({
      month: String(row.month ?? ""),
      revenue: toNumber(row.netEarnings ?? row.revenue ?? row.grossRevenue),
    }));
    const rawBestSellers = Array.isArray(payload.bestSellers)
      ? payload.bestSellers
      : Array.isArray(payload.topProducts)
        ? payload.topProducts
        : [];
    const bestSellers = rawBestSellers.filter(isRecord).map((row) => ({
      name: String(row.name ?? ""),
      sales: toNumber(row.totalSales ?? row.sales ?? row.unitsSold),
    }));
    const categories = Array.isArray(payload.categoryDistribution)
      ? payload.categoryDistribution.filter(isRecord).map((row) => ({
          category: String(row.category ?? row.name ?? "General"),
          products: toNumber(row.productCount ?? row.products ?? row.count),
        }))
      : [];
    return {
      metrics: {
        totalSales: toNumber(totals.totalSales ?? totals.totalUnitsSold),
        netEarnings: toNumber(totals.netEarnings ?? totals.totalNetEarnings),
        activeProducts: toNumber(
          totals.approvedProducts ?? totals.activeProducts ?? totals.totalProducts
        ),
      },
      monthlyRevenue: monthly,
      bestSellers,
      categories,
    };
  }

  const rawAdminMonthly = Array.isArray(payload.monthlySalesRevenue)
    ? payload.monthlySalesRevenue
    : Array.isArray(payload.monthlySales)
      ? payload.monthlySales
      : [];
  const monthlySales = rawAdminMonthly.filter(isRecord).map((row) => ({
    month: String(row.month ?? ""),
    sales: toNumber(row.revenue ?? row.sales ?? row.orders),
  }));
  const rawRegistrations = Array.isArray(payload.registrationsPerMonth)
    ? payload.registrationsPerMonth
    : Array.isArray(payload.userGrowth)
      ? payload.userGrowth
      : [];
  const registrations = rawRegistrations.filter(isRecord).map((row) => ({
    month: String(row.month ?? ""),
    users: toNumber(row.registrations ?? row.users ?? row.count),
  }));
  const categories = Array.isArray(payload.categoryDistribution)
    ? payload.categoryDistribution.filter(isRecord).map((row) => ({
        category: String(row.category ?? row.name ?? "General"),
        products: toNumber(row.productCount ?? row.products ?? row.count),
      }))
    : [];
  const rawTopProducts = Array.isArray(payload.bestSellingProducts)
    ? payload.bestSellingProducts
    : [];
  const bestSellers = rawTopProducts.filter(isRecord).map((row) => ({
    name: String(row.name ?? ""),
    sales: toNumber(row.totalSales ?? row.sales),
  }));

  return {
    metrics: {
      users: toNumber(totals.totalUsers ?? totals.users),
      sellers: toNumber(totals.totalSellers ?? totals.sellers),
      buyers: toNumber(totals.totalBuyers ?? totals.buyers),
      products: toNumber(totals.totalProducts ?? totals.products),
      pending: toNumber(totals.pendingProducts ?? totals.pending),
      orders: toNumber(totals.paidOrders ?? totals.totalOrders ?? totals.orders),
      revenue: toNumber(totals.totalRevenue ?? totals.grossRevenue ?? totals.revenue),
    },
    monthlySales,
    registrations,
    categories,
    bestSellers,
  };
}

export function DashboardOverview({ requiredRole }: { requiredRole?: Role } = {}) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const role = session ? getRole(session.user) : "buyer";
  const [result, setResult] = useState<{
    role: Role;
    data?: OverviewResponse;
    error?: string;
  } | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!isPending && session && requiredRole && role !== requiredRole) {
      router.replace("/unauthorized");
    }
  }, [isPending, requiredRole, role, router, session]);

  useEffect(() => {
    const controller = new AbortController();
    void apiRequest<unknown>(`/api/analytics/${role}`, { signal: controller.signal })
      .then((response) => {
        if (!controller.signal.aborted) {
          setResult({ role, data: parseOverview(response, role) });
        }
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setResult({ role, error: formatApiError(reason) });
        }
      });
    return () => controller.abort();
  }, [role, retry]);

  const currentResult = result?.role === role ? result : null;
  const data = currentResult?.data ?? null;
  const error = currentResult?.error ?? "";
  const loading = currentResult === null;

  const heading =
    role === "buyer"
      ? "Your little corner."
      : role === "seller"
        ? "Your shop, at a glance."
        : "A view of the marketplace.";
  const subtitle =
    role === "buyer"
      ? "Your purchases and activity, all in one place."
      : role === "seller"
        ? "See what’s moving and how your shop is growing."
        : "A live snapshot of activity across Nextmart.";

  const primaryCta =
    role === "seller"
      ? { label: "Add a product", href: "/dashboard/seller/products/add" }
      : role === "admin"
        ? { label: "Review applications", href: "/dashboard/admin/sellers" }
        : { label: "Explore products", href: "/explore" };

  return (
    <section className="dashboard-overview">
      <div className="dashboard-page-heading">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" /> {role.toUpperCase()} WORKSPACE
          </div>
          <h1>{heading}</h1>
          <p>{subtitle}</p>
        </div>
        <Link className="button button-primary" href={primaryCta.href}>
          {primaryCta.label} <ArrowUpRight size={15} />
        </Link>
      </div>

      {/* User Profile Summary Section */}
      {session && (
        <div className="dashboard-profile-banner">
          <div className="dashboard-profile-identity">
            <span className="dashboard-profile-avatar">
              {session.user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={session.user.image} alt={session.user.name} />
              ) : (
                session.user.name.slice(0, 1).toUpperCase()
              )}
            </span>
            <div className="dashboard-profile-info">
              <div className="dashboard-profile-name-row">
                <strong>{session.user.name}</strong>
                <span className={`workspace-role-pill role-${role}`}>
                  <BadgeCheck size={12} /> {role}
                </span>
              </div>
              <span className="dashboard-profile-email">
                <Mail size={13} /> {session.user.email}
              </span>
            </div>
          </div>
          <div className="dashboard-profile-actions">
            <Link className="button button-outline" href={`/dashboard/${role}/profile`}>
              <UserCog size={14} /> Manage profile
            </Link>
          </div>
        </div>
      )}

      {error && (
        <div className="dashboard-data-notice">
          <span>
            <CircleAlert size={18} />
          </span>
          <div>
            <b>Live dashboard data isn’t available.</b>
            <p>{error} Connect the documented dashboard API to show actual account activity.</p>
            <button
              className="dashboard-retry"
              type="button"
              onClick={() => {
                setResult(null);
                setRetry((value) => value + 1);
              }}
            >
              <RefreshCw size={13} /> Try again
            </button>
          </div>
        </div>
      )}

      {loading && (
        <div className="dashboard-loading-inline">
          <span className="dashboard-spinner" /> Loading your dashboard…
        </div>
      )}

      {data && (
        <>
          <div className={`dashboard-stat-grid ${role === "admin" ? "stat-grid-admin" : ""}`}>
            {metricDefinitions[role].map((metric) => {
              const Icon = metric.icon;
              const value = data.metrics[metric.key];
              return (
                <article className="dashboard-stat-card" key={metric.key}>
                  <span className="dashboard-stat-icon">
                    <Icon size={17} />
                  </span>
                  <span className="dashboard-stat-label">{metric.label}</span>
                  <strong>
                    {value === undefined
                      ? "—"
                      : metric.format === "currency"
                        ? formatCurrency(value)
                        : value.toLocaleString()}
                  </strong>
                </article>
              );
            })}
          </div>

          <div className="dashboard-chart-grid">
            {(role === "seller" || role === "admin") && (
              <ChartCard
                title={role === "seller" ? "Monthly earnings" : "Monthly revenue"}
                subtitle={role === "seller" ? "90% net creator share" : "Paid orders across Nextmart"}
                data={role === "seller" ? data.monthlyRevenue : data.monthlySales}
                dataKey={role === "seller" ? "revenue" : "sales"}
                dataLabel="month"
                kind="area"
              />
            )}
            {role === "admin" && (
              <ChartCard
                title="New registrations"
                subtitle="Monthly account sign-ups"
                data={data.registrations}
                dataKey="users"
                dataLabel="month"
                kind="bar"
              />
            )}
            {role === "buyer" && (
              <ChartCard
                title="Monthly spending"
                subtitle="Your completed purchases over time"
                data={data.monthlySales}
                dataKey="spend"
                dataLabel="month"
                kind="bar"
              />
            )}
            {(role === "seller" || role === "admin") && (
              <ChartCard
                title="Best-selling products"
                subtitle="Top performers by total sales"
                data={data.bestSellers}
                dataKey="sales"
                dataLabel="name"
                kind="bar"
              />
            )}
            <ChartCard
              title={role === "buyer" ? "Purchases by category" : "Products by category"}
              subtitle="Distribution across marketplace categories"
              data={data.categories}
              dataKey="products"
              dataLabel="category"
              kind="pie"
            />
          </div>
        </>
      )}

      {!loading && !error && !data && (
        <div className="dashboard-data-notice">
          <span>
            <CircleAlert size={18} />
          </span>
          <div>
            <b>No dashboard data was returned.</b>
            <p>
              The API response must include role-specific metrics and chart series; empty states
              are kept honest rather than filled with sample data.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

function formatCurrency(value: string | number) {
  const amount = typeof value === "number" ? value : Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(amount)
    : value;
}

const tooltipStyle = {
  backgroundColor: "var(--surface)",
  border: "1px solid var(--line)",
  borderRadius: "10px",
  color: "var(--ink)",
  fontSize: "12px",
  boxShadow: "0 10px 24px rgba(15, 23, 42, 0.12)",
};

function ChartCard({
  title,
  subtitle,
  data,
  dataKey,
  dataLabel,
  kind,
}: {
  title: string;
  subtitle?: string;
  data?: DataPoint[];
  dataKey: string;
  dataLabel: string;
  kind: "area" | "bar" | "pie";
}) {
  const gradientId = `grad-${dataKey}-${title.replace(/\s+/g, "-").toLowerCase()}`;

  return (
    <article className="dashboard-chart-card">
      <div className="dashboard-chart-header">
        <h2>{title}</h2>
        {subtitle && <span>{subtitle}</span>}
      </div>
      {data && data.length > 0 ? (
        <>
          <div className="dashboard-chart">
            <ResponsiveContainer width="100%" height="100%">
              {kind === "area" ? (
                <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary, #5b4df5)" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="var(--primary, #5b4df5)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--line)" strokeDasharray="3 4" vertical={false} />
                  <XAxis
                    dataKey={dataLabel}
                    tick={{ fontSize: 11, fill: "var(--muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "var(--muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area
                    type="monotone"
                    dataKey={dataKey}
                    stroke="var(--primary, #5b4df5)"
                    strokeWidth={2.5}
                    fill={`url(#${gradientId})`}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              ) : kind === "bar" ? (
                <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid stroke="var(--line)" strokeDasharray="3 4" vertical={false} />
                  <XAxis
                    dataKey={dataLabel}
                    tick={{ fontSize: 11, fill: "var(--muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "var(--muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey={dataKey} fill="var(--primary, #5b4df5)" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              ) : (
                <PieChart>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Pie
                    data={data}
                    dataKey={dataKey}
                    nameKey={dataLabel}
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={3}
                  >
                    {data.map((point, index) => (
                      <Cell
                        key={String(point[dataLabel] ?? index)}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Pie>
                </PieChart>
              )}
            </ResponsiveContainer>
          </div>
          {kind === "pie" && (
            <div className="dashboard-chart-legend">
              {data.slice(0, 6).map((point, index) => (
                <span key={String(point[dataLabel] ?? index)} className="dashboard-legend-item">
                  <i style={{ background: chartColors[index % chartColors.length] }} />
                  <span>{String(point[dataLabel] ?? "Other")}</span>
                  <b>{String(point[dataKey] ?? 0)}</b>
                </span>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="dashboard-chart-empty">
          Activity data will appear here once transactions or listings are recorded.
        </div>
      )}
    </article>
  );
}
