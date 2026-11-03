
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function saveWebsitePage(
  websiteId: string,
  content: Record<string, unknown>
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Please login again." };
  }

  const { data: page, error: findError } = await supabase
    .from("website_pages")
    .select("id")
    .eq("website_id", websiteId)
    .eq("is_homepage", true)
    .single();

  if (findError || !page) {
    return { success: false, message: "Homepage not found." };
  }

  const { error } = await supabase
    .from("website_pages")
    .update({ content })
    .eq("id", page.id)
    .eq("website_id", websiteId);

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath(`/website-studio/${websiteId}`);
  revalidatePath(`/website-studio/${websiteId}/preview`);

  return {
    success: true,
    message: "Website draft saved successfully.",
  };
}

export async function publishWebsiteAction(websiteId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Please login again." };
  }

  const { data: website, error: websiteError } = await supabase
    .from("websites")
    .select("id")
    .eq("id", websiteId)
    .single();

  if (websiteError || !website) {
    return { success: false, message: "Website not found." };
  }

  const { data: homepage, error: pageError } = await supabase
    .from("website_pages")
    .select("id")
    .eq("website_id", websiteId)
    .eq("is_homepage", true)
    .single();

  if (pageError || !homepage) {
    return { success: false, message: "Homepage not found." };
  }

  const { error: publishPageError } = await supabase
    .from("website_pages")
    .update({ status: "published" })
    .eq("id", homepage.id);

  if (publishPageError) {
    return {
      success: false,
      message: publishPageError.message,
    };
  }

  const { error: publishWebsiteError } = await supabase
    .from("websites")
    .update({ status: "published" })
    .eq("id", websiteId);

  if (publishWebsiteError) {
    return {
      success: false,
      message: publishWebsiteError.message,
    };
  }

  revalidatePath(`/website-studio/${websiteId}`);
  revalidatePath("/website-studio");

  return {
    success: true,
    message: "Website published successfully!",
  };
}
