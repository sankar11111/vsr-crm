
"use client";

import { useState, useTransition } from "react";
import { addTeamMemberAction } from "./actions";
import { UserPlus, X } from "lucide-react";

type Member = {
  user_id: string;
  full_name: string;
  email: string;
};

type AddTeamMemberFormProps = {
  teamId: string;
  members: Member[];
};

export default function AddTeamMemberForm({
  teamId,
  members,
}: AddTeamMemberFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    formData.set("team_id", teamId);
    setMessage("");

    startTransition(async () => {
      const result = await addTeamMemberAction(formData);
      setMessage(result.message);

      if (result.success) {
  setMessage("SUCCESS: " + result.message);

  setTimeout(() => {
    window.location.reload();
  }, 1500);
}
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setMessage("");
          setIsOpen(true);
        }}
        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
      >
        <UserPlus size={17} />
        Add Member
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Add Team Member
              </h2>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form action={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Select Member *
                </label>

                <select
                  name="user_id"
                  required
                  defaultValue=""
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="" disabled>
                    Choose a member
                  </option>

                  {members.map((member) => (
                    <option key={member.user_id} value={member.user_id}>
                      {member.full_name} ({member.email})
                    </option>
                  ))}
                </select>

                {members.length === 0 && (
                  <p className="mt-2 text-xs text-amber-600">
                    No active users are available to add.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Team Role *
                </label>

                <select
                  name="team_role"
                  required
                  defaultValue="sales_executive"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="sales_executive">Sales Executive</option>
                  <option value="team_leader">Team Leader</option>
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
                  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isPending || members.length === 0}
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isPending ? "Adding..." : "Add Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
