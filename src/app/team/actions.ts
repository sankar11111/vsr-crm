
"use server";

import { createClient } from "@/lib/supabase/server";

export async function createTeamAction(formData: FormData) {
  const teamName = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();

  if (!teamName) {
    return {
      success: false,
      message: "Please enter a team name.",
    };
  }

  const supabase = await createClient();

  // Verify authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      message: "Please login to create a team.",
    };
  }

  // Verify active admin profile
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("user_id", user.id)
    .single();

  if (
    profileError ||
    !profile ||
    !profile.is_active ||
    !["super_admin", "business_admin"].includes(profile.role)
  ) {
    return {
      success: false,
      message: "You are not authorized to create a team.",
    };
  }

  // Insert team
  const { error } = await supabase.from("teams").insert({
    name: teamName,
    description: description || null,
    created_by: user.id,
  });

  if (error) {
    console.error("Team creation error:", error.message);

    return {
      success: false,
      message: "Unable to create team. Please try again.",
    };
  }

  return {
    success: true,
    message: "Team created successfully!",
  };
}

export async function updateTeamAction(formData: FormData) {
  const teamId = String(formData.get("id") || "").trim();
  const teamName = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();

  if (!teamId || !teamName) {
    return {
      success: false,
      message: "Team ID and team name are required.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      message: "Please login first.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("user_id", user.id)
    .single();

  if (
    profileError ||
    !profile ||
    !profile.is_active ||
    !["super_admin", "business_admin"].includes(profile.role)
  ) {
    return {
      success: false,
      message: "You are not authorized to update teams.",
    };
  }

  const { data, error } = await supabase
    .from("teams")
    .update({
      name: teamName,
      description: description || null,
    })
    .eq("id", teamId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Team update error:", error?.message);

    return {
      success: false,
      message: "Unable to update team. Please check your permissions.",
    };
  }

  return {
    success: true,
    message: "Team updated successfully!",
  };
}

export async function deleteTeamAction(formData: FormData) {
  const teamId = String(formData.get("id") || "").trim();

  if (!teamId) {
    return {
      success: false,
      message: "Team ID is required.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      message: "Please login first.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("user_id", user.id)
    .single();

  if (
    profileError ||
    !profile ||
    !profile.is_active ||
    !["super_admin", "business_admin"].includes(profile.role)
  ) {
    return {
      success: false,
      message: "You are not authorized to delete teams.",
    };
  }

  // Check whether the team has members
  const { count: memberCount, error: memberError } = await supabase
    .from("team_members")
    .select("*", { count: "exact", head: true })
    .eq("team_id", teamId);

  if (memberError) {
    return {
      success: false,
      message: "Unable to verify team members.",
    };
  }

  if ((memberCount ?? 0) > 0) {
    return {
      success: false,
      message: "This team has members. Remove or reassign them before deleting.",
    };
  }

  // Check whether the team has assigned leads
  const { count: leadCount, error: leadError } = await supabase
    .from("leads")
    .select("*", { count: "exact", head: true })
    .eq("assigned_team_id", teamId);

  if (leadError) {
    return {
      success: false,
      message: "Unable to verify team leads.",
    };
  }

  if ((leadCount ?? 0) > 0) {
    return {
      success: false,
      message: "This team has assigned leads. Reassign them before deleting.",
    };
  }

  const { data, error } = await supabase
    .from("teams")
    .delete()
    .eq("id", teamId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Team deletion error:", error?.message);

    return {
      success: false,
      message: "Unable to delete team. Please check its dependencies and permissions.",
    };
  }

  return {
    success: true,
    message: "Team deleted successfully!",
  };
}


export async function addTeamMemberAction(formData: FormData) {
  const teamId = String(formData.get("team_id") || "").trim();
  const memberUserId = String(formData.get("user_id") || "").trim();
  const teamRole = String(formData.get("team_role") || "").trim();

  if (!teamId || !memberUserId) {
    return {
      success: false,
      message: "Please select a team and a member.",
    };
  }

  if (!["team_leader", "sales_executive"].includes(teamRole)) {
    return {
      success: false,
      message: "Please select a valid team role.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      message: "Please login first.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("user_id", user.id)
    .single();

  if (
    profileError ||
    !profile ||
    !profile.is_active ||
    !["super_admin", "business_admin"].includes(profile.role)
  ) {
    return {
      success: false,
      message: "You are not authorized to add team members.",
    };
  }

  const { data: memberProfile, error: memberProfileError } =
    await supabase
      .from("profiles")
      .select("user_id")
      .eq("user_id", memberUserId)
      .eq("is_active", true)
      .maybeSingle();

  if (memberProfileError || !memberProfile) {
    return {
      success: false,
      message: "Selected member is not an active user.",
    };
  }

  const { error } = await supabase.from("team_members").insert({
    team_id: teamId,
    user_id: memberUserId,
    team_role: teamRole,
  });

  if (error) {
    console.error("Add team member error:", error.message);

    return {
      success: false,
      message:
        "Unable to add member. Check permissions or whether they are already in this team.",
    };
  }

  return {
    success: true,
    message: "Team member added successfully!",
  };
}

export async function removeTeamMemberAction(formData: FormData) {
  const teamId = String(formData.get("team_id") || "").trim();
  const memberUserId = String(formData.get("user_id") || "").trim();

  if (!teamId || !memberUserId) {
    return {
      success: false,
      message: "Team and member are required.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      message: "Please login first.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("user_id", user.id)
    .single();

  if (profileError || !profile || !profile.is_active) {
    return {
      success: false,
      message: "Your account is not active or could not be verified.",
    };
  }

  // Delete membership. Database RLS verifies whether
  // the current user is an authorized admin or team manager.
  const { data, error } = await supabase
    .from("team_members")
    .delete()
    .eq("team_id", teamId)
    .eq("user_id", memberUserId)
    .select("user_id")
    .maybeSingle();

  if (error || !data) {
    console.error("Remove team member error:", error?.message);

    return {
      success: false,
      message: "Unable to remove member. Check your permissions.",
    };
  }

  return {
    success: true,
    message: "Team member removed successfully!",
  };
}

export async function updateTeamMemberRoleAction(formData: FormData) {
  const teamId = String(formData.get("team_id") || "").trim();
  const memberUserId = String(formData.get("user_id") || "").trim();
  const teamRole = String(formData.get("team_role") || "").trim();

  if (!teamId || !memberUserId) {
    return {
      success: false,
      message: "Team and member are required.",
    };
  }

  if (!["team_leader", "sales_executive"].includes(teamRole)) {
    return {
      success: false,
      message: "Please select a valid team role.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      message: "Please login first.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("user_id", user.id)
    .single();

  if (
    profileError ||
    !profile ||
    !profile.is_active ||
    !["super_admin", "business_admin"].includes(profile.role)
  ) {
    return {
      success: false,
      message: "You are not authorized to update member roles.",
    };
  }

  const { data, error } = await supabase
    .from("team_members")
    .update({ team_role: teamRole })
    .eq("team_id", teamId)
    .eq("user_id", memberUserId)
    .select("user_id")
    .maybeSingle();

  if (error || !data) {
    console.error("Update team member role error:", error?.message);

    return {
      success: false,
      message: "Unable to update member role. Please check permissions.",
    };
  }

  return {
    success: true,
    message: "Team member role updated successfully!",
  };
}
