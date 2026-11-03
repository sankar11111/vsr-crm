
"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Globe,
  Plus,
  Trash2,
  Star,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  Copy,
  ChevronDown,
  ChevronUp,
  Server,
  ShieldCheck,
} from "lucide-react";

import {
  addWebsiteDomain,
  setPrimaryDomain,
  removeWebsiteDomain,
  verifyDomainOwnership,
} from "./domain-actions";

import {
  getWebsiteDnsRecords,
  addWebsiteDnsRecord,
  removeWebsiteDnsRecord,
  verifyWebsiteDnsRecords,
} from "./dns-actions";

type VerificationStatus = "pending" | "verified" | "failed";

type WebsiteDomain = {
  id: string;
  domain: string;
  is_primary: boolean;
  verification_status: VerificationStatus;
  verification_token: string | null;
  ownership_verified_at: string | null;
};

type DnsRecord = {
  id: string;
  domain_id: string;
  record_type: "A" | "AAAA" | "CNAME" | "TXT" | "MX";
  host: string;
  value: string;
  ttl: string;
  purpose: string | null;
  is_required: boolean;
  verification_status: VerificationStatus;
};

type WebsiteDnsForm = {
  record_type: DnsRecord["record_type"];
  host: string;
  value: string;
  ttl: string;
  purpose: string;
  is_required: boolean;
};

type WebsiteDnsResult = {
  id: string;
  status: VerificationStatus;
};

type DomainManagementProps = {
  websiteId: string;
  initialDomains: WebsiteDomain[];
};

const emptyDnsForm: WebsiteDnsForm = {
  record_type: "A",
  host: "@",
  value: "",
  ttl: "Auto",
  purpose: "",
  is_required: true,
};

export default function DomainManagement({
  websiteId,
  initialDomains,
}: DomainManagementProps) {
  const router = useRouter();

  const [domains, setDomains] = useState(initialDomains);
  const [domainInput, setDomainInput] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | ""
  >("");

  const [isPending, startTransition] = useTransition();

  const [expandedDomain, setExpandedDomain] = useState<string | null>(
    null
  );

  const [dnsRecords, setDnsRecords] = useState<
    Record<string, DnsRecord[]>
  >({});

  const [loadingDns, setLoadingDns] = useState<string | null>(null);

  const [dnsFormDomain, setDnsFormDomain] = useState<string | null>(
    null
  );

  const [dnsForm, setDnsForm] =
    useState<WebsiteDnsForm>(emptyDnsForm);

  const [dnsSaving, setDnsSaving] = useState(false);

  const [verifyingDomain, setVerifyingDomain] = useState<string | null>(
    null
  );

  const [verifyingOwnership, setVerifyingOwnership] = useState<
    string | null
  >(null);

  const [verificationResults, setVerificationResults] = useState<
    Record<string, WebsiteDnsResult[]>
  >({});

  useEffect(() => {
    setDomains(initialDomains);
  }, [initialDomains]);

  function showMessage(success: boolean, text: string) {
    setMessage(text);
    setMessageType(success ? "success" : "error");
  }

  function resetVerification(domainId: string) {
    setVerificationResults((current) => ({
      ...current,
      [domainId]: [],
    }));
  }

  async function refreshDnsRecords(domainId: string) {
    const refreshed = await getWebsiteDnsRecords(domainId);

    if (refreshed.success) {
      setDnsRecords((current) => ({
        ...current,
        [domainId]: refreshed.records as DnsRecord[],
      }));
    }

    return refreshed;
  }

  function handleAddDomain(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!domainInput.trim()) {
      showMessage(false, "Please enter a domain name.");
      return;
    }

    startTransition(async () => {
      const result = await addWebsiteDomain(
        websiteId,
        domainInput
      );

      showMessage(result.success, result.message);

      if (result.success) {
        setDomainInput("");
        router.refresh();
      }
    });
  }

  function handleSetPrimary(domainId: string) {
    startTransition(async () => {
      const result = await setPrimaryDomain(
        websiteId,
        domainId
      );

      showMessage(result.success, result.message);

      if (result.success) {
        setDomains((current) =>
          current.map((domain) => ({
            ...domain,
            is_primary: domain.id === domainId,
          }))
        );

        router.refresh();
      }
    });
  }

  function handleRemoveDomain(
    domainId: string,
    domainName: string
  ) {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${domainName}?`
    );

    if (!confirmed) return;

    startTransition(async () => {
      const result = await removeWebsiteDomain(
        websiteId,
        domainId
      );

      showMessage(result.success, result.message);

      if (result.success) {
        setDomains((current) =>
          current.filter((domain) => domain.id !== domainId)
        );

        setDnsRecords((current) => {
          const updated = { ...current };
          delete updated[domainId];
          return updated;
        });

        setVerificationResults((current) => {
          const updated = { ...current };
          delete updated[domainId];
          return updated;
        });

        if (expandedDomain === domainId) {
          setExpandedDomain(null);
        }

        router.refresh();
      }
    });
  }

  async function copyText(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      showMessage(true, "Copied successfully!");
    } catch {
      showMessage(false, "Unable to copy.");
    }
  }

  function getStatus(status: VerificationStatus) {
    if (status === "verified") {
      return {
        label: "Verified",
        className: "bg-emerald-50 text-emerald-700",
        icon: CheckCircle2,
      };
    }

    if (status === "failed") {
      return {
        label: "Failed",
        className: "bg-red-50 text-red-700",
        icon: AlertCircle,
      };
    }

    return {
      label: "Pending",
      className: "bg-amber-50 text-amber-700",
      icon: Clock,
    };
  }

  function getDnsStatus(status: VerificationStatus) {
    if (status === "verified") {
      return {
        label: "Verified",
        className: "bg-emerald-50 text-emerald-700",
        icon: CheckCircle2,
      };
    }

    if (status === "failed") {
      return {
        label: "Mismatch / Not Found",
        className: "bg-red-50 text-red-700",
        icon: AlertCircle,
      };
    }

    return {
      label: "Pending",
      className: "bg-amber-50 text-amber-700",
      icon: Clock,
    };
  }

  async function toggleDnsConfiguration(domainId: string) {
    if (expandedDomain === domainId) {
      setExpandedDomain(null);
      setDnsFormDomain(null);
      return;
    }

    setExpandedDomain(domainId);

    if (dnsRecords[domainId]) return;

    setLoadingDns(domainId);

    try {
      const result = await getWebsiteDnsRecords(domainId);

      if (result.success) {
        setDnsRecords((current) => ({
          ...current,
          [domainId]: result.records as DnsRecord[],
        }));
      } else {
        showMessage(false, result.message);
      }
    } catch {
      showMessage(false, "Unable to load DNS records.");
    } finally {
      setLoadingDns(null);
    }
  }

  function handleAddDnsRecord(
    event: React.FormEvent<HTMLFormElement>,
    domainId: string
  ) {
    event.preventDefault();

    if (!dnsForm.host.trim() || !dnsForm.value.trim()) {
      showMessage(false, "Please enter both Host and Value.");
      return;
    }

    setDnsSaving(true);

    (async () => {
      try {
        const result = await addWebsiteDnsRecord(
          domainId,
          websiteId,
          dnsForm
        );

        showMessage(result.success, result.message);

        if (result.success) {
          await refreshDnsRecords(domainId);

          setDnsForm(emptyDnsForm);
          setDnsFormDomain(null);

          resetVerification(domainId);
          router.refresh();
        }
      } catch {
        showMessage(false, "Unable to add DNS record.");
      } finally {
        setDnsSaving(false);
      }
    })();
  }

  function handleRemoveDnsRecord(
    domainId: string,
    recordId: string
  ) {
    const confirmed = window.confirm(
      "Are you sure you want to remove this DNS record?"
    );

    if (!confirmed) return;

    startTransition(async () => {
      const result = await removeWebsiteDnsRecord(
        websiteId,
        domainId,
        recordId
      );

      showMessage(result.success, result.message);

      if (result.success) {
        setDnsRecords((current) => ({
          ...current,
          [domainId]: (current[domainId] ?? []).filter(
            (record) => record.id !== recordId
          ),
        }));

        resetVerification(domainId);
        router.refresh();
      }
    });
  }

  async function handleVerifyDns(domainId: string) {
    setVerifyingDomain(domainId);
    setMessage("");
    setMessageType("");

    try {
      const result = await verifyWebsiteDnsRecords(
        websiteId,
        domainId
      );

      showMessage(result.success, result.message);

      if (result.success) {
        if (result.results) {
          setVerificationResults((current) => ({
            ...current,
            [domainId]: result.results as WebsiteDnsResult[],
          }));
        }

        await refreshDnsRecords(domainId);

        if (result.domainStatus) {
          setDomains((current) =>
            current.map((domain) =>
              domain.id === domainId
                ? {
                    ...domain,
                    verification_status: result.domainStatus!,
                  }
                : domain
            )
          );
        }

        router.refresh();
      }
    } catch {
      showMessage(false, "Unable to verify DNS records.");
    } finally {
      setVerifyingDomain(null);
    }
  }

  // Verify actual domain ownership using the DNS TXT token.
  async function handleVerifyOwnership(domainId: string) {
    setVerifyingOwnership(domainId);
    setMessage("");
    setMessageType("");

    try {
      const result = await verifyDomainOwnership(
        websiteId,
        domainId
      );

      showMessage(result.success, result.message);

      if (result.success) {
        setDomains((current) =>
          current.map((domain) =>
            domain.id === domainId
              ? {
                  ...domain,
                  ownership_verified_at: new Date().toISOString(),
                }
              : domain
          )
        );

        router.refresh();
      }
    } catch {
      showMessage(
        false,
        "Unable to verify domain ownership. Please try again."
      );
    } finally {
      setVerifyingOwnership(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Add Domain */}
      <div className="rounded-xl border border-slate-200 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
            <Globe size={21} className="text-blue-600" />
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">
              Connect Custom Domain
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Connect your own domain to this website.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleAddDomain}
          className="mt-5 flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={domainInput}
            onChange={(event) => setDomainInput(event.target.value)}
            placeholder="www.example.com"
            disabled={isPending}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
          />

          <button
            type="submit"
            disabled={isPending || !domainInput.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Plus size={17} />
            )}
            Add Domain
          </button>
        </form>

        <p className="mt-3 text-xs text-slate-500">
          Example: www.yourbusiness.com
        </p>
      </div>

      {/* Feedback */}
      {message && (
        <div
          className={`flex items-center gap-2 rounded-lg p-3 text-sm ${
            messageType === "success"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {messageType === "success" ? (
            <CheckCircle2 size={17} />
          ) : (
            <AlertCircle size={17} />
          )}

          {message}
        </div>
      )}

      {/* Connected Domains */}
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h3 className="font-semibold text-slate-900">
              Connected Domains
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Manage the domains connected to your website.
            </p>
          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            {domains.length} Domains
          </span>
        </div>

        {domains.length === 0 ? (
          <div className="p-10 text-center">
            <Globe size={38} className="mx-auto text-slate-300" />

            <h4 className="mt-3 font-medium text-slate-700">
              No domains connected yet
            </h4>

            <p className="mt-1 text-sm text-slate-500">
              Add your custom domain to get started.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {domains.map((domain) => {
              const status = getStatus(domain.verification_status);
              const StatusIcon = status.icon;

              const isExpanded = expandedDomain === domain.id;
              const records = dnsRecords[domain.id] ?? [];

              const ownershipVerified = Boolean(
                domain.ownership_verified_at
              );

              const ownershipHost = "_vsr-verification";

              return (
                <div key={domain.id}>
                  {/* Domain Row */}
                  <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Globe
                          size={18}
                          className="shrink-0 text-slate-400"
                        />

                        <span className="break-all font-medium text-slate-800">
                          {domain.domain}
                        </span>

                        {domain.is_primary && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                            <Star size={12} />
                            Primary
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}
                        >
                          <StatusIcon size={13} />
                          {status.label}
                        </span>

                        <button
                          type="button"
                          onClick={() => copyText(domain.domain)}
                          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600"
                        >
                          <Copy size={12} />
                          Copy
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {!domain.is_primary && (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleSetPrimary(domain.id)}
                          className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                          Set Primary
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          handleRemoveDomain(domain.id, domain.domain)
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleDnsConfiguration(domain.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                      >
                        <Server size={14} />
                        DNS Configuration

                        {isExpanded ? (
                          <ChevronUp size={14} />
                        ) : (
                          <ChevronDown size={14} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* DNS Configuration */}
                  {isExpanded && (
                    <div className="border-t border-slate-100 bg-slate-50/70 p-5">

                      {/* Domain Ownership Verification */}
                      <div className="mb-5 rounded-xl border border-blue-200 bg-white p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <ShieldCheck
                              size={20}
                              className="text-blue-600"
                            />

                            <h4 className="font-semibold text-slate-900">
                              Domain Ownership Verification
                            </h4>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              ownershipVerified
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {ownershipVerified
                              ? "Ownership Verified"
                              : "Pending Verification"}
                          </span>
                        </div>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                          Add the following TXT record in your domain
                          provider's DNS settings to prove that you own
                          this domain.
                        </p>

                        {domain.verification_token ? (
                          <div className="mt-4 space-y-3">
                            <div>
                              <label className="mb-1 block text-xs font-semibold text-slate-600">
                                Record Type
                              </label>

                              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800">
                                TXT
                              </div>
                            </div>

                            <div>
                              <label className="mb-1 block text-xs font-semibold text-slate-600">
                                Host / Name
                              </label>

                              <div className="flex items-center gap-2">
                                <div className="min-w-0 flex-1 break-all rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800">
                                  {ownershipHost}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => copyText(ownershipHost)}
                                  title="Copy verification host"
                                  className="rounded-lg border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-100"
                                >
                                  <Copy size={16} />
                                </button>
                              </div>
                            </div>

                            <div>
                              <label className="mb-1 block text-xs font-semibold text-slate-600">
                                TXT Value
                              </label>

                              <div className="flex items-center gap-2">
                                <div className="min-w-0 flex-1 break-all rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-xs text-slate-800">
                                  {domain.verification_token}
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    copyText(domain.verification_token!)
                                  }
                                  title="Copy verification token"
                                  className="rounded-lg border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-100"
                                >
                                  <Copy size={16} />
                                </button>
                              </div>
                            </div>

                            <div className="rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-800">
                              <strong>Instructions:</strong>

                              <ol className="mt-1 list-inside list-decimal space-y-1">
                                <li>
                                  Open your domain provider's DNS
                                  management page.
                                </li>
                                <li>Add a new TXT record.</li>
                                <li>
                                  Enter the Host and TXT Value shown
                                  above.
                                </li>
                                <li>
                                  Save the record and allow time for DNS
                                  propagation.
                                </li>
                              </ol>
                            </div>

                            {/* Ownership Verification Button */}
                            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                              {ownershipVerified ? (
                                <p className="text-xs font-medium text-emerald-700">
                                  <CheckCircle2
                                    size={14}
                                    className="mr-1 inline"
                                  />
                                  Ownership verified on{" "}
                                  {new Date(
                                    domain.ownership_verified_at!
                                  ).toLocaleString()}
                                </p>
                              ) : (
                                <p className="text-xs text-slate-500">
                                  After adding the TXT record, click
                                  Verify Ownership.
                                </p>
                              )}

                              <button
                                type="button"
                                onClick={() =>
                                  handleVerifyOwnership(domain.id)
                                }
                                disabled={
                                  verifyingOwnership === domain.id ||
                                  !domain.verification_token
                                }
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {verifyingOwnership === domain.id ? (
                                  <Loader2
                                    size={16}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <ShieldCheck size={16} />
                                )}

                                {verifyingOwnership === domain.id
                                  ? "Verifying Ownership..."
                                  : ownershipVerified
                                    ? "Verify Again"
                                    : "Verify Ownership"}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="mt-3 text-sm text-red-600">
                            Verification token is unavailable. Please
                            contact support.
                          </p>
                        )}
                      </div>

                      {/* DNS Records Header */}
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <h4 className="font-semibold text-slate-900">
                            DNS Records
                          </h4>

                          <p className="mt-1 text-sm text-slate-500">
                            DNS records for {domain.domain}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleVerifyDns(domain.id)}
                            disabled={
                              verifyingDomain === domain.id ||
                              records.length === 0
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {verifyingDomain === domain.id ? (
                              <Loader2
                                size={16}
                                className="animate-spin"
                              />
                            ) : (
                              <ShieldCheck size={16} />
                            )}

                            {verifyingDomain === domain.id
                              ? "Checking DNS..."
                              : "Verify DNS"}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDnsFormDomain(
                                dnsFormDomain === domain.id
                                  ? null
                                  : domain.id
                              );

                              setDnsForm(emptyDnsForm);
                            }}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                          >
                            <Plus size={16} />
                            Add DNS Record
                          </button>
                        </div>
                      </div>

                      {/* Verification Results */}
                      {verificationResults[domain.id] && (
                        <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
                          <h5 className="mb-3 text-sm font-semibold text-slate-800">
                            Latest Verification Results
                          </h5>

                          <div className="space-y-2">
                            {verificationResults[domain.id].map(
                              (result) => {
                                const record = records.find(
                                  (item) => item.id === result.id
                                );

                                const resultStatus = getDnsStatus(
                                  result.status
                                );

                                const ResultIcon = resultStatus.icon;

                                return (
                                  <div
                                    key={result.id}
                                    className="flex flex-wrap items-center justify-between gap-2 text-sm"
                                  >
                                    <span className="text-slate-600">
                                      {record
                                        ? `${record.record_type} — ${record.host}`
                                        : "DNS Record"}
                                    </span>

                                    <span
                                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${resultStatus.className}`}
                                    >
                                      <ResultIcon size={12} />
                                      {resultStatus.label}
                                    </span>
                                  </div>
                                );
                              }
                            )}
                          </div>
                        </div>
                      )}

                      {/* Add DNS Record Form */}
                      {dnsFormDomain === domain.id && (
                        <form
                          onSubmit={(event) =>
                            handleAddDnsRecord(event, domain.id)
                          }
                          className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-white p-4"
                        >
                          <h5 className="font-semibold text-slate-800">
                            New DNS Record
                          </h5>

                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                                Record Type
                              </label>

                              <select
                                value={dnsForm.record_type}
                                onChange={(event) =>
                                  setDnsForm((current) => ({
                                    ...current,
                                    record_type: event.target.value as DnsRecord["record_type"],
                                  }))
                                }
                                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                              >
                                <option value="A">A</option>
                                <option value="AAAA">AAAA</option>
                                <option value="CNAME">CNAME</option>
                                <option value="TXT">TXT</option>
                                <option value="MX">MX</option>
                              </select>
                            </div>

                            <div>
                              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                                Host / Name
                              </label>

                              <input
                                value={dnsForm.host}
                                onChange={(event) =>
                                  setDnsForm((current) => ({
                                    ...current,
                                    host: event.target.value,
                                  }))
                                }
                                placeholder="@ or www"
                                required
                                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                              />
                            </div>

                            <div className="sm:col-span-2">
                              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                                Value / Destination
                              </label>

                              <input
                                value={dnsForm.value}
                                onChange={(event) =>
                                  setDnsForm((current) => ({
                                    ...current,
                                    value: event.target.value,
                                  }))
                                }
                                placeholder="Enter the actual DNS value from your hosting provider"
                                required
                                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                              />
                            </div>

                            <div>
                              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                                TTL
                              </label>

                              <select
                                value={dnsForm.ttl}
                                onChange={(event) =>
                                  setDnsForm((current) => ({
                                    ...current,
                                    ttl: event.target.value,
                                  }))
                                }
                                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                              >
                                <option value="Auto">Auto</option>
                                <option value="300">300 seconds</option>
                                <option value="600">600 seconds</option>
                                <option value="3600">3600 seconds</option>
                                <option value="14400">14400 seconds</option>
                              </select>
                            </div>

                            <div>
                              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                                Purpose (Optional)
                              </label>

                              <input
                                value={dnsForm.purpose}
                                onChange={(event) =>
                                  setDnsForm((current) => ({
                                    ...current,
                                    purpose: event.target.value,
                                  }))
                                }
                                placeholder="Website connection"
                                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                              />
                            </div>
                          </div>

                          {/* Required Record Checkbox */}
                          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                            <input
                              type="checkbox"
                              checked={dnsForm.is_required}
                              onChange={(event) =>
                                setDnsForm((current) => ({
                                  ...current,
                                  is_required: event.target.checked,
                                }))
                              }
                              className="mt-0.5 h-4 w-4 accent-blue-600"
                            />

                            <span>
                              <span className="block text-sm font-medium text-slate-800">
                                Required DNS Record
                              </span>

                              <span className="mt-1 block text-xs text-slate-500">
                                This record must pass verification for the
                                domain to receive a verified DNS status.
                              </span>
                            </span>
                          </label>

                          <div className="flex flex-wrap justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setDnsFormDomain(null);
                                setDnsForm(emptyDnsForm);
                              }}
                              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                            >
                              Cancel
                            </button>

                            <button
                              type="submit"
                              disabled={dnsSaving}
                              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                              {dnsSaving ? (
                                <Loader2
                                  size={15}
                                  className="animate-spin"
                                />
                              ) : (
                                <Plus size={15} />
                              )}

                              Save Record
                            </button>
                          </div>
                        </form>
                      )}

                      {/* Loading */}
                      {loadingDns === domain.id && (
                        <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
                          <Loader2
                            size={18}
                            className="animate-spin"
                          />
                          Loading DNS records...
                        </div>
                      )}

                      {/* DNS Records Table */}
                      {loadingDns !== domain.id && (
                        <div className="mt-5">
                          {records.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                              <Server
                                size={30}
                                className="mx-auto text-slate-300"
                              />

                              <p className="mt-3 font-medium text-slate-700">
                                No DNS records added
                              </p>

                              <p className="mt-1 text-sm text-slate-500">
                                Add DNS records supplied by your hosting provider.
                              </p>
                            </div>
                          ) : (
                            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                              <table className="w-full min-w-[760px] text-left text-sm">
                                <thead className="bg-slate-100 text-xs uppercase text-slate-500">
                                  <tr>
                                    <th className="px-4 py-3">Type</th>
                                    <th className="px-4 py-3">Host</th>
                                    <th className="px-4 py-3">Value</th>
                                    <th className="px-4 py-3">TTL</th>
                                    <th className="px-4 py-3">Required</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Action</th>
                                  </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                  {records.map((record) => {
                                    const recordStatus = getDnsStatus(
                                      record.verification_status
                                    );

                                    const RecordStatusIcon =
                                      recordStatus.icon;

                                    return (
                                      <tr key={record.id}>
                                        <td className="px-4 py-3">
                                          <span className="rounded bg-blue-50 px-2 py-1 font-semibold text-blue-700">
                                            {record.record_type}
                                          </span>
                                        </td>

                                        <td className="px-4 py-3">
                                          <div className="flex items-center gap-2">
                                            <span className="font-medium text-slate-700">
                                              {record.host}
                                            </span>

                                            <button
                                              type="button"
                                              onClick={() =>
                                                copyText(record.host)
                                              }
                                              title="Copy host"
                                              className="text-slate-400 hover:text-blue-600"
                                            >
                                              <Copy size={13} />
                                            </button>
                                          </div>
                                        </td>

                                        <td className="max-w-[250px] px-4 py-3">
                                          <div className="flex items-center gap-2">
                                            <span className="break-all text-slate-600">
                                              {record.value}
                                            </span>

                                            <button
                                              type="button"
                                              onClick={() =>
                                                copyText(record.value)
                                              }
                                              title="Copy value"
                                              className="shrink-0 text-slate-400 hover:text-blue-600"
                                            >
                                              <Copy size={13} />
                                            </button>
                                          </div>
                                        </td>

                                        <td className="px-4 py-3 text-slate-600">
                                          {record.ttl}
                                        </td>

                                        <td className="px-4 py-3">
                                          {record.is_required ? (
                                            <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                                              Required
                                            </span>
                                          ) : (
                                            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-500">
                                              Optional
                                            </span>
                                          )}
                                        </td>

                                        <td className="px-4 py-3">
                                          <span
                                            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${recordStatus.className}`}
                                          >
                                            <RecordStatusIcon size={12} />
                                            {recordStatus.label}
                                          </span>
                                        </td>

                                        <td className="px-4 py-3">
                                          <button
                                            type="button"
                                            disabled={isPending}
                                            onClick={() =>
                                              handleRemoveDnsRecord(
                                                domain.id,
                                                record.id
                                              )
                                            }
                                            title="Remove DNS record"
                                            className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                                          >
                                            <Trash2 size={15} />
                                          </button>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Information */}
                      <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
                        <div className="flex gap-2">
                          <AlertCircle
                            size={18}
                            className="mt-0.5 shrink-0 text-amber-600"
                          />

                          <div>
                            <h5 className="text-sm font-semibold text-amber-800">
                              About DNS verification
                            </h5>

                            <p className="mt-1 text-xs leading-5 text-amber-700">
                              VSR CRM checks whether saved DNS values
                              are visible in public DNS. Missing records
                              or mismatched values can cause verification
                              to fail. Temporary lookup errors may remain
                              pending. Ownership verification separately
                              checks the unique TXT token. Neither check
                              automatically configures hosting, SSL or
                              custom-domain routing.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
