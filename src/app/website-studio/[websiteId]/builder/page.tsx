
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import BuilderEditor from "./builder-editor";

async function BuilderContent({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  await connection();

  const { websiteId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: website, error: websiteError } = await supabase
    .from("websites")
    .select("id, name")
    .eq("id", websiteId)
    .single();

  if (websiteError || !website) notFound();

  const { data: homepage, error: pageError } = await supabase
    .from("website_pages")
    .select("id, content")
    .eq("website_id", websiteId)
    .eq("is_homepage", true)
    .single();

  if (pageError || !homepage) {
    throw new Error("Unable to load the website homepage.");
  }

  return (
    <BuilderEditor
      websiteId={website.id}
      websiteName={website.name}
      initialContent={homepage.content}
    />
  );
}

export default function WebsiteBuilderPage({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8">Loading Website Builder...</div>}>
      <BuilderContent params={params} />
    </Suspense>
  );
}
