import { PaymentResult } from "@/components/payment-result";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;
  return <PaymentResult kind="success" sessionId={sessionId} />;
}
