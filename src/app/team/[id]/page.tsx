
import CRMLayout from "@/components/crm-layout";
import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";

import {
  ArrowLeft,
  Users,
  ShieldCheck,
  CalendarDays,
  Mail,
} from "lucide-react";

async function TeamDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();

  const { id } = await params;
  const supabase = await createClient();

  // Verify login
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Verify active profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, is_active")
    .eq("user_id", user.id)
    .single();

  if (!profile || !profile.is_active) {
    redirect("/login");
  }

  // Fetch team details
  const { data: team, error } = await supabase
    .from("teams")
    .select("id, name, description, created_at")
    .eq("id", id)
    .single();

  if (error || !team) {
    notFound();
  }

  // Fetch team members
  const { data: members } = await supabase
    .from("team_members")
    .select("user_id, team_role, joined_at")
    .eq("team_id", id);

  const memberUserIds = [
    ...new Set((members ?? []).map((member) => member.user_id)),
  ];

  // Fetch member profiles
  const { data: memberProfiles } =
    memberUserIds.length > 0
      ? await supabase
          .from("profiles")
          .select("user_id, full_name, email")
          .in("user_id", memberUserIds)
      : { data: [] };

  // Statistics
  const totalMembers = members?.length ?? 0;

  const totalLeaders =
    members?.filter(
      (member) => member.team_role === "team_leader"
    ).length ?? 0;

  return (
    <CRMLayout
      title="Team Details"
      subtitle="View team information and member responsibilities."
    >
      <div className="space-y-6">

        {/* Back Button */}
        <Link
          href="/team"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Team Management
        </Link>

        {/* Team Information */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">

            <div>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                Team Overview
              </span>

              <h2 className="mt-4 text-2xl font-bold text-slate-900">
                {team.name}
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                {team.description || "No description provided."}
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CalendarDays size={17} />
              Created{" "}
              {new Date(team.created_at).toLocaleDateString("en-IN")}
            </div>

          </div>

        </div>

        {/* Statistics */}
        <div className="grid gap-5 sm:grid-cols-2">

          {/* Total Members */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Total Members
              </p>

              <Users className="text-blue-600" size={22} />
            </div>

            <h3 className="mt-4 text-3xl font-bold text-slate-900">
              {totalMembers}
            </h3>

          </div>

          {/* Team Leaders */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Team Leaders
              </p>

              <ShieldCheck className="text-purple-600" size={22} />
            </div>

            <h3 className="mt-4 text-3xl font-bold text-slate-900">
              {totalLeaders}
            </h3>

          </div>

        </div>

        {/* Members List */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-6">
            <h3 className="font-bold text-slate-900">
              Team Members
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              View the members and their responsibilities in this team.
            </p>
          </div>

          {totalMembers > 0 ? (

            <div className="divide-y divide-slate-100">

              {(members ?? []).map((member) => {

                const memberProfile = (memberProfiles ?? []).find(
                  (item) => item.user_id === member.user_id
                );

                const memberName =
                  memberProfile?.full_name || "Member";

                return (
                  <div
                    key={member.user_id}
                    className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
                  >

                    {/* Member Information */}
                    <div className="flex items-center gap-3">

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                        {memberName.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {memberName}
                        </p>

                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                          <Mail size={13} />
                          {memberProfile?.email || "Email unavailable"}
                        </p>
                      </div>

                    </div>

                    {/* Member Role and Joining Date */}
                    <div className="flex flex-wrap items-center gap-3">

                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          member.team_role === "team_leader"
                            ? "bg-purple-50 text-purple-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {member.team_role === "team_leader"
                          ? "Team Leader"
                          : "Sales Executive"}
                      </span>

                      <span className="text-xs text-slate-400">
                        Joined{" "}
                        {new Date(member.joined_at).toLocaleDateString("en-IN")}
                      </span>

                    </div>

                  </div>
                );
              })}

            </div>

          ) : (

            /* Empty Members State */
            <div className="px-6 py-12 text-center">

              <Users
                size={32}
                className="mx-auto text-slate-300"
              />

              <h4 className="mt-3 text-sm font-semibold text-slate-700">
                No Members Yet
              </h4>

              <p className="mt-1 text-xs text-slate-500">
                No members have been added to this team.
              </p>

            </div>

          )}

        </div>

      </div>
    </CRMLayout>
  );
}

// Page Component with Suspense
export default function TeamDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-500">
          Loading Team Details...
        </div>
      }
    >
      <TeamDetailsContent params={params} />
    </Suspense>
  );
}
