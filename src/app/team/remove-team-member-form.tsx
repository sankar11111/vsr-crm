
"use client";

import { useState, useTransition } from "react";
import { removeTeamMemberAction } from "./actions";
import { UserMinus, X, AlertTriangle } from "lucide-react";

type RemoveTeamMemberFormProps = {
  teamId: string;
  userId: string;
  memberName: string;
};

export default function RemoveTeamMemberForm({
  teamId,
  userId,
  memberName,
}: RemoveTeamMemberFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleRemove() {
    const formData = new FormData();

    formData.set("team_id", teamId);
    formData.set("user_id", userId);

    setMessage("");

    startTransition(async () => {
      const result = await removeTeamMemberAction(formData);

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
        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
      >
        <UserMinus size={14} />
        Remove
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Remove Team Member
              </h2>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                disabled={isPending}
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex gap-3 rounded-xl bg-red-50 p-4">
              <AlertTriangle
                size={22}
                className="shrink-0 text-red-600"
              />

              <div>
                <p className="text-sm font-semibold text-red-800">
                  Are you sure?
                </p>

                <p className="mt-1 text-sm text-red-700">
                  You are about to remove{" "}
                  <strong>{memberName}</strong> from this team.
                  Their user account will not be deleted.
                </p>
              </div>
            </div>

            {message && (
              <p
                className={`mt-4 rounded-lg p-3 text-sm ${
                  message.startsWith("SUCCESS:")
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {message.replace("SUCCESS: ", "")}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                disabled={isPending}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleRemove}
                disabled={isPending}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isPending ? "Removing..." : "Yes, Remove"}
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
