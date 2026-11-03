
import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-5 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">

        {/* Branding Section */}
        <div className="flex flex-col justify-between bg-slate-950 p-10 text-white md:p-12">
          <div>
            <div className="mb-10 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold">
              V
            </div>

            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
              Welcome to
            </p>

            <h1 className="text-4xl font-bold tracking-tight">
              VSR CRM
            </h1>

            <p className="mt-5 max-w-sm text-base leading-7 text-slate-300">
              Manage Leads. Build Relationships. Grow Business.
            </p>
          </div>

          <div className="mt-16">
            <div className="mb-4 h-1 w-16 rounded-full bg-blue-500" />
            <p className="text-sm leading-6 text-slate-400">
              Your business relationships, organized in one place.
            </p>
          </div>
        </div>

        {/* Login Form Section */}
        <div className="flex flex-col justify-center p-8 md:p-12">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900">
              Sign in to your account
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Enter your account details to continue.
            </p>
          </div>

          <LoginForm />

          <p className="mt-8 text-center text-xs leading-5 text-slate-400">
            Access is provided by your VSR CRM administrator.
          </p>
        </div>
      </div>
    </main>
  );
}
