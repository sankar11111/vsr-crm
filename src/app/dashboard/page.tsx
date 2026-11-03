
import CRMLayout from "@/components/crm-layout";
import { Users, Contact, CheckCircle2, Clock } from "lucide-react";

const stats = [
  { title: "Total Leads", value: "1,248", icon: Users },
  { title: "Total Customers", value: "856", icon: Contact },
  { title: "Conversions", value: "186", icon: CheckCircle2 },
  { title: "Pending Follow-ups", value: "24", icon: Clock },
];

export default function DashboardPage() {
  return (
    <CRMLayout
      title="Dashboard"
      subtitle="Welcome back! Here's your business overview."
    >
      <div className="space-y-8">

        <div>
          <h2 className="text-2xl font-bold">Business Overview</h2>
          <p className="mt-1 text-sm text-slate-500">
            Monitor your leads, customers and business performance.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{stat.title}</p>
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <stat.icon size={22} />
                </div>
              </div>

              <h3 className="mt-5 text-3xl font-bold">{stat.value}</h3>
              <p className="mt-2 text-xs text-slate-400">
                Sample dashboard data
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-bold">Getting Started</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Your VSR CRM workspace is ready. We will add lead
              management, contacts, follow-ups and business analytics
              in the upcoming development stages.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-bold">CRM Modules</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Use the navigation menu to access the different areas
              of your CRM as we build them.
            </p>
          </div>
        </div>

      </div>
    </CRMLayout>
  );
}
