
import CRMLayout from "@/components/crm-layout";
import Link from "next/link";
import { ArrowLeft, Globe } from "lucide-react";
import CreateWebsiteForm from "./create-website-form";

export default function CreateWebsitePage() {
  return (
    <CRMLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <Link
            href="/website-studio"
            className="mb-5 inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Website Studio
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Globe size={23} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Create New Website
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Set up your website and choose how you want to start.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <CreateWebsiteForm />
        </div>
      </div>
    </CRMLayout>
  );
}
