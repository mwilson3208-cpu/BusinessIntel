import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Database,
  UserX,
  FileText,
} from "lucide-react";
import { APP_NAME } from "@/lib/constants";

export const metadata = { title: "Compliance & Ethical Use — EPN Lead Finder" };

const dos = [
  "Use only approved APIs, your own uploaded CSV data, and public directories where usage is permitted.",
  "Keep source attribution for every lead (source name + URL).",
  "Verify a lead's information from the original source before any outreach.",
  "Honor opt-out requests immediately and permanently.",
  "Follow CAN-SPAM, TCPA, GDPR/CCPA, and any other applicable laws for your audience.",
  "Personalize outreach and provide a clear way to unsubscribe.",
];

const donts = [
  "No illegal scraping or harvesting that violates a website's terms of service.",
  "No spam automation or bulk unsolicited messaging.",
  "No collection of private or sensitive personal data without a lawful basis.",
  "No purchasing or using data from non-compliant or unknown sources.",
  "No contacting people who have opted out.",
  "No misrepresenting who you are or why you're reaching out.",
];

export default function CompliancePage() {
  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-card">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <ShieldCheck className="h-4 w-4" />
            </span>
            {APP_NAME}
          </Link>
          <Link
            href="/dashboard"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Dashboard
          </Link>
        </div>
      </header>

      <main className="container max-w-3xl py-10">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>

        <h1 className="mt-4 text-3xl font-bold tracking-tight">
          Compliance &amp; ethical use
        </h1>
        <p className="mt-2 text-muted-foreground">
          {APP_NAME} is built to help you find business leads <em>ethically and
          legally</em>. It does not scrape sites against their terms, harvest
          private data, or automate spam. You are responsible for how you use
          the data you collect and export.
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <section className="rounded-xl border bg-card p-6">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-5 w-5" /> Do
            </h2>
            <ul className="space-y-3 text-sm">
              {dos.map((d) => (
                <li key={d} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border bg-card p-6">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-rose-700 dark:text-rose-400">
              <XCircle className="h-5 w-5" /> Don&apos;t
            </h2>
            <ul className="space-y-3 text-sm">
              {donts.map((d) => (
                <li key={d} className="flex gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="mt-8 space-y-4">
          <Feature
            icon={Database}
            title="Approved sources only"
            body="Searches run against approved APIs (you supply the keys) or built-in sample data. Imports accept CSV data you are permitted to use. Public directories are only usable where their terms allow it."
          />
          <Feature
            icon={UserX}
            title="Opt-out tracking"
            body="Mark any lead as 'Opted Out' to flag them and exclude them from exports by default. Treat opt-outs as permanent suppression."
          />
          <Feature
            icon={FileText}
            title="Source attribution"
            body="Every lead stores where it came from. Keep this attribution intact so you can always verify and justify your data."
          />
        </div>

        <div className="mt-8 rounded-md border border-amber-300/50 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
          This page is general guidance, not legal advice. Consult a qualified
          attorney to ensure your specific outreach complies with the laws that
          apply to you and your contacts.
        </div>
      </main>
    </div>
  );
}

function Feature({
  icon: Icon,
  title,
  body,
}: {
  icon: typeof Database;
  title: string;
  body: string;
}) {
  return (
    <div className="flex gap-4 rounded-xl border bg-card p-6">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{body}</p>
      </div>
    </div>
  );
}
