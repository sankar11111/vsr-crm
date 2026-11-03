"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

import {
  resolve4,
  resolve6,
  resolveCname,
  resolveTxt,
  resolveMx,
} from "node:dns/promises";

type DnsRecordType = "A" | "AAAA" | "CNAME" | "TXT" | "MX";

type VerificationStatus = "verified" | "failed" | "pending";

// Normalize DNS values
function normalizeDnsValue(value: string) {
  return value.trim().replace(/\.$/, "").toLowerCase();
}

// Get full DNS hostname
function getDnsHostname(host: string, domain: string) {
  const cleanHost = host.trim();
  const cleanDomain = normalizeDnsValue(domain);

  if (cleanHost === "@") {
    return cleanDomain;
  }

  const cleanHostname = normalizeDnsValue(cleanHost);

  if (cleanHostname === cleanDomain) {
    return cleanDomain;
  }

  if (cleanHostname.endsWith(`.${cleanDomain}`)) {
    return cleanHostname;
  }

  return `${cleanHostname}.${cleanDomain}`;
}

// Normalize expected DNS value
function normalizeExpectedValue(
  recordType: string,
  value: string
) {
  if (recordType === "TXT") {
    return value.trim().replace(/^"|"$/g, "");
  }

  if (recordType === "MX") {
    const parts = value.trim().split(/\s+/);

    if (parts.length === 2) {
      return `${parts[0]} ${normalizeDnsValue(parts[1])}`;
    }

    return normalizeDnsValue(value);
  }

  return normalizeDnsValue(value);
}

// Public DNS lookup
async function lookupDnsRecord(
  recordType: string,
  hostname: string
): Promise<string[]> {
  switch (recordType) {
    case "A":
      return (await resolve4(hostname)).map(normalizeDnsValue);

    case "AAAA":
      return (await resolve6(hostname)).map(normalizeDnsValue);

    case "CNAME":
      return (await resolveCname(hostname)).map(normalizeDnsValue);

    case "TXT":
      return (await resolveTxt(hostname)).map((chunks) =>
        chunks.join("").trim().replace(/^"|"$/g, "")
      );

    case "MX":
      return (await resolveMx(hostname)).map(
        (record) =>
          `${record.priority} ${normalizeDnsValue(record.exchange)}`
      );

    default:
      throw new Error("Unsupported DNS record type.");
  }
}

// Handle DNS lookup errors
function getLookupStatus(error: unknown): VerificationStatus {
  const errorCode =
    typeof error === "object" &&
    error !== null &&
    "code" in error
      ? String(error.code)
      : "";

  if (
    errorCode === "ENODATA" ||
    errorCode === "ENOTFOUND"
  ) {
    return "failed";
  }

  return "pending";
}

// GET DNS RECORDS
export async function getWebsiteDnsRecords(domainId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      message: "Please login again.",
      records: [],
    };
  }

  const { data, error } = await supabase
    .from("website_dns_records")
    .select(
      "id, domain_id, record_type, host, value, ttl, purpose, is_required, verification_status"
    )
    .eq("domain_id", domainId)
    .order("created_at", { ascending: true });

  if (error) {
    return {
      success: false,
      message: error.message,
      records: [],
    };
  }

  return {
    success: true,
    message: "DNS records loaded.",
    records: data ?? [],
  };
}

// ADD DNS RECORD
export async function addWebsiteDnsRecord(
  domainId: string,
  websiteId: string,
  record: {
    record_type: DnsRecordType;
    host: string;
    value: string;
    ttl?: string;
    purpose?: string;
    is_required?: boolean;
  }
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      message: "Please login again.",
    };
  }

  const host = record.host.trim();
  const value = record.value.trim();

  if (!host || !value) {
    return {
      success: false,
      message: "Host and value are required.",
    };
  }

  // Confirm domain belongs to this website.
  const { data: domain, error: domainError } = await supabase
    .from("website_domains")
    .select("id")
    .eq("id", domainId)
    .eq("website_id", websiteId)
    .single();

  if (domainError || !domain) {
    return {
      success: false,
      message: "Domain not found for this website.",
    };
  }

  // Insert DNS record.
  const { error } = await supabase
    .from("website_dns_records")
    .insert({
      domain_id: domainId,
      record_type: record.record_type,
      host,
      value,
      ttl: record.ttl?.trim() || "Auto",
      purpose: record.purpose?.trim() || null,
      is_required: record.is_required ?? false,
      verification_status: "pending",
    });

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  // Reset domain status after DNS configuration changes.
  const { error: domainUpdateError } = await supabase
    .from("website_domains")
    .update({
      verification_status: "pending",
    })
    .eq("id", domainId)
    .eq("website_id", websiteId);

  if (domainUpdateError) {
    return {
      success: false,
      message: "DNS record added, but domain status could not be reset.",
    };
  }

  revalidatePath(`/website-studio/${websiteId}`);

  return {
    success: true,
    message: "DNS record added successfully.",
  };
}

// REMOVE DNS RECORD
export async function removeWebsiteDnsRecord(
  websiteId: string,
  domainId: string,
  recordId: string
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      message: "Please login again.",
    };
  }

  const { error } = await supabase
    .from("website_dns_records")
    .delete()
    .eq("id", recordId)
    .eq("domain_id", domainId);

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  // Reset domain status after removing a DNS record.
  const { error: domainUpdateError } = await supabase
    .from("website_domains")
    .update({
      verification_status: "pending",
    })
    .eq("id", domainId);

  if (domainUpdateError) {
    return {
      success: false,
      message: "DNS record removed, but domain status could not be reset.",
    };
  }

  revalidatePath(`/website-studio/${websiteId}`);

  return {
    success: true,
    message: "DNS record removed successfully.",
  };
}

// VERIFY DNS RECORDS
export async function verifyWebsiteDnsRecords(
  websiteId: string,
  domainId: string
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      message: "Please login again.",
    };
  }

  // Confirm domain belongs to website.
  const { data: domain, error: domainError } = await supabase
    .from("website_domains")
    .select("id, domain")
    .eq("id", domainId)
    .eq("website_id", websiteId)
    .single();

  if (domainError || !domain) {
    return {
      success: false,
      message: "Domain not found.",
    };
  }

  // Load DNS records.
  const { data: records, error: recordsError } = await supabase
    .from("website_dns_records")
    .select("id, record_type, host, value, is_required")
    .eq("domain_id", domainId);

  if (recordsError) {
    return {
      success: false,
      message: recordsError.message,
    };
  }

  if (!records || records.length === 0) {
    return {
      success: false,
      message: "Add DNS records before verification.",
    };
  }

  const results: {
    id: string;
    status: VerificationStatus;
  }[] = [];

  // Verify each DNS record.
  for (const record of records) {
    let status: VerificationStatus = "pending";

    try {
      const hostname = getDnsHostname(
        record.host,
        domain.domain
      );

      const actualValues = await lookupDnsRecord(
        record.record_type,
        hostname
      );

      const expectedValue = normalizeExpectedValue(
        record.record_type,
        record.value
      );

      const matched = actualValues.some(
        (actual) =>
          normalizeExpectedValue(
            record.record_type,
            actual
          ) === expectedValue
      );

      status = matched ? "verified" : "failed";
    } catch (error) {
      status = getLookupStatus(error);
    }

    // Save individual record status.
    const { error: updateError } = await supabase
      .from("website_dns_records")
      .update({
        verification_status: status,
      })
      .eq("id", record.id)
      .eq("domain_id", domainId);

    if (updateError) {
      return {
        success: false,
        message: "Unable to update DNS verification status.",
      };
    }

    results.push({
      id: record.id,
      status,
    });
  }

  // Evaluate required DNS records only.
  const requiredRecords = records.filter(
    (record) => record.is_required
  );

  let domainStatus: VerificationStatus = "pending";

  if (requiredRecords.length > 0) {
    const requiredResults = requiredRecords.map((record) =>
      results.find((result) => result.id === record.id)
    );

    if (
      requiredResults.every(
        (result) => result?.status === "verified"
      )
    ) {
      domainStatus = "verified";
    } else if (
      requiredResults.some(
        (result) => result?.status === "failed"
      )
    ) {
      domainStatus = "failed";
    }
  }

  // Save overall domain verification status.
  const { error: domainUpdateError } = await supabase
    .from("website_domains")
    .update({
      verification_status: domainStatus,
    })
    .eq("id", domainId)
    .eq("website_id", websiteId);

  if (domainUpdateError) {
    return {
      success: false,
      message: "DNS checked, but domain status could not be updated.",
    };
  }

  revalidatePath(`/website-studio/${websiteId}`);

  return {
    success: true,
    message:
      domainStatus === "verified"
        ? "All required DNS records have been verified."
        : domainStatus === "failed"
          ? "Some DNS records do not match the saved values."
          : "DNS lookup is still pending. Please try again later.",
    domainStatus,
    results,
  };
}