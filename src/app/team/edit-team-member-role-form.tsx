
"use client";

import { useState, useTransition } from "react";
import { updateTeamMemberRoleAction } from "./actions";
import { Pencil, X } from "lucide-react";

type EditTeamMemberRoleFormProps = {
  teamId: string;
  userId: string;
  memberName: string;
  currentRole: string;
};

export default function EditTeamMemberRoleForm({
  teamId,
  userId,
  memberName,
  currentRole,
}: EditTeamMemberRoleFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [role, setRole] = useState(currentRole);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    formData.set("team_id", teamId);
    formData.set("user_id", userId);
    formData.set("team_role", role);

    setMessage("");

    startTransition(async () => {
      const result = await updateTeamMemberRoleAction(formData);

      if (result.success) {
        setMessage("SUCCESS: " + result.message);

        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        setMessage(result.message);
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setRole(currentRole);
          setMessage("");
          setIsOpen(true);
        }}
        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50"
      >
        <Pencil size={14} />
        Edit Role
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Edit Team Member Role
              </h2>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                disabled={isPending}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form action={handleSubmit} className="space-y-5">

              <div>
                <p className="text-sm text-slate-500">
                  Member
                </p>

                <p className="mt-1 font-semibold text-slate-900">
                  {memberName}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Select Team Role
                </label>

                <select
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="sales_executive">
                    Sales Executive
                  </option>

                  <option value="team_leader">
                    Team Leader
                  </option>
                </select>
              </div>

              {message && (
                <p
                  className={`rounded-lg p-3 text-sm ${
                    message.startsWith("SUCCESS:")
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {message.replace("SUCCESS: ", "")}
                </p>
              )}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={isPending}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isPending || role === currentRole}
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isPending ? "Updating..." : "Save Changes"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </>
  );
}
