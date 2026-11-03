
"use server";

import { randomBytes } from "node:crypto";
import { resolveTxt } from "node:dns/promises";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type DomainActionResult = {
  success: boolean;
  message: string;
};

function normalizeDomain(value: string): string | null {
  const domain = value.trim().toLowerCase();

  if (
    !domain ||
    domain.includes("://") ||
    domain.includes("/") ||
    domain.includes(" ") ||
    domain.includes("@")
  ) {
    return null;
  }

  try {
    const url = new URL(`https://${domain}`);

    if (
      !url.hostname.includes(".") ||
      url.hostname.length > 253 ||
      url.hostname.startsWith(".") ||
      url.hostname.endsWith(".")
    ) {
      return null;
    }

    return url.hostname;
  } catch {
    return null;
  }
}

async function getAuthenticatedClient() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      supabase,
      user: null,
    };
  }

  return {
    supabase,
    user,
  };
}

// Add a custom domain with a unique ownership verification token
export async function addWebsiteDomain(
  websiteId: string,
  domainInput: string
): Promise<DomainActionResult> {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return {
      success: false,
      message: "Please login again.",
    };
  }

  const domain = normalizeDomain(domainInput);

  if (!domain) {
    return {
      success: false,
      message: "Enter a valid domain, such as www.example.com.",
    };
  }

  const { data: existingDomains, error: fetchError } = await supabase
    .from("website_domains")
    .select("id, is_primary")
    .eq("website_id", websiteId);

  if (fetchError) {
    return {
      success: false,
      message: fetchError.message,
    };
  }

  const isFirstDomain =
    !existingDomains || existingDomains.length === 0;

  const verificationToken =
    `vsr-verification=${randomBytes(24).toString("hex")}`;

  const { error } = await supabase
    .from("website_domains")
    .insert({
      website_id: websiteId,
      domain,
      is_primary: isFirstDomain,
      verification_status: "pending",
      verification_token: verificationToken,
      ownership_verified_at: null,
    });

  if (error) {
    if (error.code === "23505") {
      return {
        success: false,
        message: "This domain is already connected to a website.",
      };
    }

    return {
      success: false,
      message: error.message,
    };
  }

  revalidatePath(`/website-studio/${websiteId}`);

  return {
    success: true,
    message:
      "Domain added successfully! Ownership verification token generated.",
  };
}

// Verify ownership through the domain's DNS TXT record
export async function verifyDomainOwnership(
  websiteId: string,
  domainId: string
): Promise<DomainActionResult> {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return {
      success: false,
      message: "Please login again.",
    };
  }

  // Find the domain only within the selected website.
  const { data: domainRecord, error: findError } = await supabase
    .from("website_domains")
    .select("id, domain, verification_token")
    .eq("id", domainId)
    .eq("website_id", websiteId)
    .maybeSingle();

  if (findError || !domainRecord) {
    return {
      success: false,
      message: "Domain not found.",
    };
  }

  if (!domainRecord.verification_token) {
    return {
      success: false,
      message: "Verification token not found. Please reconnect the domain.",
    };
  }

  // The TXT record must exist at:
  // _vsr-verification.yourdomain.com
  const verificationHost =
    `_vsr-verification.${domainRecord.domain}`;

  let txtRecords: string[][];

  try {
    txtRecords = await resolveTxt(verificationHost);
  } catch (error) {
    const dnsError = error as NodeJS.ErrnoException;

    if (
      dnsError.code === "ENODATA" ||
      dnsError.code === "ENOTFOUND"
    ) {
      return {
        success: false,
        message:
          "Verification TXT record not found yet. Please add the TXT record and try again after DNS propagation.",
      };
    }

    return {
      success: false,
      message:
        "DNS lookup is temporarily unavailable. Please try again later.",
    };
  }

  // DNS providers may split long TXT values into multiple chunks.
  const foundTokens = txtRecords.map((chunks) => chunks.join(""));

  const tokenMatches = foundTokens.includes(
    domainRecord.verification_token
  );

  if (!tokenMatches) {
    // The DNS lookup succeeded, but the expected token was not found.
    // Clear any previous verification timestamp.
    await supabase
      .from("website_domains")
      .update({
        ownership_verified_at: null,
      })
      .eq("id", domainId)
      .eq("website_id", websiteId);

    revalidatePath(`/website-studio/${websiteId}`);

    return {
      success: false,
      message:
        "TXT record was found, but the verification token does not match. Please check the TXT value.",
    };
  }

  const verifiedAt = new Date().toISOString();

  const { error: updateError } = await supabase
    .from("website_domains")
    .update({
      ownership_verified_at: verifiedAt,
    })
    .eq("id", domainId)
    .eq("website_id", websiteId);

  if (updateError) {
    return {
      success: false,
      message: updateError.message,
    };
  }

  revalidatePath(`/website-studio/${websiteId}`);

  return {
    success: true,
    message: "Domain ownership verified successfully!",
  };
}

// Set a domain as the primary domain
export async function setPrimaryDomain(
  websiteId: string,
  domainId: string
): Promise<DomainActionResult> {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return {
      success: false,
      message: "Please login again.",
    };
  }

  const { data: domain, error: findError } = await supabase
    .from("website_domains")
    .select("id")
    .eq("id", domainId)
    .eq("website_id", websiteId)
    .maybeSingle();

  if (findError || !domain) {
    return {
      success: false,
      message: "Domain not found.",
    };
  }

  const { error: resetError } = await supabase
    .from("website_domains")
    .update({ is_primary: false })
    .eq("website_id", websiteId);

  if (resetError) {
    return {
      success: false,
      message: resetError.message,
    };
  }

  const { error: updateError } = await supabase
    .from("website_domains")
    .update({ is_primary: true })
    .eq("id", domainId)
    .eq("website_id", websiteId);

  if (updateError) {
    return {
      success: false,
      message: updateError.message,
    };
  }

  revalidatePath(`/website-studio/${websiteId}`);

  return {
    success: true,
    message: "Primary domain updated successfully!",
  };
}

// Remove a custom domain
export async function removeWebsiteDomain(
  websiteId: string,
  domainId: string
): Promise<DomainActionResult> {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    return {
      success: false,
      message: "Please login again.",
    };
  }

  const { error } = await supabase
    .from("website_domains")
    .delete()
    .eq("id", domainId)
    .eq("website_id", websiteId);

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  revalidatePath(`/website-studio/${websiteId}`);

  return {
    success: true,
    message: "Domain removed successfully!",
  };
}
