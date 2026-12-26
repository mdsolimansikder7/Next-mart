import { notFound } from "next/navigation";
import { DashboardOverview } from "@/components/dashboard-overview";
import { DashboardResource } from "@/components/dashboard-resource";

const validKeys = new Set([
  "purchases",
  "reviews",
  "profile",
  "products",
  "products/new",
  "products/add",
  "sales",
  "earnings",
  "users",
  "applications",
  "sellers",
  "orders",
  "payments",
]);

const rolePrefixes = new Set(["buyer", "seller", "admin"]);

type DashboardSectionProps = {
  params: Promise<{ section: string[] }>;
};

export default async function DashboardSection({ params }: DashboardSectionProps) {
  const { section } = await params;
  if (section.length === 0) {
    return <DashboardOverview />;
  }

  let requiredRole: "buyer" | "seller" | "admin" | undefined;
  let rest = section;

  if (rolePrefixes.has(section[0])) {
    requiredRole = section[0] as "buyer" | "seller" | "admin";
    rest = section.slice(1);
  }

  if (rest.length === 0) {
    return <DashboardOverview requiredRole={requiredRole} />;
  }

  const normalizedRest = rest
    .join("/")
    .replace(/^products\/add$/, "products/new")
    .replace(/^sellers$/, "applications")
    .split("/");
  const key = normalizedRest.join("/");

  if (!validKeys.has(rest.join("/")) && !validKeys.has(key)) {
    notFound();
  }

  return <DashboardResource section={normalizedRest} requiredRole={requiredRole} />;
}
