"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  attendanceOrder,
  demoStudents,
  type DemoStudent,
} from "@/lib/retention-data"

const outcomeColors: Record<string, string> = {
  Dropout: "#ef4444",
  Enrolled: "#3b82f6",
  Graduate: "#10b981",
}

const chartConfig = {
  Dropout: { label: "Dropout", color: "#ef4444" },
  Enrolled: { label: "Enrolled", color: "#3b82f6" },
  Graduate: { label: "Graduate", color: "#10b981" },
  attendanceRate: { label: "Avg Attendance (%)", color: "#0f766e" },
  academicProgress: { label: "Academic Progress", color: "#6366f1" },
} satisfies ChartConfig

export function RetentionCharts({ students = demoStudents }: { students?: DemoStudent[] }) {
  // 1. Outcome Breakdown
  const outcomes = [
    { name: "Enrolled", count: students.filter((s) => s.outcome === "Enrolled").length, fill: outcomeColors.Enrolled },
    { name: "Graduate", count: students.filter((s) => s.outcome === "Graduate").length, fill: outcomeColors.Graduate },
    { name: "Dropout", count: students.filter((s) => s.outcome === "Dropout").length, fill: outcomeColors.Dropout },
  ]

  // 2. Average Attendance & Previous Grade by Outcome
  const attendanceByOutcome = (["Enrolled", "Graduate", "Dropout"] as const).map((outcome) => {
    const group = students.filter((s) => s.outcome === outcome)
    const avgAtt = group.length ? group.reduce((acc, s) => acc + s.attendanceRate, 0) / group.length : 0
    const avgGrade = group.length ? group.reduce((acc, s) => acc + s.previousGrade, 0) / group.length : 0
    return {
      outcome,
      avgAttendance: Math.round(avgAtt * 10) / 10,
      avgGrade: Math.round(avgGrade * 10) / 10,
      studentCount: group.length,
      fill: outcomeColors[outcome],
    }
  })

  // 3. Academic Progress by Cohort Status
  const academicProgressData = (["Enrolled", "Graduate", "Dropout"] as const).map((outcome) => {
    const group = students.filter((s) => s.outcome === outcome)
    const avgProgress = group.length ? group.reduce((acc, s) => acc + s.academicProgress, 0) / group.length : 0
    const avgEarned = group.length ? group.reduce((acc, s) => acc + s.creditsEarned, 0) / group.length : 0
    const avgAttempted = group.length ? group.reduce((acc, s) => acc + s.creditsAttempted, 0) / group.length : 0
    return {
      outcome,
      avgProgress: Math.round(avgProgress * 10) / 10,
      avgEarned: Math.round(avgEarned * 10) / 10,
      avgAttempted: Math.round(avgAttempted * 10) / 10,
    }
  })

  // 4. Attendance Distribution across attendance bands
  const attendanceBands = attendanceOrder.map((range) => {
    const group = students.filter((s) => s.attendance === range)
    const dropouts = group.filter((s) => s.outcome === "Dropout").length
    const enrolled = group.filter((s) => s.outcome === "Enrolled").length
    const graduate = group.filter((s) => s.outcome === "Graduate").length
    return {
      range,
      Total: group.length,
      Dropout: dropouts,
      Enrolled: enrolled,
      Graduate: graduate,
    }
  })

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Chart 1: Outcome Breakdown */}
      <Card className="border-[#e2e8f0] bg-white shadow-xs">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold text-[#0f172a]">Cohort Outcome Breakdown</CardTitle>
              <CardDescription className="text-xs">Distribution of 300 fictional student records</CardDescription>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              {students.length} Total
            </span>
          </div>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="grid items-center gap-4 sm:grid-cols-[1.2fr_0.8fr]">
            <ChartContainer config={chartConfig} className="mx-auto h-[220px] w-full max-w-[240px]">
              <PieChart>
                <Pie
                  data={outcomes}
                  dataKey="count"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  stroke="none"
                >
                  {outcomes.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltipContent hideLabel />} />
              </PieChart>
            </ChartContainer>

            <div className="flex flex-col justify-center space-y-2.5 text-xs">
              {outcomes.map((item) => (
                <div key={item.name} className="flex items-center justify-between rounded-lg bg-slate-50 p-2">
                  <div className="flex items-center gap-2">
                    <span className="size-3 rounded-full" style={{ backgroundColor: item.fill }} />
                    <span className="font-medium text-slate-700">{item.name}</span>
                  </div>
                  <span className="font-semibold text-slate-900">
                    {item.count} ({Math.round((item.count / students.length) * 100)}%)
                  </span>
                </div>
              ))}
              <p className="text-[11px] leading-relaxed text-slate-500">
                Enrolled students form ~60% of the active cohort, with balanced historical dropout and graduation records (~20% each).
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chart 2: Attendance by Outcome */}
      <Card className="border-[#e2e8f0] bg-white shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-[#0f172a]">Average Attendance by Outcome</CardTitle>
          <CardDescription className="text-xs">
            Comparison of mean class attendance (%) across retention outcomes
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceByOutcome} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="outcome" tickLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                <YAxis domain={[0, 100]} tickLine={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                <Tooltip
                  formatter={(val: number) => [`${val}%`, "Mean Attendance"]}
                  contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                />
                <Bar dataKey="avgAttendance" radius={[6, 6, 0, 0]}>
                  {attendanceByOutcome.map((entry) => (
                    <Cell key={entry.outcome} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-center text-[11px] text-slate-500">
            Graduates average 83.3% attendance vs. 76.1% for Enrolled and 63.4% for Dropouts. Noticeable overlap exists within each category.
          </p>
        </CardContent>
      </Card>

      {/* Chart 3: Academic Progress & Credits */}
      <Card className="border-[#e2e8f0] bg-white shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-[#0f172a]">Academic Progress &amp; Credit Earned Pace</CardTitle>
          <CardDescription className="text-xs">
            Average credits attempted vs. successfully earned by outcome category
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={academicProgressData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="outcome" tickLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                <YAxis domain={[0, 120]} tickLine={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                <Tooltip contentStyle={{ borderRadius: "8px", fontSize: "12px" }} />
                <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
                <Bar dataKey="avgAttempted" name="Avg Credits Attempted" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="avgEarned" name="Avg Credits Earned" fill="#0f766e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-center text-[11px] text-slate-500">
            Graduating students earn ~99% of attempted credits, while dropouts experience an widening gap from failed/withdrawn courses.
          </p>
        </CardContent>
      </Card>

      {/* Chart 4: Attendance Bands Breakdown */}
      <Card className="border-[#e2e8f0] bg-white shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-[#0f172a]">Attendance Ranges vs. Outcomes</CardTitle>
          <CardDescription className="text-xs">
            Student counts in each attendance band partitioned by retention status
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceBands} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="range" tickLine={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis tickLine={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                <Tooltip contentStyle={{ borderRadius: "8px", fontSize: "12px" }} />
                <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
                <Bar dataKey="Enrolled" stackId="a" fill="#3b82f6" />
                <Bar dataKey="Graduate" stackId="a" fill="#10b981" />
                <Bar dataKey="Dropout" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-center text-[11px] text-slate-500">
            Lower attendance bands (&lt;60%) concentrate the highest proportion of dropouts, yet some persist.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
