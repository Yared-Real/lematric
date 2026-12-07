import type { Metadata } from "next";
import Logo from "@/components/custom/logo";
import Button from "@/components/custom/custom-button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { routes } from "@/lib/routes";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Sign-In Error",
  description:
    "Review the sign-in issue and return to Lematric to continue your Matric UEE preparation.",
};

type AuthErrorMessage = {
  title: string;
  message: string;
};

const authErrorMessages: Record<string, AuthErrorMessage> = {
  AccessDenied: {
    title: "Sign-in was denied",
    message:
      "Google did not allow the sign-in to finish. Check that you chose the right account, then try again.",
  },
  OAuthAccountNotLinked: {
    title: "Use the original sign-in method",
    message:
      "This account is already connected to a different sign-in method. Continue with the method you used before.",
  },
  OAuthSignin: {
    title: "Could not start Google sign-in",
    message: "We could not connect to Google. Please try again in a moment.",
  },
  OAuthCallback: {
    title: "Google sign-in did not finish",
    message:
      "We could not confirm the Google sign-in. Please start again and approve the sign-in request.",
  },
  OAuthCreateAccount: {
    title: "Could not create your account",
    message:
      "We could not set up your account after Google sign-in. Please try again in a moment.",
  },
  CallbackRouteError: {
    title: "Could not complete sign-in",
    message: "Something went wrong while finishing sign-in. Please try again.",
  },
  Configuration: {
    title: "Sign-in is temporarily unavailable",
    message:
      "There is a problem with the sign-in setup. Please try again later.",
  },
  Verification: {
    title: "Sign-in verification failed",
    message:
      "The sign-in verification expired or could not be confirmed. Please start again.",
  },
  EmailSignin: {
    title: "Could not send a sign-in link",
    message:
      "We could not send the sign-in email. Please check the address and try again.",
  },
  CredentialsSignin: {
    title: "Sign-in details were not accepted",
    message: "Please check your sign-in details and try again.",
  },
  SessionRequired: {
    title: "Please sign in to continue",
    message: "You need to sign in before you can open that page.",
  },
};

const fallbackErrorMessage: AuthErrorMessage = {
  title: "Something went wrong",
  message:
    "We could not complete sign-in. Please try again, and contact support if the problem continues.",
};

type AuthErrorPageProps = {
  searchParams: Promise<{ error?: string | string[] }>;
};

function AuthErrorDetailsFallback() {
  return (
    <div aria-live="polite" className="grid min-h-32 gap-3">
      <h1
        id="auth-error-title"
        className="font-heading text-3xl font-bold leading-tight"
      >
        Loading sign-in details
      </h1>
      <p className="text-base leading-7 text-muted-text">
        Please wait while we check what happened.
      </p>
    </div>
  );
}

async function AuthErrorDetails({ searchParams }: AuthErrorPageProps) {
  const { error } = await searchParams;
  const errorCode = Array.isArray(error) ? error[0] : error;
  const errorMessage = errorCode
    ? (authErrorMessages[errorCode] ?? fallbackErrorMessage)
    : fallbackErrorMessage;

  return (
    <div className="grid min-h-32 gap-3">
      <h1
        id="auth-error-title"
        className="font-heading text-3xl font-bold leading-tight"
      >
        {errorMessage.title}
      </h1>
      <p className="text-base leading-7 text-muted-text">
        {errorMessage.message}
      </p>
      {errorCode && (
        <p className="text-xs text-muted-text">Error code: {errorCode}</p>
      )}
    </div>
  );
}

export default function AuthErrorPage({ searchParams }: AuthErrorPageProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-quiet-mist px-6 py-12">
      <Card
        aria-labelledby="auth-error-title"
        className="w-full max-w-lg border-divider bg-study-paper text-exam-ink shadow-md"
      >
        <CardHeader>
          <Logo text black size="sm" className="mb-4" />
          <Suspense fallback={<AuthErrorDetailsFallback />}>
            <AuthErrorDetails searchParams={searchParams} />
          </Suspense>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Button asChild className="w-full">
            <Link href={routes.signIn}>Back to sign in</Link>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href={routes.home}>Return home</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
