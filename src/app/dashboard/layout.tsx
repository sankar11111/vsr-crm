
import { Suspense } from "react";
import DashboardAuthGuard from "./dashboard-auth-guard";

function DashboardLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <p className="text-sm text-slate-500">
        Verifying your VSR CRM account...
      </p>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardAuthGuard>
        {children}
      </DashboardAuthGuard>
    </Suspense>
  );
}
