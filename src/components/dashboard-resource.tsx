"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownToLine,
  ArrowUpRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  FilePlus2,
  LoaderCircle,
  Pencil,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { apiRequest, formatApiError, isRecord, readItems } from "@/lib/api";
import { ProfileEditor } from "@/components/profile-editor";

type Role = "buyer" | "seller" | "admin";
type RecordRow = Record<string, unknown>;

type ResourceConfig = {
  title: string;
  description: string;
  endpoint: string;
  roles: Role[];
  columns: { key: string; label: string; format?: "currency" | "date" | "status" | "rating" }[];
};

const resourceMap: Record<string, ResourceConfig> = {
  purchases: { title: "My purchases", description: "Order history and purchased downloads.", endpoint: "/api/orders/my", roles: ["buyer"], columns: [{ key: "orderNumber", label: "Order" }, { key: "productName", label: "Product" }, { key: "totalAmount", label: "Total", format: "currency" }, { key: "status", label: "Status", format: "status" }, { key: "createdAt", label: "Date", format: "date" }] },
  reviews: { title: "Reviews", description: "Your verified reviews and community feedback.", endpoint: "/api/reviews/my", roles: ["buyer"], columns: [{ key: "productName", label: "Product" }, { key: "rating", label: "Rating", format: "rating" }, { key: "comment", label: "Your review" }, { key: "createdAt", label: "Date", format: "date" }] },
  "seller/reviews": { title: "Customer reviews", description: "Feedback on your products from verified buyers.", endpoint: "/api/seller/reviews", roles: ["seller"], columns: [{ key: "productName", label: "Product" }, { key: "buyerName", label: "Buyer" }, { key: "rating", label: "Rating", format: "rating" }, { key: "comment", label: "Review" }, { key: "createdAt", label: "Date", format: "date" }] },
  profile: { title: "Profile", description: "Your public profile and account preferences.", endpoint: "/api/users/profile", roles: ["buyer", "seller", "admin"], columns: [{ key: "name", label: "Name" }, { key: "email", label: "Email" }, { key: "role", label: "Role" }, { key: "createdAt", label: "Member since", format: "date" }] },
  products: { title: "My products", description: "Manage your listings, updates, and archive.", endpoint: "/api/seller/products", roles: ["seller"], columns: [{ key: "name", label: "Product" }, { key: "category", label: "Category" }, { key: "price", label: "Price", format: "currency" }, { key: "status", label: "Status", format: "status" }, { key: "updatedAt", label: "Updated", format: "date" }] },
  sales: { title: "Sales", description: "Your order activity and creator earnings.", endpoint: "/api/seller/sales", roles: ["seller"], columns: [{ key: "orderNumber", label: "Order" }, { key: "productName", label: "Product" }, { key: "grossAmount", label: "Sale", format: "currency" }, { key: "netAmount", label: "Your 90%", format: "currency" }, { key: "createdAt", label: "Date", format: "date" }] },
  earnings: { title: "Earnings", description: "Your monthly sales and creator payout statements.", endpoint: "/api/seller/earnings", roles: ["seller"], columns: [{ key: "period", label: "Period" }, { key: "grossAmount", label: "Gross", format: "currency" }, { key: "commissionAmount", label: "Marketplace fee", format: "currency" }, { key: "netAmount", label: "Your 90%", format: "currency" }, { key: "status", label: "Status", format: "status" }] },
  users: { title: "Users", description: "Manage marketplace accounts and permissions.", endpoint: "/api/admin/users", roles: ["admin"], columns: [{ key: "name", label: "Name" }, { key: "email", label: "Email" }, { key: "role", label: "Role" }, { key: "status", label: "Status", format: "status" }, { key: "createdAt", label: "Joined", format: "date" }] },
  applications: { title: "Seller applications", description: "Review applications from new creators.", endpoint: "/api/admin/seller-applications", roles: ["admin"], columns: [{ key: "name", label: "Creator" }, { key: "email", label: "Email" }, { key: "portfolioUrl", label: "Portfolio" }, { key: "status", label: "Status", format: "status" }, { key: "createdAt", label: "Submitted", format: "date" }] },
  "admin/products": { title: "Product moderation", description: "Approve, reject, archive, and manage marketplace listings.", endpoint: "/api/admin/products", roles: ["admin"], columns: [{ key: "name", label: "Product" }, { key: "sellerName", label: "Creator" }, { key: "category", label: "Category" }, { key: "price", label: "Price", format: "currency" }, { key: "status", label: "Status", format: "status" }] },
  orders: { title: "Orders", description: "Search and review customer orders.", endpoint: "/api/admin/orders", roles: ["admin"], columns: [{ key: "orderNumber", label: "Order" }, { key: "buyerName", label: "Buyer" }, { key: "total", label: "Total", format: "currency" }, { key: "status", label: "Status", format: "status" }, { key: "createdAt", label: "Date", format: "date" }] },
  payments: { title: "Payments", description: "Search and inspect payment records.", endpoint: "/api/admin/payments", roles: ["admin"], columns: [{ key: "paymentId", label: "Payment" }, { key: "orderNumber", label: "Order" }, { key: "amount", label: "Amount", format: "currency" }, { key: "status", label: "Status", format: "status" }, { key: "createdAt", label: "Date", format: "date" }] },
  "admin/reviews": { title: "Review moderation", description: "Review and remove reported or policy-violating content.", endpoint: "/api/admin/reviews", roles: ["admin"], columns: [{ key: "productName", label: "Product" }, { key: "buyerName", label: "Buyer" }, { key: "rating", label: "Rating", format: "rating" }, { key: "comment", label: "Review" }, { key: "createdAt", label: "Date", format: "date" }] },
};

function getRole(user: object): Role {
  if (!("role" in user)) return "buyer";
  return user.role === "seller" || user.role === "admin" ? user.role : "buyer";
}

function toText(value: unknown) {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (isRecord(value) && typeof value.name === "string") return value.name;
  return "";
}

export function DashboardResource({ section, requiredRole }: { section: string[]; requiredRole?: Role }) {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const role = session ? getRole(session.user) : "buyer";

  useEffect(() => {
    if (!sessionPending && session && requiredRole && role !== requiredRole) {
      router.replace("/unauthorized");
    }
  }, [requiredRole, role, router, session, sessionPending]);
  const resourceKey = section.join("/");
  const isNewProduct = resourceKey === "products/new";
  const isSellerProducts = resourceKey === "products" && role === "seller";
  const isAdminProducts = resourceKey === "products" && role === "admin";
  const config = resourceMap[isSellerProducts ? "products" : isAdminProducts ? "admin/products" : resourceKey === "products" ? "products" : resourceKey === "reviews" && role === "seller" ? "seller/reviews" : resourceKey === "reviews" && role === "admin" ? "admin/reviews" : resourceKey];
  const [records, setRecords] = useState<RecordRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [reviewProduct, setReviewProduct] = useState("");
  const [reviewRating, setReviewRating] = useState("");
  const [activeAction, setActiveAction] = useState<{ row: RecordRow; action: string } | null>(null);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<RecordRow | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 8;

  const loadRecords = useCallback(async (signal?: AbortSignal) => {
    if (!config) return;
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pageSize),
      });
      if (submittedSearch.trim()) params.set("search", submittedSearch.trim());
      if (status) params.set("status", status);
      if (role === "seller" && resourceKey === "reviews") {
        if (reviewProduct.trim()) params.set("product", reviewProduct.trim());
        if (reviewRating) params.set("rating", reviewRating);
      }
      const suffix = params.size ? `?${params}` : "";
      const response = await apiRequest<unknown>(`${config.endpoint}${suffix}`, { signal });
      const items = readItems(response);
      setRecords(items);
      if (isRecord(response) && typeof response.total === "number") {
        setTotalCount(response.total);
        setTotalPages(Math.max(1, typeof response.totalPages === "number" ? response.totalPages : Math.ceil(response.total / pageSize)));
      } else {
        setTotalCount(items.length);
        setTotalPages(1);
      }
    } catch (reasonValue) {
      if (!signal?.aborted) {
        setRecords([]);
        setTotalCount(0);
        setTotalPages(1);
        setError(formatApiError(reasonValue));
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [config, page, submittedSearch, status, role, resourceKey, reviewProduct, reviewRating]);

  useEffect(() => {
    const controller = new AbortController();
    queueMicrotask(() => {
      if (!controller.signal.aborted) void loadRecords(controller.signal);
    });
    return () => controller.abort();
  }, [loadRecords]);

  const endpointByRow = useMemo(() => config?.endpoint ?? "", [config]);

  if (isNewProduct && role === "seller") {
    return <ProductEditor onDone={() => router.push("/dashboard/seller/products")} />;
  }

  if (!config || !config.roles.includes(role)) {
    return <section className="dashboard-overview"><div className="dashboard-page-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> ROLE-BASED ACCESS</div><h1>This workspace isn’t available.</h1><p>Your account role does not have access to this dashboard section.</p></div><Link className="button button-outline" href={`/dashboard/${role}`}>Back to overview <ArrowUpRight size={15} /></Link></div></section>;
  }

  async function mutate(row: RecordRow, action: string) {
    const id = toText(row.id ?? row._id);
    if (!id) {
      toast.error("This record is missing its server ID.");
      return;
    }
    if (["reject", "remove", "archive"].includes(action) && !reason.trim()) {
      toast.error("Add a reason before continuing.");
      return;
    }

    setSaving(true);
    try {
      const admin = role === "admin";
      const url = admin
        ? `/api/admin/${resourceKey === "applications" ? "seller-applications" : resourceKey}/${encodeURIComponent(id)}`
        : resourceKey === "products"
          ? `/api/products/${encodeURIComponent(id)}`
          : role === "seller"
            ? `/api/seller/reviews/${encodeURIComponent(id)}`
            : `/api/reviews/${encodeURIComponent(id)}`;
      const method = action === "delete" || action === "remove" ? "DELETE" : "PATCH";
      const body = action === "approve"
        ? { status: "approved" }
        : action === "reject"
          ? { status: "rejected", reason: reason.trim() }
          : action === "archive"
            ? { status: "archived", reason: reason.trim() }
            : action === "block"
              ? { status: "blocked" }
              : action === "unblock"
                ? { status: "active" }
                : action === "promote"
                  ? { role: "seller" }
                  : action === "demote"
                    ? { role: "buyer" }
                    : { reason: reason.trim() };
      await apiRequest<unknown>(url, { method, body: JSON.stringify(body) });
      toast.success(`${config.title.slice(0, -1)} ${action}d.`);
      setActiveAction(null);
      setReason("");
      await loadRecords();
    } catch (reasonValue) {
      toast.error(formatApiError(reasonValue));
    } finally {
      setSaving(false);
    }
  }

  function showAction(row: RecordRow, action: string) {
    if (["reject", "remove", "archive", "delete"].includes(action)) {
      setActiveAction({ row, action });
      setReason("");
    } else {
      void mutate(row, action);
    }
  }

  async function download(row: RecordRow) {
    const id = toText(row.id ?? row._id);
    if (!id) {
      toast.error("This order is missing its server ID.");
      return;
    }
    try {
      const result = await apiRequest<unknown>(`/api/orders/${encodeURIComponent(id)}/download`);
      const payload = isRecord(result) && isRecord(result.data) ? result.data : result;
      const rawUrl =
        isRecord(payload) && typeof payload.url === "string"
          ? payload.url
          : isRecord(payload) && typeof payload.downloadUrl === "string"
            ? payload.downloadUrl
            : "";
      if (!rawUrl) throw new Error("The download service returned an invalid link.");
      const url = new URL(rawUrl, window.location.origin);
      if (!["https:", "http:"].includes(url.protocol)) throw new Error("The download service returned an unsafe link.");
      window.location.assign(url.toString());
    } catch (reasonValue) {
      toast.error(formatApiError(reasonValue));
    }
  }

  const canEditReviews = role === "buyer" && (resourceKey === "reviews" || resourceKey === "purchases");
  const canModerate = role === "admin" && ["applications", "products", "reviews"].includes(resourceKey);
  const showActionsColumn =
    resourceKey === "purchases" ||
    (resourceKey === "reviews" && canEditReviews) ||
    isSellerProducts ||
    canModerate ||
    (role === "admin" && resourceKey === "users");

  return (
    <section className="dashboard-overview">
      <div className="dashboard-page-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> {role.toUpperCase()} WORKSPACE</div><h1>{config.title}</h1><p>{config.description}</p></div>{isSellerProducts && <Link className="button button-primary" href="/dashboard/seller/products/add"><FilePlus2 size={15} /> Add product</Link>}</div>
      {resourceKey === "profile" && session && <ProfileEditor name={session.user.name} image={session.user.image} phone={toText(records[0]?.phone)} bio={toText(records[0]?.bio)} website={toText(records[0]?.website)} onSaved={() => void loadRecords()} />}
      {canEditReviews && <ReviewEditor onSaved={() => void loadRecords()} />}
      <div className="dashboard-resource-toolbar">
        <form className="dashboard-resource-search" onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setPage(1); setSubmittedSearch(search); }}><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${config.title.toLowerCase()}...`} aria-label={`Search ${config.title}`} /><button type="submit">Search</button></form>
        {role === "seller" && resourceKey === "reviews" && <><input className="dashboard-filter-input" value={reviewProduct} onChange={(event) => { setPage(1); setReviewProduct(event.target.value); }} placeholder="Filter by product" aria-label="Filter reviews by product" /><select value={reviewRating} onChange={(event) => { setPage(1); setReviewRating(event.target.value); }} aria-label="Filter reviews by rating"><option value="">All ratings</option><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select></>}
        <select value={status} onChange={(event) => { setPage(1); setStatus(event.target.value); }} aria-label="Filter by status"><option value="">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="active">Active</option><option value="blocked">Blocked</option><option value="archived">Archived</option><option value="paid">Paid</option></select>
        <button className="dashboard-refresh" type="button" onClick={() => void loadRecords()} aria-label="Refresh data"><RefreshCw size={14} /></button>
      </div>
      {error && <div className="dashboard-data-notice"><span><CircleAlert size={18} /></span><div><b>This section needs a live API connection.</b><p>{error}</p></div></div>}
      {loading && <div className="dashboard-loading-inline"><span className="dashboard-spinner" /> Loading {config.title.toLowerCase()}…</div>}
      {!loading && !error && records.length === 0 && <div className="dashboard-resource-empty"><BadgeCheck size={23} /><b>No records to show.</b><span>When your account has matching {config.title.toLowerCase()}, they’ll appear here.</span></div>}
      {!loading && records.length > 0 && (
        <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr>{config.columns.map((column) => <th key={column.key}>{column.label}</th>)}{showActionsColumn && <th>Actions</th>}</tr></thead><tbody>
          {records.map((row, index) => {
            const id = toText(row.id ?? row._id) || `record-${index}`;
            const rowStatus = toText(row.status).toLowerCase();
            const rejectionNote = rowStatus === "rejected" ? toText(row.rejectionReason) : "";
            return <tr key={id}>{config.columns.map((column) => <td key={column.key}>{renderCell(row[column.key], column.format)}{column.key === "status" && rejectionNote && <small style={{ display: "block", marginTop: 4, color: "#c45c61", fontSize: 11.5 }}>Reason: {rejectionNote}</small>}</td>)}{showActionsColumn && <td><div className="dashboard-row-actions">
              {resourceKey === "purchases" && <button type="button" onClick={() => void download(row)} aria-label="Download purchase"><ArrowDownToLine size={15} /></button>}
              {resourceKey === "reviews" && canEditReviews && <><button type="button" onClick={() => setEditing(row)} aria-label="Edit review"><Pencil size={14} /></button><button type="button" onClick={() => showAction(row, "delete")} aria-label="Delete review"><Trash2 size={14} /></button></>}
              {isSellerProducts && rowStatus !== "archived" && <><button type="button" onClick={() => setEditing(row)} aria-label="Edit product"><Pencil size={14} /></button><button type="button" onClick={() => showAction(row, "archive")} aria-label="Archive product"><FilePlus2 size={14} /></button></>}
              {canModerate && resourceKey === "applications" && rowStatus === "pending" && <><button className="row-action-approve" type="button" onClick={() => showAction(row, "approve")}>Approve</button><button className="row-action-danger" type="button" onClick={() => showAction(row, "reject")}>Reject</button></>}
              {canModerate && (resourceKey === "products" || resourceKey === "admin/products") && rowStatus === "pending" && <><button className="row-action-approve" type="button" onClick={() => showAction(row, "approve")}>Approve</button><button className="row-action-danger" type="button" onClick={() => showAction(row, "reject")}>Reject</button></>}
              {canModerate && resourceKey === "products" && rowStatus !== "archived" && <button type="button" onClick={() => showAction(row, "archive")} aria-label="Archive product"><FilePlus2 size={14} /></button>}
              {canModerate && isAdminProducts && <button className="row-action-danger" type="button" onClick={() => showAction(row, "delete")}>Delete</button>}
              {canModerate && resourceKey === "reviews" && <button className="row-action-danger" type="button" onClick={() => showAction(row, "remove")}>Remove</button>}
              {role === "admin" && resourceKey === "users" && <><button className="row-action-muted" type="button" onClick={() => showAction(row, toText(row.role) === "seller" ? "demote" : "promote")}>{toText(row.role) === "seller" ? "Make buyer" : "Make seller"}</button><button className="row-action-danger" type="button" onClick={() => showAction(row, rowStatus === "blocked" ? "unblock" : "block")}>{rowStatus === "blocked" ? "Unblock" : "Block"}</button></>}
              </div></td>}</tr>;
          })}
        </tbody></table></div>
      )}
      {!loading && records.length > 0 && resourceKey !== "profile" && resourceKey !== "earnings" && (
        <div className="dashboard-pagination-bar">
          <span className="dashboard-pagination-meta">
            Page <b>{page}</b> of <b>{totalPages}</b> · <b>{totalCount}</b> total
          </span>
          {totalPages > 1 && (
            <nav className="pagination" aria-label={`${config.title} pagination`}>
              <button
                className="page-arrow"
                type="button"
                aria-label="Previous page"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, index) => (
                <button
                  key={index + 1}
                  type="button"
                  className={page === index + 1 ? "page-number page-current" : "page-number"}
                  aria-current={page === index + 1 ? "page" : undefined}
                  onClick={() => setPage(index + 1)}
                >
                  {index + 1}
                </button>
              ))}
              <button
                className="page-arrow"
                type="button"
                aria-label="Next page"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                <ChevronRight size={16} />
              </button>
            </nav>
          )}
        </div>
      )}
      {activeAction && <div className="dashboard-modal-backdrop" role="presentation"><form className="dashboard-action-modal" onSubmit={(event) => { event.preventDefault(); void mutate(activeAction.row, activeAction.action); }}><button className="dashboard-modal-close" type="button" aria-label="Close dialog" onClick={() => setActiveAction(null)}><X size={17} /></button><div className="eyebrow"><span className="eyebrow-dot" /> CONFIRM ACTION</div><h2>{actionTitle(activeAction.action)}</h2><p>This change will be sent to the marketplace API. You can’t undo it here.</p>{["reject", "remove", "archive"].includes(activeAction.action) && <label>Reason<textarea required minLength={4} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Tell the creator or buyer why..." /></label>}<div><button className="button button-outline" type="button" onClick={() => setActiveAction(null)}>Cancel</button><button className="button button-primary" type="submit" disabled={saving}>{saving ? <LoaderCircle className="ai-spinner" size={15} /> : "Confirm"}</button></div></form></div>}
      {editing && <EditDialog row={editing} config={config} endpoint={endpointByRow} resourceKey={resourceKey} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); void loadRecords(); }} />}
    </section>
  );
}

function renderCell(value: unknown, format?: "currency" | "date" | "status" | "rating") {
  const text = toText(value);
  if (!text) return <span className="table-muted">—</span>;
  if (format === "currency") {
    const amount = Number(text);
    return Number.isFinite(amount) ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount) : text;
  }
  if (format === "date") {
    const date = new Date(text);
    return Number.isNaN(date.getTime()) ? text : new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
  }
  if (format === "rating") return <span className="table-rating">★ {text}</span>;
  if (format === "status") return <span className={`table-status status-${text.toLowerCase()}`}>{text}</span>;
  return <span className="table-cell-text" title={text}>{text}</span>;
}

function actionTitle(action: string) {
  const labels: Record<string, string> = { approve: "Approve this application?", reject: "Reject this item?", remove: "Remove this review?", archive: "Archive this product?", delete: "Delete this review?", block: "Block this account?", unblock: "Unblock this account?", promote: "Change this account to seller?", demote: "Change this account to buyer?" };
  return labels[action] || "Confirm this action?";
}

function ProductEditor({ onDone }: { onDone: () => void }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [categoryOptions, setCategoryOptions] = useState<string[]>([
    "UI Kits",
    "Website Templates",
    "Source Code",
    "Graphics",
    "E-books",
    "Presentation Templates",
  ]);

  useEffect(() => {
    let active = true;
    void apiRequest<unknown>("/api/categories")
      .then((res) => {
        if (!active) return;
        const list = isRecord(res) && Array.isArray(res.data) ? res.data : Array.isArray(res) ? res : [];
        const names = list
          .filter(isRecord)
          .map((item) => (typeof item.name === "string" ? item.name.trim() : ""))
          .filter(Boolean);
        if (names.length > 0) setCategoryOptions(names);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const formData = new FormData(event.currentTarget);
    const price = Number(formData.get("price"));
    if (!Number.isFinite(price) || price < 0.5) {
      setError("Enter a valid product price (at least $0.50).");
      setSaving(false);
      return;
    }
    try {
      await apiRequest<unknown>("/api/products", { method: "POST", body: formData });
      toast.success("Your product was submitted for review.");
      onDone();
    } catch (reason) {
      setError(formatApiError(reason));
    } finally {
      setSaving(false);
    }
  }

  return <section className="dashboard-overview"><div className="dashboard-page-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> SELLER WORKSPACE</div><h1>Add a product.</h1><p>Share something you’ve made with care.</p></div><Link className="button button-outline" href="/dashboard/seller/products"><X size={14} /> Cancel</Link></div><form className="dashboard-editor-form" onSubmit={submit}><label>Product name<input name="name" required maxLength={100} placeholder="A thoughtful name for your product" /></label><label>Category<select name="category" required defaultValue=""><option value="" disabled>Choose a category</option>{categoryOptions.map((cat) => <option key={cat} value={cat}>{cat}</option>)}</select></label><label>Price (USD)<input name="price" type="number" min="0.5" max="10000" step="0.01" required /></label><label>File type<input name="fileType" required maxLength={40} placeholder="Figma, PDF, ZIP..." /></label><label className="editor-full">Short description<input name="shortDescription" maxLength={300} placeholder="A quick one-line summary (optional)" /></label><label className="editor-full">Full description<textarea name="description" minLength={20} maxLength={4000} required placeholder="What does it help someone make?" /></label><label className="editor-full">Tags<input name="tags" maxLength={200} placeholder="figma, dashboard, saas (comma-separated)" /></label><label>Product files<input name="files" type="file" required multiple accept=".zip,.pdf,.fig,.figma,.psd,.ai,.svg,.png,.jpg,.jpeg,.epub,.pptx,.ppt,.html,.js,.ts" /><small>Upload the files included in the product. The backend enforces its file size limit.</small></label><label>Thumbnail / Preview image<input name="thumbnail" type="file" accept="image/png,image/jpeg,image/webp" /><small>Use a clear image that represents your work.</small></label>{error && <p className="editor-error" role="alert">{error}</p>}<div className="editor-submit-row"><span><ShieldCheck size={15} /> New products are reviewed before they appear publicly.</span><button className="button button-primary" type="submit" disabled={saving}>{saving ? <LoaderCircle className="ai-spinner" size={15} /> : <><Upload size={15} /> Submit for review</>}</button></div></form></section>;
}

function ReviewEditor({ onSaved }: { onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [eligibleProducts, setEligibleProducts] = useState<RecordRow[]>([]);
  const [productsError, setProductsError] = useState("");

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    void apiRequest<unknown>("/api/reviews/eligible-products", { signal: controller.signal })
      .then((response) => setEligibleProducts(readItems(response)))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setProductsError(formatApiError(error));
      });
    return () => controller.abort();
  }, [open]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const form = new FormData(event.currentTarget);
      await apiRequest<unknown>("/api/reviews", { method: "POST", body: JSON.stringify({ productId: form.get("productId"), rating: Number(form.get("rating")), comment: form.get("comment") }) });
      toast.success("Your review was submitted.");
      setOpen(false);
      onSaved();
    } catch (error) {
      toast.error(formatApiError(error));
    } finally {
      setSaving(false);
    }
  }

  return <div className="dashboard-review-editor"><button className="button button-primary" type="button" onClick={() => { setProductsError(""); setOpen((value) => !value); }}>{open ? "Close review form" : "Write a review"} <ArrowUpRight size={14} /></button>{open && <form onSubmit={submit}><label>Purchased product<select name="productId" required defaultValue=""><option value="" disabled>Choose an eligible purchase</option>{eligibleProducts.map((product) => { const id = toText(product.id ?? product._id); return id ? <option value={id} key={id}>{toText(product.name ?? product.productName)}</option> : null; })}</select></label>{productsError && <p className="editor-error" role="alert">{productsError}</p>}{!productsError && eligibleProducts.length === 0 && <p className="table-muted">No eligible purchases are available for review yet.</p>}<label>Rating<select name="rating" defaultValue="5"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select></label><label>Review<textarea name="comment" required minLength={8} maxLength={1500} placeholder="What did you think?" /></label><button className="button button-primary" type="submit" disabled={saving || eligibleProducts.length === 0}>{saving ? "Saving…" : "Submit review"}</button></form>}</div>;
}

function EditDialog({ row, config, endpoint, resourceKey, onClose, onSaved }: { row: RecordRow; config: ResourceConfig; endpoint: string; resourceKey: string; onClose: () => void; onSaved: () => void }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const id = toText(row.id ?? row._id);
  const keys = resourceKey === "reviews" ? ["rating", "comment"] : resourceKey === "products" ? ["name", "category", "price", "description"] : config.columns.filter((column) => ["name", "comment"].includes(column.key)).map((column) => column.key);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!id) {
      setError("This record is missing its server ID.");
      return;
    }
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const values: Record<string, string | number> = {};
    for (const key of keys) {
      const value = String(form.get(key) || "").trim();
      values[key] = key === "rating" || key === "price" ? Number(value) : value;
    }
    try {
        const url = resourceKey === "reviews"
          ? `/api/${toText(row.sellerId) ? "seller/reviews" : "reviews"}/${encodeURIComponent(id)}`
          : resourceKey === "products"
            ? `/api/products/${encodeURIComponent(id)}`
            : `${endpoint}/${encodeURIComponent(id)}`;
      await apiRequest<unknown>(url, { method: "PATCH", body: JSON.stringify(values) });
      toast.success("Changes saved.");
      onSaved();
    } catch (reason) {
      setError(formatApiError(reason));
    } finally {
      setSaving(false);
    }
  }

  return <div className="dashboard-modal-backdrop"><form className="dashboard-action-modal" onSubmit={submit}><button className="dashboard-modal-close" type="button" aria-label="Close dialog" onClick={onClose}><X size={17} /></button><div className="eyebrow"><span className="eyebrow-dot" /> EDIT DETAILS</div><h2>Make your changes.</h2>{keys.map((key) => <label key={key}>{key === "comment" ? "Review" : key === "name" ? "Name" : key === "price" ? "Price" : key === "rating" ? "Rating" : "Category"}{key === "comment" || key === "description" ? <textarea name={key} required defaultValue={toText(row[key])} /> : key === "category" ? <select name={key} defaultValue={toText(row[key])}><option>UI Kits</option><option>Website Templates</option><option>Source Code</option><option>Graphics</option><option>E-books</option><option>Presentation Templates</option></select> : <input name={key} type={key === "rating" || key === "price" ? "number" : "text"} min={key === "rating" ? 1 : key === "price" ? 0 : undefined} max={key === "rating" ? 5 : undefined} step={key === "rating" || key === "price" ? "0.01" : undefined} required defaultValue={toText(row[key])} />}</label>)}{error && <p className="editor-error">{error}</p>}<div><button className="button button-outline" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit" disabled={saving}>{saving ? <LoaderCircle className="ai-spinner" size={15} /> : "Save changes"}</button></div></form></div>;
}
