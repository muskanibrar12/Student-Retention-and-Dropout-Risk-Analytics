"use client"

import { useMemo, useState } from "react"
import {
  Activity,
  ArrowDownRight,
  BookOpenCheck,
  ChartNoAxesCombined,
  CircleHelp,
  ClipboardCheck,
  GraduationCap,
  Info,
  LayoutDashboard,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  UsersRound,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { demoStudents, formatPercent, type DemoStudent } from "@/lib/retention-data"
import { RetentionCharts } from "@/components/retention/retention-charts"
import { StudentTable } from "@/components/retention/student-table"
import { AboutSection } from "@/components/retention/about-section"
import { ModelEvaluation } from "@/components/retention/model-evaluation"

const navigation = [
  { id: "Overview", icon: LayoutDashboard },
  { id: "Students", icon: UsersRound },
  { id: "Analytics", icon: ChartNoAxesCombined },
  { id: "Model Evaluation", icon: ClipboardCheck },
  { id: "About", icon: CircleHelp },
] as const

type PageName = (typeof navigation)[number]["id"]

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  accent,
  loading,
}: {
  label: string
  value: string
  detail: string
  icon: typeof UsersRound
  accent: string
  loading: boolean
}) {
  return (
    <Card className="border-[#e5eaee] bg-white shadow-[0_2px_12px_rgba(16,33,59,0.025)]">
      <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#728092]">{label}</p>
          {loading ? (
            <Skeleton className="mt-2 h-8 w-20" />
          ) : (
            <p className="mt-1.5 text-[26px] font-semibold leading-none tracking-[-0.04em] text-[#17283f]">
              {value}
            </p>
          )}
          <p className="mt-2 text-[11px] leading-snug text-[#8692a0]">{detail}</p>
        </div>
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${accent}`}>
          <Icon aria-hidden="true" className="size-[17px]" />
        </span>
      </CardContent>
    </Card>
  )
}

function EducationalBanner() {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-amber-900 shadow-sm sm:px-5">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-amber-200 text-amber-800">
          <Info aria-hidden="true" className="size-4" />
        </span>
        <div className="min-w-0 text-xs leading-relaxed">
          <p className="font-semibold text-amber-950">
            Educational Demo Project — 100% Synthetic &amp; Fictional Data
          </p>
          <p className="mt-0.5 text-amber-800/90">
            This dashboard uses 300 fictional student records (<code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">S-1001</code> to <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">S-1300</code>).
            All risk indicators are <strong>illustrative estimates intended strictly as prompts for human review</strong>, not automated conclusions or decisions about any student.
          </p>
        </div>
      </div>
    </div>
  )
}

function Overview({
  students,
  onNavigate,
  loading,
}: {
  students: DemoStudent[]
  onNavigate: (page: PageName) => void
  loading: boolean
}) {
  const total = students.length
  const enrolledCount = students.filter((s) => s.outcome === "Enrolled").length
  const dropoutCount = students.filter((s) => s.outcome === "Dropout").length
  const graduateCount = students.filter((s) => s.outcome === "Graduate").length
  const flaggedCount = students.filter((s) => s.predictedRisk === "High").length

  return (
    <div className="flex flex-col gap-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard
          label="Total Cohort"
          value={total.toLocaleString()}
          detail="Synthetic student records"
          icon={UsersRound}
          accent="bg-[#edf3f8] text-[#244b70]"
          loading={loading}
        />
        <MetricCard
          label="Enrolled Students"
          value={enrolledCount.toLocaleString()}
          detail={`${formatPercent((enrolledCount / total) * 100)} active students`}
          icon={UserCheck}
          accent="bg-[#eaf5ea] text-[#276e3b]"
          loading={loading}
        />
        <MetricCard
          label="Graduated Students"
          value={graduateCount.toLocaleString()}
          detail={`${formatPercent((graduateCount / total) * 100)} completed degree`}
          icon={GraduationCap}
          accent="bg-[#f2eefb] text-[#5e41a8]"
          loading={loading}
        />
        <MetricCard
          label="Dropout Outcome"
          value={dropoutCount.toLocaleString()}
          detail={`${formatPercent((dropoutCount / total) * 100)} historical departures`}
          icon={ArrowDownRight}
          accent="bg-[#fff2f0] text-[#b33d3d]"
          loading={loading}
        />
      </div>

      {/* Human-in-the-loop notice */}
      <div className="flex items-start gap-3 rounded-xl border border-[#d7e9e5] bg-[#f0f8f6] px-4 py-3.5 sm:items-center">
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#247b70] sm:mt-0">
          <BookOpenCheck aria-hidden="true" className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-[#28574f]">
            A prompt for supportive conversation, never an automated action
          </p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-[#5f7d77]">
            {flaggedCount} students currently show High Risk demo patterns. Risk bands reflect statistical correlations in synthetic data, not certainties. Every outreach must be led with empathy by human advisors.
          </p>
        </div>
        <button
          onClick={() => onNavigate("About")}
          className="hidden shrink-0 items-center gap-1 text-[11px] font-semibold text-[#287c72] hover:text-[#145e58] sm:flex"
        >
          Project Purpose &amp; Ethics →
        </button>
      </div>

      {/* Analytics Charts */}
      {loading ? (
        <div className="grid gap-5 xl:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <Card key={index} className="border-[#e5eaee] bg-white">
              <CardContent className="flex flex-col gap-4 p-6">
                <Skeleton className="h-5 w-44" />
                <Skeleton className="h-3 w-60" />
                <Skeleton className="h-[185px] w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <RetentionCharts students={students} />
      )}

      {/* Filterable & Searchable Table */}
      <StudentTable students={students} />
    </div>
  )
}

export function RetentionDashboard() {
  const [currentPage, setCurrentPage] = useState<PageName>("Overview")
  const [loading, setLoading] = useState(false)

  const handleRefresh = () => {
    setLoading(true)
    setTimeout(() => setLoading(false), 300)
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1e293b]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#e2e8f0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-[#0f766e] text-white shadow-sm">
              <Activity className="size-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-[#0f172a] sm:text-base">
                Student Retention &amp; Dropout Risk Analytics
              </h1>
              <p className="text-[11px] text-[#64748b]">College Project Prototype • Academic Success Analytics</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
            className="h-8 gap-1.5 border-[#cbd5e1] text-xs text-[#334155]"
          >
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh Data</span>
          </Button>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl overflow-x-auto px-4 sm:px-6">
          <nav className="flex space-x-1 py-1" aria-label="Tabs">
            {navigation.map((item) => {
              const Icon = item.icon
              const active = currentPage === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id)}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#0f766e] text-white shadow-xs"
                      : "text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
                  }`}
                >
                  <Icon className="size-3.5" />
                  {item.id}
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-5">
          <EducationalBanner />
        </div>

        {currentPage === "Overview" && (
          <Overview students={demoStudents} onNavigate={setCurrentPage} loading={loading} />
        )}
        {currentPage === "Students" && <StudentTable students={demoStudents} />}
        {currentPage === "Analytics" && <RetentionCharts students={demoStudents} />}
        {currentPage === "Model Evaluation" && <ModelEvaluation />}
        {currentPage === "About" && <AboutSection />}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-[#e2e8f0] bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-center text-xs text-[#64748b] sm:flex-row sm:px-6 sm:text-left">
          <p>© Educational Learning Project • Fictional Synthetic Dataset Only</p>
          <p>Prompting care and human advising, not automated decisions.</p>
        </div>
      </footer>
    </div>
  )
}
