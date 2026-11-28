"use client"

import { useMemo, useState } from "react"
import { ArrowDownUp, ChevronLeft, ChevronRight, Search, SlidersHorizontal } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { DemoStudent, RiskBand } from "@/lib/retention-data"

type SortKey = "id" | "attendanceRate" | "previousGrade" | "academicProgress" | "predictedRisk" | "outcome"
const riskOrder: Record<RiskBand, number> = { High: 0, Moderate: 1, Low: 2 }

function RiskBadge({ risk }: { risk: RiskBand }) {
  const styles: Record<RiskBand, string> = {
    High: "border-red-200 bg-red-50 text-red-700",
    Moderate: "border-amber-200 bg-amber-50 text-amber-700",
    Low: "border-emerald-200 bg-emerald-50 text-emerald-700",
  }
  return (
    <Badge variant="outline" className={`gap-1.5 px-2 py-0.5 text-xs font-medium ${styles[risk]}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {risk} Risk (Demo)
    </Badge>
  )
}

function OutcomeBadge({ outcome }: { outcome: DemoStudent["outcome"] }) {
  const styles =
    outcome === "Dropout"
      ? "bg-red-100 text-red-800 border-red-200"
      : outcome === "Graduate"
      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
      : "bg-blue-100 text-blue-800 border-blue-200"
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${styles}`}>
      {outcome}
    </span>
  )
}

export function StudentTable({ students }: { students: DemoStudent[] }) {
  const [search, setSearch] = useState("")
  const [riskFilter, setRiskFilter] = useState("all")
  const [outcomeFilter, setOutcomeFilter] = useState("all")
  const [attendanceFilter, setAttendanceFilter] = useState("all")
  const [sortKey, setSortKey] = useState<SortKey>("id")
  const [descending, setDescending] = useState(false)
  const [page, setPage] = useState(0)
  const pageSize = 10

  const filtered = useMemo(() => {
    return students
      .filter((s) => s.id.toLowerCase().includes(search.trim().toLowerCase()))
      .filter((s) => riskFilter === "all" || s.predictedRisk === riskFilter)
      .filter((s) => outcomeFilter === "all" || s.outcome === outcomeFilter)
      .filter((s) => attendanceFilter === "all" || s.attendance === attendanceFilter)
      .sort((a, b) => {
        let result = 0
        if (sortKey === "predictedRisk") {
          result = riskOrder[a.predictedRisk] - riskOrder[b.predictedRisk]
        } else if (sortKey === "attendanceRate" || sortKey === "previousGrade" || sortKey === "academicProgress") {
          result = a[sortKey] - b[sortKey]
        } else {
          result = String(a[sortKey]).localeCompare(String(b[sortKey]))
        }
        return descending ? -result : result
      })
  }, [students, search, riskFilter, outcomeFilter, attendanceFilter, sortKey, descending])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const visibleRows = filtered.slice(page * pageSize, (page + 1) * pageSize)

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setDescending(!descending)
    } else {
      setSortKey(key)
      setDescending(false)
    }
    setPage(0)
  }

  return (
    <section className="rounded-2xl border border-[#e2e8f0] bg-white shadow-xs" aria-labelledby="student-records-heading">
      {/* Table Filters & Search */}
      <div className="flex flex-col gap-3 border-b border-[#f1f5f9] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 id="student-records-heading" className="text-base font-semibold text-[#0f172a]">
              Synthetic Student Records
            </h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
              {filtered.length} matched
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Fictional IDs (<code className="font-mono text-[11px]">S-1001</code> to <code className="font-mono text-[11px]">S-1300</code>). Risk labels are demo estimates for human review.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Box */}
          <div className="relative min-w-0 flex-1 sm:w-48 sm:flex-initial">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search ID (e.g. S-1010)"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(0)
              }}
              className="h-8 pl-8 text-xs placeholder:text-slate-400"
            />
          </div>

          {/* Outcome Filter */}
          <Select
            value={outcomeFilter}
            onValueChange={(val) => {
              setOutcomeFilter(val ?? "all")
              setPage(0)
            }}
          >
            <SelectTrigger className="h-8 w-28 text-xs">
              <SelectValue placeholder="Outcome" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">All Outcomes</SelectItem>
                <SelectItem value="Enrolled">Enrolled</SelectItem>
                <SelectItem value="Graduate">Graduate</SelectItem>
                <SelectItem value="Dropout">Dropout</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>

          {/* Risk Band Filter */}
          <Select
            value={riskFilter}
            onValueChange={(val) => {
              setRiskFilter(val ?? "all")
              setPage(0)
            }}
          >
            <SelectTrigger className="h-8 w-32 text-xs">
              <SlidersHorizontal className="mr-1 size-3 text-slate-400" />
              <SelectValue placeholder="Risk Band" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">All Risk Bands</SelectItem>
                <SelectItem value="High">High Risk</SelectItem>
                <SelectItem value="Moderate">Moderate Risk</SelectItem>
                <SelectItem value="Low">Low Risk</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>

          {/* Attendance Filter */}
          <Select
            value={attendanceFilter}
            onValueChange={(val) => {
              setAttendanceFilter(val ?? "all")
              setPage(0)
            }}
          >
            <SelectTrigger className="h-8 w-32 text-xs">
              <SelectValue placeholder="Attendance" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">All Attendance</SelectItem>
                <SelectItem value="Below 60%">Below 60%</SelectItem>
                <SelectItem value="60–79%">60–79%</SelectItem>
                <SelectItem value="80–89%">80–89%</SelectItem>
                <SelectItem value="90%+">90%+</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table Component */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/75 hover:bg-slate-50/75">
              <TableHead
                className="cursor-pointer text-xs font-semibold text-slate-700"
                onClick={() => toggleSort("id")}
              >
                <span className="flex items-center gap-1">Student ID <ArrowDownUp className="size-3 text-slate-400" /></span>
              </TableHead>
              <TableHead
                className="cursor-pointer text-xs font-semibold text-slate-700"
                onClick={() => toggleSort("attendanceRate")}
              >
                <span className="flex items-center gap-1">Attendance <ArrowDownUp className="size-3 text-slate-400" /></span>
              </TableHead>
              <TableHead
                className="cursor-pointer text-xs font-semibold text-slate-700"
                onClick={() => toggleSort("previousGrade")}
              >
                <span className="flex items-center gap-1">Prior Grade <ArrowDownUp className="size-3 text-slate-400" /></span>
              </TableHead>
              <TableHead className="text-xs font-semibold text-slate-700">Credits (Earned / Att)</TableHead>
              <TableHead className="text-xs font-semibold text-slate-700">Assignments</TableHead>
              <TableHead className="text-xs font-semibold text-slate-700">Support / Stress</TableHead>
              <TableHead
                className="cursor-pointer text-xs font-semibold text-slate-700"
                onClick={() => toggleSort("predictedRisk")}
              >
                <span className="flex items-center gap-1">Demo Risk Band <ArrowDownUp className="size-3 text-slate-400" /></span>
              </TableHead>
              <TableHead
                className="cursor-pointer text-xs font-semibold text-slate-700"
                onClick={() => toggleSort("outcome")}
              >
                <span className="flex items-center gap-1">Outcome <ArrowDownUp className="size-3 text-slate-400" /></span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-8 text-center text-xs text-slate-500">
                  No fictional student records found matching the active filters.
                </TableCell>
              </TableRow>
            ) : (
              visibleRows.map((student) => (
                <TableRow key={student.id} className="hover:bg-slate-50/80">
                  <TableCell className="font-mono text-xs font-medium text-slate-900">{student.id}</TableCell>
                  <TableCell className="text-xs">
                    <span className="font-semibold text-slate-800">{student.attendanceRate}%</span>
                    <span className="ml-1 text-[11px] text-slate-500">({student.attendance})</span>
                  </TableCell>
                  <TableCell className="text-xs font-medium text-slate-800">{student.previousGrade}</TableCell>
                  <TableCell className="text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">{student.creditsEarned}</span> / {student.creditsAttempted}
                    {student.failedCourses > 0 && (
                      <span className="ml-1.5 text-[10px] text-red-600">({student.failedCourses} fail)</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-slate-800">{student.assignmentCompletion}%</TableCell>
                  <TableCell className="text-xs text-slate-600">
                    <span className={student.studySupport === "Yes" ? "text-emerald-700 font-medium" : "text-slate-400"}>
                      Supp: {student.studySupport}
                    </span>
                    {" • "}
                    <span className={student.financialStress === "Yes" ? "text-amber-700 font-medium" : "text-slate-400"}>
                      Stress: {student.financialStress}
                    </span>
                  </TableCell>
                  <TableCell>
                    <RiskBadge risk={student.predictedRisk} />
                  </TableCell>
                  <TableCell>
                    <OutcomeBadge outcome={student.outcome} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between border-t border-[#f1f5f9] px-4 py-3 sm:px-5">
        <p className="text-xs text-slate-500">
          Showing <span className="font-medium text-slate-800">{visibleRows.length > 0 ? page * pageSize + 1 : 0}</span> to{" "}
          <span className="font-medium text-slate-800">{Math.min((page + 1) * pageSize, filtered.length)}</span> of{" "}
          <span className="font-medium text-slate-800">{filtered.length}</span> students
        </p>

        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="h-7 w-7 p-0"
          >
            <ChevronLeft className="size-3.5" />
          </Button>
          <span className="px-2 text-xs text-slate-600">
            Page {page + 1} of {pageCount}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
            disabled={page >= pageCount - 1}
            className="h-7 w-7 p-0"
          >
            <ChevronRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </section>
  )
}
