
import CRMLayout from "@/components/crm-layout";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  Globe,
  Plus,
  LayoutTemplate,
  Eye,
  FileText,
  ExternalLink,
} from "lucide-react";

async function WebsiteStudioContent() {
  await connection();

  const supabase = await createClient();

  const { data: websites, error } = await supabase
    .from("websites")
    .select("id, name, slug, status, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Website loading error:", error.message);

    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-700">
          Unable to load websites
        </h2>
        <p className="mt-2 text-sm text-red-600">
          Please refresh the page or try again.
        </p>
      </div>
    );
  }

  const total = websites?.length ?? 0;

  const published =
    websites?.filter((site) => site.status === "published").length ?? 0;

  const drafts =
    websites?.filter((site) => site.status === "draft").length ?? 0;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-600">
            WEBSITE MANAGEMENT
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Website Studio
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Create, customize and manage your business websites.
          </p>
        </div>

        <Link
          href="/website-studio/create"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Website
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Websites"
          value={total}
          icon={<Globe size={20} />}
        />

        <StatCard
          title="Published"
          value={published}
          icon={<Eye size={20} />}
        />

        <StatCard
          title="Draft Websites"
          value={drafts}
          icon={<FileText size={20} />}
        />

        <StatCard
          title="Templates"
          value="Coming Soon"
          icon={<LayoutTemplate size={20} />}
        />
      </div>

      {/* Website List */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="font-semibold text-slate-900">
              Your Websites
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage all your created websites.
            </p>
          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            {total} Websites
          </span>
        </div>

        {!websites || websites.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Globe
              className="mx-auto text-slate-300"
              size={42}
            />

            <h3 className="mt-4 font-semibold text-slate-800">
              No websites created yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Start building your first business website.
            </p>

            <Link
              href="/website-studio/create"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Plus size={17} />
              Create Your First Website
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {websites.map((site) => (
              <div
                key={site.id}
                className="flex flex-col justify-between gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-semibold text-slate-800">
                    {site.name}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {site.slug}
                  </p>

                  <span
                    className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                      site.status === "published"
                        ? "bg-green-50 text-green-700"
                        : site.status === "archived"
                          ? "bg-slate-100 text-slate-600"
                          : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {site.status}
                  </span>
                </div>

                <Link
                  href={`/website-studio/${site.id}`}
                  className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 sm:self-auto"
                >
                  Open Website
                  <ExternalLink size={15} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 transition hover:shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <span className="text-blue-600">
          {icon}
        </span>
      </div>

      <p className="mt-3 text-2xl font-bold text-slate-900">
        {value}
      </p>
    </div>
  );
}

export default function WebsiteStudioPage() {
  return (
    <CRMLayout>
      <Suspense
        fallback={
          <div className="p-8 text-center text-sm text-slate-500">
            Loading Website Studio...
          </div>
        }
      >
        <WebsiteStudioContent />
      </Suspense>
    </CRMLayout>
  );
}
