
import CRMLayout from "@/components/crm-layout";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { publishWebsiteAction } from "./builder/actions";
import SEOSettingsForm from "./seo-settings-form";
import DomainManagement from "./domain-management";

import {
  ArrowLeft,
  Globe,
  FileText,
  Settings,
  Palette,
  Search,
} from "lucide-react";

async function WebsiteDetailsContent({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  await connection();

  const { websiteId } = await params;
  const supabase = await createClient();

  // Fetch website details and SEO settings
  const { data: website, error } = await supabase
    .from("websites")
    .select(`
      id,
      name,
      slug,
      description,
      status,
      created_at,
      seo_title,
      seo_description,
      seo_keywords,
      seo_image_url,
      seo_canonical_url,
      seo_noindex
    `)
    .eq("id", websiteId)
    .single();

  if (error || !website) {
    notFound();
  }

  // Fetch website pages
  const { data: pages, error: pagesError } = await supabase
    .from("website_pages")
    .select("id, title, slug, is_homepage, status, sort_order")
    .eq("website_id", websiteId)
    .order("sort_order", { ascending: true });

  if (pagesError) {
    throw new Error("Unable to load website pages.");
  }

  // Fetch connected website domains and ownership verification details
  const { data: domains, error: domainsError } = await supabase
    .from("website_domains")
    .select(`
      id,
      domain,
      is_primary,
      verification_status,
      verification_token,
      ownership_verified_at
    `)
    .eq("website_id", websiteId)
    .order("created_at", { ascending: true });

  if (domainsError) {
    throw new Error("Unable to load website domains.");
  }

  // Server action wrapper for the Publish form
  async function publishAction() {
    "use server";

    await publishWebsiteAction(websiteId);
  }

  return (
    <div className="space-y-7">

      {/* Back Navigation */}
      <Link
        href="/website-studio"
        className="inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-blue-600"
      >
        <ArrowLeft size={16} />
        Back to Website Studio
      </Link>

      {/* Website Heading and Actions */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

        <div>
          <p className="text-sm font-medium text-blue-600">
            WEBSITE DETAILS
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {website.name}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your website and its pages.
          </p>
        </div>

        {/* Website Actions */}
        <div className="flex flex-wrap items-center gap-3">

          {/* Website Status */}
          <span
            className={`w-fit rounded-full px-3 py-1.5 text-xs font-medium capitalize ${
              website.status === "published"
                ? "bg-emerald-50 text-emerald-700"
                : website.status === "archived"
                ? "bg-slate-100 text-slate-600"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {website.status}
          </span>

          {/* Preview Website */}
          <Link
            href={`/website-studio/${websiteId}/preview`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Globe size={17} />
            Preview Website
          </Link>

          {/* Publish Website */}
          <form action={publishAction}>
            <button
              type="submit"
              disabled={website.status === "published"}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Globe size={17} />

              {website.status === "published"
                ? "Published"
                : "Publish Website"}
            </button>
          </form>

          {/* Open Website Builder */}
          <Link
            href={`/website-studio/${websiteId}/builder`}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Palette size={17} />
            Open Website Builder
          </Link>

        </div>
      </div>

      {/* Website Information and Settings */}
      <div className="grid gap-5 md:grid-cols-2">

        {/* Website Information */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">

          <div className="flex items-center gap-3">
            <Globe className="text-blue-600" size={22} />

            <h2 className="font-semibold text-slate-800">
              Website Information
            </h2>
          </div>

          <div className="mt-5 space-y-4 text-sm">

            <div>
              <p className="text-slate-500">
                Website Name
              </p>

              <p className="mt-1 font-medium text-slate-800">
                {website.name}
              </p>
            </div>

            <div>
              <p className="text-slate-500">
                Website Slug
              </p>

              <p className="mt-1 font-medium text-slate-800">
                {website.slug}
              </p>
            </div>

            <div>
              <p className="text-slate-500">
                Description
              </p>

              <p className="mt-1 text-slate-700">
                {website.description || "No description added."}
              </p>
            </div>

          </div>
        </div>

        {/* Website Settings */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">

          <div className="flex items-center gap-3">
            <Settings className="text-blue-600" size={22} />

            <h2 className="font-semibold text-slate-800">
              Website Settings
            </h2>
          </div>

          <p className="mt-4 text-sm text-slate-500">
            Website configuration and publishing options will be available here.
          </p>

        </div>
      </div>

      {/* SEO Settings */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">

        <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-5">

          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50">
            <Search className="text-blue-600" size={23} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              SEO Settings
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Improve how your website appears in search engines and social media.
            </p>
          </div>

        </div>

        <SEOSettingsForm
          websiteId={websiteId}
          initialSettings={{
            seo_title: website.seo_title,
            seo_description: website.seo_description,
            seo_keywords: website.seo_keywords,
            seo_image_url: website.seo_image_url,
            seo_canonical_url: website.seo_canonical_url,
            seo_noindex: website.seo_noindex,
          }}
        />

      </div>

      {/* Domain Management */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">

        <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-5">

          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50">
            <Globe className="text-indigo-600" size={23} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Domain Management
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Connect and manage your custom website domains.
            </p>
          </div>

        </div>

        <DomainManagement
          websiteId={websiteId}
          initialDomains={domains ?? []}
        />

      </div>

      {/* Website Pages */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">

        {/* Pages Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5">

          <div>
            <h2 className="font-semibold text-slate-900">
              Website Pages
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage the pages of your website.
            </p>
          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
            {pages?.length ?? 0} Pages
          </span>

        </div>

        {/* Empty Pages State */}
        {!pages || pages.length === 0 ? (

          <div className="p-10 text-center">

            <FileText
              className="mx-auto text-slate-300"
              size={36}
            />

            <p className="mt-3 font-medium text-slate-700">
              No pages found
            </p>

          </div>

        ) : (

          /* Pages List */
          <div className="divide-y divide-slate-100">

            {pages.map((page) => (

              <div
                key={page.id}
                className="flex items-center justify-between gap-4 p-5"
              >

                <div className="flex items-center gap-3">

                  <FileText
                    className="text-slate-400"
                    size={20}
                  />

                  <div>

                    <p className="font-medium text-slate-800">

                      {page.title}

                      {page.is_homepage && (
                        <span className="ml-2 text-xs text-blue-600">
                          Homepage
                        </span>
                      )}

                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      /{page.slug} · {page.status}
                    </p>

                  </div>
                </div>

                {/* Edit Homepage */}
                {page.is_homepage && (

                  <Link
                    href={`/website-studio/${websiteId}/builder`}
                    className="text-sm font-medium text-indigo-600 transition hover:text-indigo-800"
                  >
                    Edit Page
                  </Link>

                )}

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}

export default function WebsiteDetailsPage({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-500">
          Loading Website...
        </div>
      }
    >
      <CRMLayout>
        <WebsiteDetailsContent params={params} />
      </CRMLayout>
    </Suspense>
  );
}
