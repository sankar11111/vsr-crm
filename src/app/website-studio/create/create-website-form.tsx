
"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { createWebsiteAction } from "../actions";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Creating Website..." : "Create Website"}
    </button>
  );
}

export default function CreateWebsiteForm() {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(formData: FormData) {
    setError("");

    const result = await createWebsiteAction(formData);

    if (result?.error) {
      setError(result.error);
    }
  }

  function updateName(value: string) {
    setName(value);

    setSlug(
      value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
    );
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Website Name *
        </label>
        <input
          name="name"
          value={name}
          onChange={(e) => updateName(e.target.value)}
          required
          placeholder="Example: ABC Business Website"
          className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Website URL Slug *
        </label>
        <div className="flex overflow-hidden rounded-lg border border-slate-200 focus-within:border-blue-500">
          <span className="bg-slate-50 px-3 py-3 text-sm text-slate-500">
            /sites/
          </span>
          <input
            name="slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase())}
            required
            placeholder="abc-business"
            className="min-w-0 flex-1 px-3 py-3 text-sm outline-none"
          />
        </div>
        <p className="mt-1 text-xs text-slate-500">
          This will be used as the website's unique identifier.
        </p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Website Description
        </label>
        <textarea
          name="description"
          rows={4}
          placeholder="Briefly describe this website..."
          className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Website Category *
        </label>
        <select
          name="category"
          required
          defaultValue=""
          className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
        >
          <option value="" disabled>
            Select a category
          </option>
          <option value="business">Business</option>
          <option value="portfolio">Portfolio</option>
          <option value="ecommerce">E-commerce</option>
          <option value="education">Education</option>
          <option value="services">Services</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div>
        <label className="mb-3 block text-sm font-medium text-slate-700">
          Choose Starting Point *
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="cursor-pointer">
            <input
              type="radio"
              name="template"
              value="blank"
              defaultChecked
              className="peer sr-only"
            />
            <div className="rounded-xl border-2 border-slate-200 p-4 transition peer-checked:border-blue-600 peer-checked:bg-blue-50">
              <div className="mb-3 flex h-24 items-center justify-center rounded-lg bg-slate-100">
                <span className="text-3xl text-slate-400">＋</span>
              </div>
              <p className="font-semibold text-slate-800">
                Blank Website
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Start designing from scratch.
              </p>
            </div>
          </label>

          <label className="cursor-pointer">
            <input
              type="radio"
              name="template"
              value="business-starter"
              className="peer sr-only"
            />
            <div className="rounded-xl border-2 border-slate-200 p-4 transition peer-checked:border-blue-600 peer-checked:bg-blue-50">
              <div className="mb-3 flex h-24 flex-col justify-center gap-2 rounded-lg bg-slate-100 p-4">
                <div className="h-3 w-2/3 rounded bg-slate-300" />
                <div className="h-2 w-full rounded bg-slate-200" />
                <div className="h-2 w-4/5 rounded bg-slate-200" />
                <div className="h-4 w-1/3 rounded bg-blue-300" />
              </div>
              <p className="font-semibold text-slate-800">
                Business Starter
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Start with a basic business layout.
              </p>
            </div>
          </label>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex justify-end border-t border-slate-100 pt-5">
        <SubmitButton />
      </div>
    </form>
  );
}
