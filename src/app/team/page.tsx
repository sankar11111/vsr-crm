
import CRMLayout from "@/components/crm-layout";
import CreateTeamForm from "./create-team-form";
import EditTeamForm from "./edit-team-form";
import DeleteTeamForm from "./delete-team-form";
import AddTeamMemberForm from "./add-team-member-form";
import RemoveTeamMemberForm from "./remove-team-member-form";
import EditTeamMemberRoleForm from "./edit-team-member-role-form";
import TeamSearch from "./team-search";
import Link from "next/link";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import {
  Users,
  UsersRound,
  ShieldCheck,
  CalendarDays,
  Eye,
} from "lucide-react";

async function TeamPageContent({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  await connection();

  const params = await searchParams;
  const searchTerm = params.search?.trim() || "";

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

  const isAdmin = ["super_admin", "business_admin"].includes(
    profile.role
  );

  // Fetch teams allowed by RLS
  const { data: teams, error: teamsError } = await supabase
    .from("teams")
    .select("id, name, description, created_at")
    .order("created_at", { ascending: false });

  // Fetch visible team memberships
  const { data: members } = await supabase
    .from("team_members")
    .select("team_id, user_id, team_role");

  // Fetch profiles of visible team members
  const memberUserIds = [
    ...new Set((members ?? []).map((member) => member.user_id)),
  ];

  const { data: memberProfiles } =
    memberUserIds.length > 0
      ? await supabase
          .from("profiles")
          .select("user_id, full_name, email")
          .in("user_id", memberUserIds)
      : { data: [] };

  // Fetch active profiles available for member assignment
  const { data: activeUsers } = isAdmin
    ? await supabase
        .from("profiles")
        .select("user_id, full_name, email")
        .eq("is_active", true)
        .order("full_name", { ascending: true })
    : { data: [] };

  // Filter teams by name or description
  const filteredTeams = (teams ?? []).filter((team) => {
    const search = searchTerm.toLowerCase();

    return (
      team.name.toLowerCase().includes(search) ||
      (team.description ?? "").toLowerCase().includes(search)
    );
  });

  // Statistics
  const totalTeams = teams?.length ?? 0;
  const totalMembers = members?.length ?? 0;

  const totalLeaders =
    members?.filter(
      (member) => member.team_role === "team_leader"
    ).length ?? 0;

  return (
    <CRMLayout
      title="Team Management"
      subtitle="Manage your teams, members and responsibilities."
    >
      <div className="space-y-8">

        {/* Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Teams & Members
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Build, organize and manage your business teams.
            </p>
          </div>

          {isAdmin && <CreateTeamForm />}
        </div>

        {/* Statistics */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

          {/* Total Teams */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Total Teams
              </p>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <UsersRound size={22} />
              </div>
            </div>

            <h3 className="mt-5 text-3xl font-bold">
              {totalTeams}
            </h3>

            <p className="mt-2 text-xs text-slate-400">
              Teams visible to your account
            </p>
          </div>

          {/* Total Members */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Total Members
              </p>

              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <Users size={22} />
              </div>
            </div>

            <h3 className="mt-5 text-3xl font-bold">
              {totalMembers}
            </h3>

            <p className="mt-2 text-xs text-slate-400">
              Visible team memberships
            </p>
          </div>

          {/* Team Leaders */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Team Leaders
              </p>

              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <ShieldCheck size={22} />
              </div>
            </div>

            <h3 className="mt-5 text-3xl font-bold">
              {totalLeaders}
            </h3>

            <p className="mt-2 text-xs text-slate-400">
              Visible team leader memberships
            </p>
          </div>

        </div>

        {/* Teams List */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* List Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center">

            <div>
              <h3 className="font-bold text-slate-900">
                All Teams
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                View teams available to your account.
              </p>
            </div>

            <TeamSearch searchTerm={searchTerm} />

          </div>

          {/* Error State */}
          {teamsError ? (

            <div className="p-8 text-center text-sm text-red-600">
              Unable to load teams. Please refresh the page.
            </div>

          ) : !teams || teams.length === 0 ? (

            /* Empty State */
            <div className="flex flex-col items-center px-6 py-16 text-center">

              <div className="rounded-2xl bg-blue-50 p-5 text-blue-600">
                <UsersRound size={36} />
              </div>

              <h3 className="mt-5 text-lg font-semibold text-slate-900">
                No Teams Yet
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                No teams are currently available to your account.
                Create your first team to get started.
              </p>

              {isAdmin && (
                <div className="mt-6">
                  <CreateTeamForm />
                </div>
              )}

            </div>

          ) : filteredTeams.length === 0 ? (

            /* No Search Results */
            <div className="px-6 py-12 text-center">

              <UsersRound
                size={30}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-3 text-sm font-semibold text-slate-700">
                No matching teams found
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Try searching with another team name or description.
              </p>

            </div>

          ) : (

            /* Team Rows */
            <div className="divide-y divide-slate-100">

              {filteredTeams.map((team) => {

                const teamMembers = (members ?? []).filter(
                  (member) => member.team_id === team.id
                );

                const availableMembers = (activeUsers ?? [])
                  .filter(
                    (member) =>
                      !members?.some(
                        (existing) =>
                          existing.team_id === team.id &&
                          existing.user_id === member.user_id
                      )
                  )
                  .map((member) => ({
                    user_id: member.user_id,
                    full_name: member.full_name || "Unnamed User",
                    email: member.email || "No email",
                  }));

                return (
                  <div
                    key={team.id}
                    className="p-6"
                  >

                    {/* Team Information and Actions */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                      <div>
                        <h4 className="font-semibold text-slate-900">
                          {team.name}
                        </h4>

                        <p className="mt-1 text-sm text-slate-500">
                          {team.description || "No description provided."}
                        </p>

                        <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                          <CalendarDays size={14} />
                          Created {team.created_at.slice(0, 10)}
                        </div>
                      </div>

                      {/* Team Actions */}
                      <div className="flex flex-wrap items-center gap-3 self-start sm:self-center">

                        <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">
                          <Users size={15} />
                          Team
                        </div>
                        <Link
  href={`/team/${team.id}`}
  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
>
  <Eye size={15} />
  View Details
</Link>

                        {isAdmin && (
                          <>
                            <EditTeamForm
                              team={{
                                id: team.id,
                                name: team.name,
                                description: team.description,
                              }}
                            />

                            <DeleteTeamForm
                              team={{
                                id: team.id,
                                name: team.name,
                              }}
                            />

                            <AddTeamMemberForm
                              teamId={team.id}
                              members={availableMembers}
                            />
                          </>
                        )}

                      </div>
                    </div>

                    {/* Team Members */}
                    <div className="mt-6 border-t border-slate-100 pt-5">

                      <div className="mb-4 flex items-center justify-between">
                        <h5 className="text-sm font-semibold text-slate-800">
                          Team Members
                        </h5>

                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                          {teamMembers.length} Members
                        </span>
                      </div>

                      {teamMembers.length > 0 ? (

                        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">

                          {teamMembers.map((member) => {

                            const memberProfile = (memberProfiles ?? []).find(
                              (item) => item.user_id === member.user_id
                            );

                            return (
                              <div
                                key={member.user_id}
                                className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4"
                              >

                                {/* Avatar */}
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                                  {(memberProfile?.full_name || "M")
                                    .charAt(0)
                                    .toUpperCase()}
                                </div>

                                {/* Member Details */}
                                <div className="min-w-0 flex-1">

                                  <p className="truncate text-sm font-semibold text-slate-800">
                                    {memberProfile?.full_name || "Member"}
                                  </p>

                                  <p className="truncate text-xs text-slate-500">
                                    {memberProfile?.email || "Email unavailable"}
                                  </p>

                                  {/* Member Role and Actions */}
                                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">

                                    <span className="inline-flex rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-600">
                                      {member.team_role === "team_leader"
                                        ? "Team Leader"
                                        : "Sales Executive"}
                                    </span>

                                    {isAdmin && (
                                      <div className="flex flex-wrap items-center gap-2">

                                        <EditTeamMemberRoleForm
                                          teamId={team.id}
                                          userId={member.user_id}
                                          memberName={
                                            memberProfile?.full_name || "Member"
                                          }
                                          currentRole={member.team_role}
                                        />

                                        <RemoveTeamMemberForm
                                          teamId={team.id}
                                          userId={member.user_id}
                                          memberName={
                                            memberProfile?.full_name || "this member"
                                          }
                                        />

                                      </div>
                                    )}

                                  </div>

                                </div>

                              </div>
                            );
                          })}

                        </div>

                      ) : (

                        <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center">

                          <UsersRound
                            size={25}
                            className="mx-auto text-slate-300"
                          />

                          <p className="mt-2 text-sm font-medium text-slate-500">
                            No members added yet
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Add team members to get started.
                          </p>

                        </div>

                      )}

                    </div>

                  </div>
                );
              })}

            </div>
          )}

        </div>
      </div>
    </CRMLayout>
  );
}

export default function TeamPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-500">
          Loading Team Management...
        </div>
      }
    >
      <TeamPageContent searchParams={searchParams} />
    </Suspense>
  );
}
