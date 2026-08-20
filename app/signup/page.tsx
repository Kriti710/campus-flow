import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { signUpWithPassword, signInWithGoogle } from "@/app/auth/actions";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <>
      <SiteHeader />
      <main className="pt-16 min-h-screen bg-background flex-1 flex items-center justify-center px-margin-mobile">
        <div className="w-full max-w-md bg-surface-container-lowest rounded-xl shadow-md p-8 my-16">
          <h1 className="font-heading text-headline-lg text-on-surface mb-2">
            Create your account
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mb-6">
            Use your institutional email to get started.
          </p>

          {error && (
            <div className="mb-4 bg-error-container text-on-error-container font-body-sm text-body-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <form action={signInWithGoogle} className="mb-6">
            <button
              type="submit"
              className="w-full bg-surface hover:bg-surface-variant text-on-surface border border-outline-variant font-label-md text-label-md px-6 py-3 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-3"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Continue with Google
            </button>
          </form>

          <div className="flex items-center gap-4 mb-6">
            <div className="h-px bg-outline-variant flex-1" />
            <span className="font-label-sm text-label-sm text-on-surface-variant">OR</span>
            <div className="h-px bg-outline-variant flex-1" />
          </div>

          <form action={signUpWithPassword} className="flex flex-col gap-4">
            <label className="flex flex-col gap-2">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Full name
              </span>
              <input
                type="text"
                name="full_name"
                required
                className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg p-3 outline-none focus:ring-2 focus:ring-secondary/50 transition-all"
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Email
              </span>
              <input
                type="email"
                name="email"
                required
                className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg p-3 outline-none focus:ring-2 focus:ring-secondary/50 transition-all"
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Password
              </span>
              <input
                type="password"
                name="password"
                required
                minLength={6}
                className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded-lg p-3 outline-none focus:ring-2 focus:ring-secondary/50 transition-all"
              />
            </label>
            <button
              type="submit"
              className="w-full bg-primary text-on-primary font-label-md text-label-md py-3 rounded-lg hover:bg-navy-deep transition-all shadow-md active:scale-[0.98] mt-2"
            >
              Create account
            </button>
          </form>

          <p className="font-body-sm text-body-sm text-on-surface-variant mt-6 text-center">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline font-medium">
              Log in
            </Link>
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
