
"use client";

import { useState, useTransition } from "react";
import { deleteTeamAction } from "./actions";
import { Trash2, X, AlertTriangle } from "lucide-react";

type DeleteTeamFormProps = {
  team: {
    id: string;
    name: string;
  };
};

export default function DeleteTeamForm({ team }: DeleteTeamFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    const formData = new FormData();
    formData.append("id", team.id);

    setMessage("");

    startTransition(async () => {
      const result = await deleteTeamAction(formData);
      setMessage(result.message);

      if (result.success) {
        setIsOpen(false);
        window.location.reload();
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
        title="Delete Team"
        className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
      >
        <Trash2 size={16} />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-red-50 p-3 text-red-600">
                  <AlertTriangle size={22} />
                </div>

                <h2 className="text-xl font-bold text-slate-900">
                  Delete Team
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-sm leading-6 text-slate-600">
              Are you sure you want to delete{" "}
              <strong className="text-slate-900">{team.name}</strong>?
              This action cannot be undone.
            </p>

            <p className="mt-3 text-xs leading-5 text-slate-500">
              Teams with existing members or assigned leads cannot be deleted.
            </p>

            {message && (
              <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {message}
              </p>
            )}

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={isPending}
                className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isPending ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
