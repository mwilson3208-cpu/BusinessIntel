import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  Shield,
  Sparkles,
  Star,
  Target,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { APP_NAME } from "@/lib/constants";

const features = [
  {
    icon: Target,
    title: "Targeted lead search",
    body: "Search by target type, industry keywords, and location across approved sources or your own data.",
  },
  {
    icon: BarChart3,
    title: "Transparent scoring",
    body: "Every lead gets a 0–100 score you can fully explain — no black boxes.",
  },
  {
    icon: FileSpreadsheet,
    title: "CSV import & export",
    body: "Bring permitted public data in, clean it, dedupe it, and export anytime.",
  },
  {
    icon: Sparkles,
    title: "Outreach drafts",
    body: "Generate a personalized note from lead data. You stay in control of sending.",
  },
  {
    icon: Database,
    title: "Organized pipeline",
    body: "Tag, save to lists, and track status from New to Customer.",
  },
  {
    icon: Shield,
    title: "Compliance-first",
    body: "Source attribution, opt-out tracking, and built-in ethical-use guidance.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Nav */}
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Target className="h-4 w-4" />
            </span>
            {APP_NAME}
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            <Link
              href="/compliance"
              className="hidden text-muted-foreground hover:text-foreground sm:inline"
            >
              Compliance
            </Link>
            <Link
              href="/login"
              className="text-muted-foreground hover:text-foreground"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="border-b bg-gradient-to-b from-background to-muted/40">
        <div className="container flex flex-col items-center py-20 text-center md:py-28">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
            <Shield className="h-3.5 w-3.5" /> Ethical, compliant lead discovery
          </span>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
            Find Better Business Leads Without Guesswork
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            {APP_NAME} helps you discover, organize, score, and export publicly
            available business leads so you can build smarter relationships and
            grow with focus.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="inline-flex h-11 items-center rounded-md bg-primary px-8 text-base font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              Start Finding Leads
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 items-center rounded-md border bg-background px-8 text-base font-medium hover:bg-accent"
            >
              Log in
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {["Public data only", "No spam automation", "Opt-out tracking", "Source attribution"].map(
              (item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  {item}
                </li>
              ),
            )}
          </ul>
        </div>
      </section>

      {/* Features */}
      <section className="container py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight">
            Everything you need to run a focused lead workflow
          </h2>
          <p className="mt-3 text-muted-foreground">
            Built for entrepreneurs, coaches, consultants, authors, and business
            development pros.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title}>
              <CardContent className="pt-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t bg-muted/40">
        <div className="container flex flex-col items-center py-16 text-center">
          <div className="mb-3 flex items-center gap-1 text-primary">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-5 w-5 fill-current" />
            ))}
          </div>
          <h2 className="max-w-xl text-2xl font-bold tracking-tight md:text-3xl">
            Build smarter relationships and grow with focus
          </h2>
          <Link
            href="/signup"
            className="mt-6 inline-flex h-11 items-center rounded-md bg-primary px-8 text-base font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
          >
            Start Finding Leads
          </Link>
        </div>
      </section>

      <footer className="border-t">
        <div className="container flex flex-col items-center justify-between gap-3 py-8 text-sm text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} {APP_NAME}. Use only permitted public
            data sources.
          </p>
          <div className="flex gap-4">
            <Link href="/compliance" className="hover:text-foreground">
              Compliance
            </Link>
            <Link href="/login" className="hover:text-foreground">
              Log in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
