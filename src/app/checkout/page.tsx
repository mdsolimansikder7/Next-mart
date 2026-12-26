import type { Metadata } from "next";
import { CheckoutPage } from "@/components/checkout-page";

export const metadata: Metadata = { title: "Secure checkout" };

type CheckoutRouteProps = {
  searchParams: Promise<{ product?: string }>;
};

export default async function CheckoutRoute({ searchParams }: CheckoutRouteProps) {
  const { product = "" } = await searchParams;
  return <CheckoutPage slug={product} />;
}
