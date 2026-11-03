
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { CSSProperties } from "react";
import { Suspense } from "react";

type BuilderElement = {
  id: string;
  type: "text" | "image" | "button" | "container";
  text: string;
  imageUrl?: string;
  design?: {
    desktop?: Record<string, unknown>;
    tablet?: Record<string, unknown>;
    mobile?: Record<string, unknown>;
  };
};

type Section = {
  id: string;
  type: string;
  title: string;
  subtitle: string;
  buttonText: string;
  imageUrl?: string;
  elements?: BuilderElement[];
};

async function WebsitePreviewContent({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  await connection();

  const { websiteId } = await params;
  const supabase = await createClient();

  // Fetch website details
  const { data: website, error: websiteError } = await supabase
    .from("websites")
    .select("id, name")
    .eq("id", websiteId)
    .single();

  if (websiteError || !website) {
    notFound();
  }

  // Fetch homepage content
  const { data: page, error: pageError } = await supabase
    .from("website_pages")
    .select("title, content")
    .eq("website_id", websiteId)
    .eq("is_homepage", true)
    .single();

  if (pageError || !page) {
    notFound();
  }

  const content = page.content as { sections?: Section[] } | null;

  const sections = Array.isArray(content?.sections)
    ? content.sections
    : [];

  // Section background colors
  const sectionColors: Record<string, string> = {
    hero: "bg-slate-900 text-white",
    about: "bg-white text-slate-900",
    services: "bg-slate-50 text-slate-900",
    testimonials: "bg-indigo-50 text-slate-900",
    pricing: "bg-white text-slate-900",
    contact: "bg-slate-900 text-white",
    footer: "bg-slate-950 text-white",
  };

  return (
    <main className="min-h-screen bg-white">

      {/* Preview Header */}
      <div className="sticky top-0 z-50 flex items-center justify-between border-b bg-white/95 px-5 py-3 backdrop-blur">

        <div>
          <p className="text-sm font-semibold text-slate-900">
            {website.name}
          </p>

          <p className="text-xs text-slate-500">
            Website Preview
          </p>
        </div>

        <Link
          href={`/website-studio/${websiteId}/builder`}
          className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-slate-50"
        >
          <ArrowLeft size={16} />
          Back to Editor
        </Link>

      </div>

      {/* Website Content */}
      {sections.length === 0 ? (

        <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">

          <h1 className="text-2xl font-bold text-slate-800">
            Your website is empty
          </h1>

          <p className="mt-2 text-slate-500">
            Add sections in Website Builder to see your website preview.
          </p>

        </div>

      ) : (

        sections.map((section) => (

          <section
            key={section.id}
            className={`flex min-h-[230px] flex-col items-center justify-center px-6 py-16 text-center ${
              sectionColors[section.type] ?? "bg-white text-slate-900"
            }`}
          >

            {/* Section Image */}
            {section.imageUrl && (
              <img
                src={section.imageUrl}
                alt={section.title || "Website image"}
                className="mb-8 max-h-[420px] w-full max-w-3xl rounded-xl object-cover"
              />
            )}

            {/* Hero Label */}
            {section.type === "hero" && (
              <span className="mb-5 rounded-full border border-current/30 px-4 py-2 text-xs tracking-wider">
                WELCOME TO {website.name.toUpperCase()}
              </span>
            )}

            {/* Section Title */}
            <h2 className="max-w-3xl text-3xl font-bold md:text-5xl">
              {section.title}
            </h2>

            {/* Section Subtitle */}
            <p className="mt-5 max-w-2xl text-base opacity-80 md:text-lg">
              {section.subtitle}
            </p>

            {/* Section Button */}
            {section.type !== "footer" && section.buttonText && (
              <button
                type="button"
                className="mt-8 rounded-lg bg-indigo-600 px-7 py-3 font-semibold text-white"
              >
                {section.buttonText}
              </button>
            )}

            {/* Builder Elements */}
            {(section.elements ?? []).map((element) => {

              const design = element.design?.desktop ?? {};

              // Validate text alignment
              const textAlign: CSSProperties["textAlign"] =
                design.alignment === "left" ||
                design.alignment === "right" ||
                design.alignment === "center" ||
                design.alignment === "justify"
                  ? design.alignment
                  : "center";

              // Validate image object fit
              const objectFit: CSSProperties["objectFit"] =
                design.objectFit === "contain" ||
                design.objectFit === "cover" ||
                design.objectFit === "fill" ||
                design.objectFit === "none" ||
                design.objectFit === "scale-down"
                  ? design.objectFit
                  : "cover";

              // Element Styles
              const elementStyle: CSSProperties = {
                width:
                  typeof design.width === "string"
                    ? design.width
                    : "100%",

                color:
                  typeof design.color === "string"
                    ? design.color
                    : undefined,

                backgroundColor:
                  typeof design.backgroundColor === "string"
                    ? design.backgroundColor
                    : undefined,

                fontSize:
                  typeof design.fontSize === "number"
                    ? `${design.fontSize}px`
                    : undefined,

                fontWeight:
                  typeof design.fontWeight === "number"
                    ? design.fontWeight
                    : undefined,

                fontFamily:
                  typeof design.fontFamily === "string"
                    ? design.fontFamily
                    : undefined,

                lineHeight:
                  typeof design.lineHeight === "number"
                    ? design.lineHeight
                    : undefined,

                textAlign,

                padding:
                  typeof design.padding === "number"
                    ? `${design.padding}px`
                    : "12px",

                borderRadius:
                  typeof design.borderRadius === "number"
                    ? `${design.borderRadius}px`
                    : "8px",

                marginTop:
                  typeof design.marginTop === "number"
                    ? `${design.marginTop}px`
                    : "16px",

                marginBottom:
                  typeof design.marginBottom === "number"
                    ? `${design.marginBottom}px`
                    : "16px",
              };

              return (

                <div
                  key={element.id}
                  className="max-w-full"
                  style={elementStyle}
                >

                  {/* Text Element */}
                  {element.type === "text" && (
                    <p>{element.text}</p>
                  )}

                  {/* Button Element */}
                  {element.type === "button" && (
                    <span className="inline-block font-semibold">
                      {element.text}
                    </span>
                  )}

                  {/* Image Element */}
                  {element.type === "image" && element.imageUrl && (
                    <img
                      src={element.imageUrl}
                      alt={element.text}
                      className="mx-auto max-w-full"
                      style={{
                        height:
                          typeof design.height === "string" &&
                          design.height !== "auto"
                            ? design.height
                            : "auto",

                        objectFit,

                        borderRadius: elementStyle.borderRadius,
                      }}
                    />
                  )}

                  {/* Image Without URL */}
                  {element.type === "image" && !element.imageUrl && (
                    <p>{element.text}</p>
                  )}

                  {/* Container Element */}
                  {element.type === "container" && (
                    <div className="border border-current/30 p-6">
                      {element.text}
                    </div>
                  )}

                </div>
              );
            })}

            {/* Footer Copyright */}
            {section.type === "footer" && (
              <p className="mt-8 text-xs opacity-70">
                © {new Date().getFullYear()} {website.name}. All rights reserved.
              </p>
            )}

          </section>
        ))
      )}

    </main>
  );
}

export default function WebsitePreviewPage({
  params,
}: {
  params: Promise<{ websiteId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white text-slate-500">
          Loading Website Preview...
        </div>
      }
    >
      <WebsitePreviewContent params={params} />
    </Suspense>
  );
}
