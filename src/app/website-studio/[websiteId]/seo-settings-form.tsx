"use client";

import { useState, useTransition } from "react";
import { saveSEOSettings } from "./seo-actions";

type SEOSettings = {
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
  seo_image_url: string | null;
  seo_canonical_url: string | null;
  seo_noindex: boolean;
};

type Props = {
  websiteId: string;
  initialSettings: SEOSettings;
};

export default function SEOSettingsForm({
  websiteId,
  initialSettings,
}: Props) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const [form, setForm] = useState({
    seo_title: initialSettings.seo_title ?? "",
    seo_description: initialSettings.seo_description ?? "",
    seo_keywords: initialSettings.seo_keywords ?? "",
    seo_image_url: initialSettings.seo_image_url ?? "",
    seo_canonical_url: initialSettings.seo_canonical_url ?? "",
    seo_noindex: initialSettings.seo_noindex ?? false,
  });

  function updateField(
    field: keyof typeof form,
    value: string | boolean
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setIsError(false);

    startTransition(async () => {
      const result = await saveSEOSettings(websiteId, form);

      setMessage(result.message);
      setIsError(!result.success);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">
          SEO Settings
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Configure how your website appears in search engine results
          and social media previews.
        </p>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          SEO Title
        </label>

        <input
          type="text"
          value={form.seo_title}
          onChange={(e) =>
            updateField("seo_title", e.target.value)
          }
          maxLength={70}
          placeholder="Example: VSR Business Solutions"
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <p className="text-xs text-gray-500">
          {form.seo_title.length}/70 characters
        </p>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          SEO Description
        </label>

        <textarea
          value={form.seo_description}
          onChange={(e) =>
            updateField("seo_description", e.target.value)
          }
          maxLength={320}
          rows={4}
          placeholder="Write a short description of your website..."
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <p className="text-xs text-gray-500">
          {form.seo_description.length}/320 characters
        </p>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          SEO Keywords
        </label>

        <input
          type="text"
          value={form.seo_keywords}
          onChange={(e) =>
            updateField("seo_keywords", e.target.value)
          }
          maxLength={500}
          placeholder="business, services, products, VSR"
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <p className="text-xs text-gray-500">
          Separate keywords with commas.
        </p>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Social Sharing Image URL
        </label>

        <input
          type="url"
          value={form.seo_image_url}
          onChange={(e) =>
            updateField("seo_image_url", e.target.value)
          }
          placeholder="https://example.com/preview-image.jpg"
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <p className="text-xs text-gray-500">
          Image displayed when your website link is shared on social
          media platforms.
        </p>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Canonical URL
        </label>

        <input
          type="url"
          value={form.seo_canonical_url}
          onChange={(e) =>
            updateField("seo_canonical_url", e.target.value)
          }
          placeholder="https://example.com/"
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <p className="text-xs text-gray-500">
          Optional preferred URL for search engines.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={form.seo_noindex}
            onChange={(e) =>
              updateField("seo_noindex", e.target.checked)
            }
            className="mt-1 h-4 w-4 rounded border-gray-300"
          />

          <span>
            <span className="block text-sm font-medium text-gray-800">
              Discourage search engine indexing
            </span>

            <span className="mt-1 block text-xs text-gray-500">
              Ask search engines not to show this website in search
              results. This is a request, not a guarantee.
            </span>
          </span>
        </label>
      </div>

      {message && (
        <div
          className={`rounded-lg px-4 py-3 text-sm ${
            isError
              ? "bg-red-50 text-red-700"
              : "bg-green-50 text-green-700"
          }`}
        >
          {message}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Saving SEO Settings..." : "Save SEO Settings"}
      </button>
    </form>
  );
}