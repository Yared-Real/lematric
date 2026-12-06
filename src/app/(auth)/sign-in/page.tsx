import type { Metadata } from "next";
import { GoogleSignInButton } from "@/modules/marketing/components/google-sign-in-button";
import { routes } from "@/lib/routes";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Suspense } from "react";
import Logo from "@/components/custom/logo";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in with Google to continue your free English and Aptitude preparation for the Matric University Entrance Examination.",
};

type SignInPageProps = {
  searchParams: Promise<{ redirectto?: string | string[] }>;
};

async function GoogleSignInAction({ searchParams }: SignInPageProps) {
  const { redirectto } = await searchParams;
  const requestedRedirect = Array.isArray(redirectto)
    ? redirectto[0]
    : redirectto;
  const redirectTo =
    requestedRedirect?.startsWith("/") && !requestedRedirect.startsWith("//")
      ? requestedRedirect
      : routes.dashboard;

  return <GoogleSignInButton redirectTo={redirectTo} />;
}

export default function SignInPage({ searchParams }: SignInPageProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-quiet-mist px-6 py-12">
      <Card className="w-full max-w-md border-divider bg-study-paper text-exam-ink shadow-md">
        <CardHeader>
          <Logo text black size="sm" className="mb-4" />
          <CardTitle className="text-3xl font-bold leading-tight">
            Sign in to continue
          </CardTitle>
          <CardDescription className="text-base leading-7 text-muted-text">
            Continue your UEE preparation with your Google account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense>
            <GoogleSignInAction searchParams={searchParams} />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  );
}
