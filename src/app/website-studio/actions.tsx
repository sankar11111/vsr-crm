
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function createWebsiteAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("user_id", user.id)
    .single();

  if (
    !profile ||
    !profile.is_active ||
    !["super_admin", "business_admin"].includes(profile.role)
  ) {
    return {
      error: "You are not authorized to create websites.",
    };
  }

  const name = String(formData.get("name") || "").trim();
  const slug = String(formData.get("slug") || "")
    .trim()
    .toLowerCase();
  const description = String(formData.get("description") || "").trim();
  const category = String(formData.get("category") || "").trim();
  const template = String(formData.get("template") || "blank").trim();

  if (!name || !slug || !category || !template) {
    return { error: "Please fill in all required fields." };
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return {
      error: "Use lowercase letters, numbers and hyphens in the URL slug.",
    };
  }

  const { data: website, error: websiteError } = await supabase
    .from("websites")
    .insert({
      name,
      slug,
      description,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (websiteError || !website) {
    return {
      error:
        websiteError?.code === "23505"
          ? "This website URL slug is already taken."
          : websiteError?.message || "Unable to create website.",
    };
  }

  const { error: pageError } = await supabase
    .from("website_pages")
    .insert({
      website_id: website.id,
      title: "Home",
      slug: "home",
      is_homepage: true,
      status: "draft",
      sort_order: 0,
      content: {
        category,
        template,
        sections: [],
      },
    });

  if (pageError) {
    await supabase
      .from("websites")
      .delete()
      .eq("id", website.id);

    return {
      error: pageError.message || "Unable to create the home page.",
    };
  }

  redirect(`/website-studio/${website.id}`);
}
