
type TeamSearchProps = {
  searchTerm?: string;
};

export default function TeamSearch({
  searchTerm = "",
}: TeamSearchProps) {
  return (
    <form
      action="/team"
      method="GET"
      className="relative"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>

      <input
        type="text"
        name="search"
        defaultValue={searchTerm}
        placeholder="Search teams..."
        className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 sm:w-64"
      />

      {searchTerm && (
        <a
          href="/team"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-blue-600 hover:text-blue-800"
        >
          Clear
        </a>
      )}
    </form>
  );
}
