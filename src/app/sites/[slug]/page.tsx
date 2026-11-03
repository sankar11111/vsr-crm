
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { CSSProperties } from "react";
import type { Metadata } from "next";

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
  title?: string;
  subtitle?: string;
  buttonText?: string;
  imageUrl?: string;
  elements?: BuilderElement[];
};

type WebsiteContent = {
  sections?: Section[];
};

type WebsiteSEOData = {
  id: string;
  name: string;
  slug: string;
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
  seo_image_url: string | null;
  seo_canonical_url: string | null;
  seo_noindex: boolean;
};

// Fetch published website SEO information
async function getPublishedWebsiteSEO(slug: string) {
  const supabase = await createClient();

  const { data: website, error } = await supabase
    .from("websites")
    .select(`
      id,
      name,
      slug,
      seo_title,
      seo_description,
      seo_keywords,
      seo_image_url,
      seo_canonical_url,
      seo_noindex
    `)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error || !website) {
    return null;
  }

  return website as WebsiteSEOData;
}

// Generate SEO metadata dynamically
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await connection();

  const { slug } = await params;
  const website = await getPublishedWebsiteSEO(slug);

  if (!website) {
    return {
      title: "Website Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = website.seo_title?.trim() || website.name;

  const description =
    website.seo_description?.trim() ||
    `Welcome to ${website.name}. Explore our website and services.`;

  const keywords = website.seo_keywords
    ?.split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean);

  const canonicalUrl = website.seo_canonical_url?.trim() || undefined;

  const imageUrl = website.seo_image_url?.trim() || undefined;

  return {
    title,
    description,

    ...(keywords && keywords.length > 0
      ? { keywords }
      : {}),

    ...(canonicalUrl
      ? {
          alternates: {
            canonical: canonicalUrl,
          },
        }
      : {}),

    robots: {
      index: !website.seo_noindex,
      follow: !website.seo_noindex,
      googleBot: {
        index: !website.seo_noindex,
        follow: !website.seo_noindex,
      },
    },

    openGraph: {
      title,
      description,
      type: "website",
      siteName: website.name,
      ...(imageUrl
        ? {
            images: [
              {
                url: imageUrl,
                alt: website.name,
              },
            ],
          }
        : {}),
    },

    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      title,
      description,
      ...(imageUrl
        ? {
            images: [imageUrl],
          }
        : {}),
    },
  };
}

async function PublicWebsiteContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();

  const { slug } = await params;
  const supabase = await createClient();

  // Fetch published website
  const { data: website, error: websiteError } = await supabase
    .from("websites")
    .select("id, name, slug")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (websiteError || !website) {
    notFound();
  }

  // Fetch published homepage
  const { data: page, error: pageError } = await supabase
    .from("website_pages")
    .select("title, content")
    .eq("website_id", website.id)
    .eq("is_homepage", true)
    .eq("status", "published")
    .maybeSingle();

  if (pageError || !page) {
    notFound();
  }

  const content = page.content as WebsiteContent | null;

  const sections = Array.isArray(content?.sections)
    ? content.sections
    : [];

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

      {/* Website Sections */}
      {sections.length === 0 ? (
        <div className="flex min-h-screen items-center justify-center px-6 text-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              {website.name}
            </h1>

            <p className="mt-3 text-slate-500">
              Welcome to our website.
            </p>
          </div>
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
            {section.title && (
              <h2 className="max-w-3xl text-3xl font-bold md:text-5xl">
                {section.title}
              </h2>
            )}

            {/* Section Subtitle */}
            {section.subtitle && (
              <p className="mt-5 max-w-2xl text-base opacity-80 md:text-lg">
                {section.subtitle}
              </p>
            )}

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

              const textAlign: CSSProperties["textAlign"] =
                design.alignment === "left" ||
                design.alignment === "right" ||
                design.alignment === "center" ||
                design.alignment === "justify"
                  ? design.alignment
                  : "center";

              const objectFit: CSSProperties["objectFit"] =
                design.objectFit === "contain" ||
                design.objectFit === "cover" ||
                design.objectFit === "fill" ||
                design.objectFit === "none" ||
                design.objectFit === "scale-down"
                  ? design.objectFit
                  : "cover";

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

                  {/* Text */}
                  {element.type === "text" && (
                    <p>{element.text}</p>
                  )}

                  {/* Button */}
                  {element.type === "button" && (
                    <span className="inline-block font-semibold">
                      {element.text}
                    </span>
                  )}

                  {/* Image */}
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

                  {element.type === "image" && !element.imageUrl && (
                    <p>{element.text}</p>
                  )}

                  {/* Container */}
                  {element.type === "container" && (
                    <div className="border border-current/30 p-6">
                      {element.text}
                    </div>
                  )}

                </div>
              );
            })}

            {/* Footer */}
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

export default function PublicWebsitePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <p className="text-sm text-slate-500">
            Loading website...
          </p>
        </div>
      }
    >
      <PublicWebsiteContent params={params} />
    </Suspense>
  );
}
