import type { Metadata } from "next";
import Logo from "@/components/custom/logo";
import Button from "@/components/custom/custom-button";
import { routes } from "@/lib/routes";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Free Matric UEE Exam Preparation",
  description:
    "Prepare for the University Entrance Examination with free English and Aptitude practice, real past-paper questions, and step-by-step explanations.",
};

const Page = () => {
  return (
    <main className="min-h-screen bg-study-paper px-0 py-0 md:px-6 md:py-6 lg:px-10 lg:py-8">
      <div className="mx-auto max-w-360">
        <section
          aria-labelledby="hero-title"
          className="overflow-hidden bg-exam-ink text-study-paper md:rounded-4xl"
        >
          <header className="flex items-center justify-between px-6 py-5 sm:px-8 md:px-10 md:py-7 lg:px-14">
            <Logo text />
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.08em] text-step-lime sm:text-sm">
              Free UEE prep
            </p>
          </header>

          <div className="grid items-center gap-1 px-6 pb-7 sm:px-8 md:grid-cols-2 md:gap-5 md:px-10 md:pb-12 lg:gap-10 lg:px-14 lg:pb-14">
            <div className="relative z-10 pt-7 md:py-10">
              <p className="mb-6 text-sm font-semibold uppercase tracking-[0.12em] text-step-lime md:mb-8">
                Grade 12 <span className="mx-2 text-study-paper/50">/</span>{" "}
                2015–2018
              </p>
              <h1
                id="hero-title"
                className="max-w-162.5 text-[2.75rem] leading-[1.04] text-study-paper sm:text-5xl md:text-6xl lg:text-7xl"
              >
                From beginner to Matric-ready.
              </h1>
              <p className="mt-5 max-w-127.5 text-lg leading-8 text-study-paper/75 sm:text-xl sm:leading-9">
                No prior knowledge. No other resources. Just Lematric.
              </p>
            </div>

            <div className="-mx-2 mt-2 flex justify-center md:mx-0 md:mt-0 md:justify-end">
              <Image
                src="/the-next-step.png"
                alt="A student taking the next step toward their goal"
                width={316}
                height={255}
                priority
                sizes="(min-width: 768px) 42vw, 100vw"
                className="h-auto w-full max-w-95 md:max-w-105"
              />
            </div>
          </div>
        </section>

        <section
          aria-labelledby="start-title"
          className="px-6 py-8 sm:px-8 sm:py-10 md:px-10 md:py-12 lg:mx-auto lg:grid lg:max-w-280 lg:grid-cols-2 lg:items-center lg:gap-12 lg:px-8 lg:py-16"
        >
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-soft-moss">
              Your first step starts here
            </p>
            <h2
              id="start-title"
              className="text-3xl leading-tight text-exam-ink sm:text-4xl"
            >
              Start with one question.
            </h2>
            <p className="mt-3 max-w-155 text-base leading-7 text-muted-text sm:text-lg sm:leading-8">
              Practice with real UEE past papers and learn from step-by-step
              explanations.
            </p>
          </div>

          <div className="mt-6 lg:mt-0 lg:max-w-105 lg:justify-self-end">
            <Button asChild size={"xl"} className="w-full">
              <Link href={routes.signIn}>
                Get Started for Free <ArrowRight className="size-5" />
              </Link>
            </Button>
            <p className="mt-4 text-sm font-semibold text-soft-moss sm:text-base">
              English and Aptitude (SAT) <span aria-hidden="true">·</span> Free
              to study
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Page;
