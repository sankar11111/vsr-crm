"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type SEOSettings = {
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  seo_image_url: string;
  seo_canonical_url: string;
  seo_noindex: boolean;
};

function validateOptionalUrl(value: string, fieldName: string) {
  if (!value) return null;

  try {
    const url = new URL(value);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return `${fieldName} must use HTTP or HTTPS.`;
    }

    return null;
  } catch {
    return `${fieldName} must be a valid URL.`;
  }
}

export async function saveSEOSettings(
  websiteId: string,
  settings: SEOSettings
) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      message: "Please login again.",
    };
  }

  const title = settings.seo_title.trim();
  const description = settings.seo_description.trim();
  const keywords = settings.seo_keywords.trim();
  const imageUrl = settings.seo_image_url.trim();
  const canonicalUrl = settings.seo_canonical_url.trim();

  if (title.length > 70) {
    return {
      success: false,
      message: "SEO title should not exceed 70 characters.",
    };
  }

  if (description.length > 320) {
    return {
      success: false,
      message: "SEO description should not exceed 320 characters.",
    };
  }

  if (keywords.length > 500) {
    return {
      success: false,
      message: "SEO keywords should not exceed 500 characters.",
    };
  }

  const imageError = validateOptionalUrl(imageUrl, "SEO image URL");
  if (imageError) {
    return { success: false, message: imageError };
  }

  const canonicalError = validateOptionalUrl(
    canonicalUrl,
    "Canonical URL"
  );

  if (canonicalError) {
    return { success: false, message: canonicalError };
  }

  const { error } = await supabase
    .from("websites")
    .update({
      seo_title: title || null,
      seo_description: description || null,
      seo_keywords: keywords || null,
      seo_image_url: imageUrl || null,
      seo_canonical_url: canonicalUrl || null,
      seo_noindex: settings.seo_noindex,
    })
    .eq("id", websiteId);

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  revalidatePath(`/website-studio/${websiteId}`);
  revalidatePath(`/sites`);

  return {
    success: true,
    message: "SEO settings saved successfully!",
  };
}