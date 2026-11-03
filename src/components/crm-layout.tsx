
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/dashboard/actions";
import { createClient } from "@/lib/supabase/client";
import {
  LayoutDashboard, Users, Contact, GitBranch,
  CalendarDays, UserRound, Package, ShoppingCart,
  BarChart3, Megaphone, Globe, Bot, Settings,
  Search, Bell, Menu, X, ShieldCheck, LogOut
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Leads", href: "/leads", icon: Users },
  { name: "Contacts", href: "/contacts", icon: Contact },
  { name: "Pipeline", href: "/pipeline", icon: GitBranch },
  { name: "Follow-ups", href: "/follow-ups", icon: CalendarDays },
  { name: "Team Management", href: "/team", icon: UserRound },
  { name: "Products", href: "/products", icon: Package },
  { name: "Sales & Orders", href: "/sales", icon: ShoppingCart },
  { name: "Reports", href: "/reports", icon: BarChart3 },
  { name: "Campaigns", href: "/campaigns", icon: Megaphone },
  { name: "Website Studio", href: "/website-studio", icon: Globe },
  { name: "AI Assistant", href: "/ai-assistant", icon: Bot },
];

export default function CRMLayout({
  children,
  title = "VSR CRM",
  subtitle = "Business Management Platform",
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const [profileName, setProfileName] = useState("VSR Admin");
const [profileRole, setProfileRole] = useState("Business Admin");
const [profileInitials, setProfileInitials] = useState("VA");

useEffect(() => {
  let isMounted = true;

  async function loadProfile() {
    const supabase = createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    const { data } = await supabase
      .from("profiles")
      .select("full_name, role")
      .eq("user_id", user.id)
      .maybeSingle();

    if (isMounted && data) {
      const name = data.full_name || "VSR Admin";

      setProfileName(name);
      setProfileRole(
        (data.role || "business_admin")
          .replaceAll("_", " ")
          .replace(/\b\w/g, (letter: string) => letter.toUpperCase())
      );

      setProfileInitials(
        name
          .split(" ")
          .filter(Boolean)
          .map((part: string) => part[0])
          .join("")
          .slice(0, 2)
          .toUpperCase()
      );
    }
  }

  loadProfile();

  return () => {
    isMounted = false;
  };
}, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-950 text-white transition-transform duration-300 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-800 px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2">
              <ShieldCheck size={24} />
            </div>
            <span className="text-xl font-bold">VSR CRM</span>
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="text-slate-400 lg:hidden"
            aria-label="Close navigation"
          >
            <X size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const active = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                    active
                      ? "bg-blue-600 text-white"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <item.icon size={18} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-800 p-5">
          <Link
            href="/settings"
            className="mb-4 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <Settings size={18} />
            Settings
          </Link>
          <form action={logoutAction} className="mb-4">
  <button
    type="submit"
    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
  >
    <LogOut size={18} />
    Logout
  </button>
</form>

          <div className="flex items-center gap-3">
  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold">
    {profileInitials}
  </div>
  <div>
    <p className="text-sm font-semibold">{profileName}</p>
    <p className="text-xs text-slate-500">{profileRole}</p>
  </div>
</div>
        </div>
      </aside>

      {/* Main area */}
      <div className="lg:ml-64">

        {/* Top navigation */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="text-slate-600 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={23} />
            </button>

            <div>
              <h1 className="text-lg font-bold">{title}</h1>
              <p className="text-xs text-slate-500">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 md:flex">
              <Search size={17} className="text-slate-400" />
              <input
                placeholder="Search anything..."
                className="w-40 bg-transparent text-sm outline-none"
              />
            </div>

            <button
              aria-label="Notifications"
              className="text-slate-500 hover:text-blue-600"
            >
              <Bell size={20} />
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
              VA
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="min-h-[calc(100vh-80px)] p-5 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
