"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function AuthCallbackPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace("/login");
      return;
    }
    const role = session.user.role;
    const target =
      role === "admin"
        ? "/dashboard/admin"
        : role === "seller"
          ? "/dashboard/seller"
          : "/dashboard/buyer";
    router.replace(target);
  }, [isPending, router, session]);

  return (
    <div className="dashboard-loading">
      <span className="dashboard-spinner" />
      <p>Completing sign-in…</p>
    </div>
  );
}
