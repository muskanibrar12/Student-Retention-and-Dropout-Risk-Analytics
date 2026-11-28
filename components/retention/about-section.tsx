import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpenCheck, Eye, HeartHandshake, ShieldCheck, AlertCircle, FileSpreadsheet } from "lucide-react"

const principles = [
  {
    icon: Eye,
    title: "Association is Not Causation",
    description: "Statistical relationships between attendance, grades, and outcomes do not prove why an individual leaves. Underlying life events (family, health, work shifts) are often the root causes.",
  },
  {
    icon: HeartHandshake,
    title: "Prompts for Care, Not Automated Actions",
    description: "A risk band is an estimate designed solely to prompt an advisor check-in. It must never automate punitive actions, deny course registration, or revoke financial aid.",
  },
  {
    icon: ShieldCheck,
    title: "100% Synthetic Learning Data",
    description: "All 300 student records use made-up identifiers (S-1001 to S-1300) and generated statistics. Zero personally identifiable information (PII) or real university records are present.",
  },
  {
    icon: BookOpenCheck,
    title: "Educational Prototype Boundaries",
    description: "This model and dashboard serve as an illustrative college project prototype. The scores reflect synthetic equations and do not demonstrate validity on real institutional datasets.",
  },
]

export function AboutSection() {
  return (
    <div className="flex flex-col gap-6">
      {/* Educational Notice */}
      <Alert className="border-teal-200 bg-teal-50/80 text-teal-900 [&>svg]:text-teal-700">
        <HeartHandshake />
        <AlertTitle className="text-sm font-semibold">Purpose: Human-Centered Academic Advising</AlertTitle>
        <AlertDescription className="text-xs leading-relaxed text-teal-800">
          This project explores how educational data science can empower academic advisors with early engagement signals while strictly protecting student dignity and human discretion.
        </AlertDescription>
      </Alert>

      {/* Project Overview */}
      <Card className="border-[#e2e8f0] bg-white shadow-xs">
        <CardHeader>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">Project Overview</p>
          <CardTitle className="text-xl font-bold text-slate-900">
            Student Retention &amp; Dropout Risk Analytics
          </CardTitle>
          <CardDescription className="max-w-3xl text-xs leading-relaxed text-slate-600">
            Northstar Analytics is a beginner-friendly college project prototype. It combines synthetic data generation, transparent data cleaning, exploratory data analysis, hypothesis testing, and scikit-learn classification within an interactive web dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 pt-2 sm:grid-cols-2">
          {principles.map(({ icon: Icon, title, description }) => (
            <div key={title} className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
              <span className="mb-2.5 flex size-8 items-center justify-center rounded-lg bg-teal-100 text-teal-800">
                <Icon aria-hidden="true" className="size-4" />
              </span>
              <h3 className="text-xs font-bold text-slate-900">{title}</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{description}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Project Limitations & Ethics Checklist */}
      <Card className="border-[#e2e8f0] bg-white shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-slate-900">
            Key Limitations &amp; Ethical Considerations
          </CardTitle>
          <CardDescription className="text-xs">
            Understanding the boundaries of predictive analytics in higher education
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-xs text-slate-600">
          <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold text-slate-900">Overlapping Student Profiles</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                In both our synthetic data and real institutions, student outcomes are not separable by simple metrics. Many students with modest grades or attendance persist and graduate successfully.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3">
            <FileSpreadsheet className="mt-0.5 size-4 shrink-0 text-blue-600" />
            <div>
              <p className="font-semibold text-slate-900">Synthetic Data vs. Real Institutional Records</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                Fictional data contains simplified mathematical relationships. Real student trajectories involve nuanced course scheduling, financial aid changes, transfer credits, and campus climate factors.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
