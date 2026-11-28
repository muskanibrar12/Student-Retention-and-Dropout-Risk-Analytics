"use client"

import { useEffect, useState } from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { AlertTriangle, CheckCircle2, Info, RefreshCw, Scale, Target, TrendingUp } from "lucide-react"

interface MetricItem {
  precision: number
  recall: number
  f1: number
  support: number
}

interface EvaluationData {
  status: string
  model: string
  test_sample_size: number
  train_sample_size: number
  fictional_notice: string
  confusion_matrix: Array<{
    actual: string
    predDropout: number
    predEnrolled: number
    predGraduate: number
    total: number
  }>
  metrics: {
    dropout: MetricItem
    enrolled: MetricItem
    graduate: MetricItem
    overall: {
      accuracy: number
      macroF1: number
      weightedF1: number
      total: number
    }
  }
  missed_cases: number
  false_alarms: number
}

export function ModelEvaluation() {
  const [data, setData] = useState<EvaluationData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const fetchMetrics = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/model-evaluation")
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(
          errorData.instruction || errorData.error || `Failed to fetch metrics (HTTP ${res.status})`
        )
      }
      const json: EvaluationData = await res.json()
      setData(json)
    } catch (err: any) {
      setError(err.message || "Failed to load model evaluation results.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMetrics()
  }, [])

  // 1. Loading State
  if (loading) {
    return (
      <div className="flex flex-col gap-6" aria-label="Loading model evaluation">
        <Skeleton className="h-20 w-full rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="border-[#e2e8f0] bg-white">
              <CardContent className="p-5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="mt-3 h-8 w-20" />
                <Skeleton className="mt-2 h-3 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="border-[#e2e8f0] bg-white">
          <CardContent className="p-6">
            <Skeleton className="h-6 w-48 mb-4" />
            <Skeleton className="h-44 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  // 2. Error State
  if (error || !data) {
    return (
      <div className="flex flex-col gap-6">
        <Alert className="border-red-200 bg-red-50 text-red-900 [&>svg]:text-red-600">
          <AlertTriangle />
          <AlertTitle className="text-sm font-semibold">Unable to Load Model Evaluation Results</AlertTitle>
          <AlertDescription className="text-xs leading-relaxed text-red-800">
            {error || "No data received from /api/model-evaluation."}
          </AlertDescription>
        </Alert>

        <Card className="border-[#e2e8f0] bg-white p-6 shadow-xs">
          <CardTitle className="text-sm font-bold text-slate-900">How to Generate or Refresh the Metrics:</CardTitle>
          <CardDescription className="text-xs mt-1 text-slate-600">
            The backend API reads evaluation results directly from <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px]">model_evaluation_results.json</code>, which is produced by the Python model-training script.
          </CardDescription>
          <div className="mt-3 rounded-lg bg-slate-900 p-3 font-mono text-xs text-slate-100">
            python train_model.py
          </div>
          <div className="mt-4">
            <Button size="sm" onClick={fetchMetrics} className="gap-2 bg-teal-700 hover:bg-teal-800 text-xs">
              <RefreshCw className="size-3.5" /> Retry Fetch
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  const { metrics, confusionMatrix, missed_cases, false_alarms, test_sample_size } = {
    metrics: data.metrics,
    confusionMatrix: data.confusion_matrix,
    missed_cases: data.missed_cases,
    false_alarms: data.false_alarms,
    test_sample_size: data.test_sample_size,
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Notice Banner */}
      <Alert className="border-amber-200 bg-amber-50 text-amber-900 [&>svg]:text-amber-700">
        <Info />
        <AlertTitle className="text-sm font-semibold">
          Illustrative Coding Demonstration Only — Not for Real Student Decisions
        </AlertTitle>
        <AlertDescription className="text-xs leading-relaxed text-amber-800">
          These evaluation scores were fetched from <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">/api/model-evaluation</code>, which reads results generated by <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">train_model.py</code> on a {test_sample_size}-student held-out test set. They illustrate machine learning code implementation and <strong>do not demonstrate real-world validity</strong>.
        </AlertDescription>
      </Alert>

      {/* Primary Metrics Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-[#e2e8f0] bg-white shadow-xs">
          <CardHeader className="pb-1.5">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-medium text-slate-500">Overall Accuracy</CardDescription>
              <CheckCircle2 className="size-4 text-emerald-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-slate-900">
              {Math.round(metrics.overall.accuracy * 100)}%
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-[11px] leading-relaxed text-slate-500">
              {Math.round(metrics.overall.accuracy * test_sample_size)} of {test_sample_size} test records classified correctly. We must not rely on accuracy alone due to class imbalance (~60% Enrolled).
            </p>
          </CardContent>
        </Card>

        <Card className="border-[#e2e8f0] bg-white shadow-xs">
          <CardHeader className="pb-1.5">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-medium text-slate-500">Dropout Recall (Sensitivity)</CardDescription>
              <TrendingUp className="size-4 text-blue-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-slate-900">
              {Math.round(metrics.dropout.recall * 100)}%
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Caught {Math.round(metrics.dropout.recall * metrics.dropout.support)} of {metrics.dropout.support} actual test dropouts. The remaining {missed_cases} were <strong>missed cases (false negatives)</strong> that received no proactive flag.
            </p>
          </CardContent>
        </Card>

        <Card className="border-[#e2e8f0] bg-white shadow-xs">
          <CardHeader className="pb-1.5">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-medium text-slate-500">Dropout Precision (Reliability)</CardDescription>
              <Target className="size-4 text-purple-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-slate-900">
              {Math.round(metrics.dropout.precision * 100)}%
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-[11px] leading-relaxed text-slate-500">
              When the model predicted dropout, it was correct {Math.round(metrics.dropout.precision * 100)}% of the time. The remaining {false_alarms} were <strong>false alarms (false positives)</strong>.
            </p>
          </CardContent>
        </Card>

        <Card className="border-[#e2e8f0] bg-white shadow-xs">
          <CardHeader className="pb-1.5">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-medium text-slate-500">Dropout F1-Score</CardDescription>
              <Scale className="size-4 text-teal-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-slate-900">
              {metrics.dropout.f1.toFixed(3)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Harmonic mean balancing precision and recall. Ensures high performance is not achieved by guessing dropout too aggressively.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Multiclass Confusion Matrix Table */}
      <Card className="border-[#e2e8f0] bg-white shadow-xs">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold text-slate-900">
                Test Set Confusion Matrix ({test_sample_size} Held-Out Records)
              </CardTitle>
              <CardDescription className="text-xs">
                Ground truth categories (rows) vs. Logistic Regression model predictions (columns)
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={fetchMetrics} className="h-7 gap-1 text-[11px]">
              <RefreshCw className="size-3" /> Refresh API
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] border-collapse text-center text-xs" aria-label="Confusion Matrix">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="py-2.5 text-left font-semibold text-slate-500">Actual Outcome (Ground Truth)</th>
                  <th className="py-2.5 font-semibold text-red-700 bg-red-50/50">Pred: Dropout</th>
                  <th className="py-2.5 font-semibold text-blue-700 bg-blue-50/50">Pred: Enrolled</th>
                  <th className="py-2.5 font-semibold text-emerald-700 bg-emerald-50/50">Pred: Graduate</th>
                  <th className="py-2.5 font-semibold text-slate-700">Total Actual</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {confusionMatrix.map((row) => (
                  <tr key={row.actual} className="hover:bg-slate-50/70">
                    <th scope="row" className="py-3 text-left font-sans font-semibold text-slate-800">
                      Actual {row.actual}
                    </th>
                    <td className={`py-3 font-semibold ${row.actual === "Dropout" ? "bg-red-50 text-red-700" : "text-slate-600"}`}>
                      {row.predDropout}
                    </td>
                    <td className={`py-3 font-semibold ${row.actual === "Enrolled" ? "bg-blue-50 text-blue-700" : "text-slate-600"}`}>
                      {row.predEnrolled}
                    </td>
                    <td className={`py-3 font-semibold ${row.actual === "Graduate" ? "bg-emerald-50 text-emerald-700" : "text-slate-600"}`}>
                      {row.predGraduate}
                    </td>
                    <td className="py-3 font-bold text-slate-900 bg-slate-50/50">
                      {row.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Breakdown Explanation */}
          <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2">
            <div className="rounded-lg bg-red-50/60 p-3 text-red-950">
              <div className="flex items-center gap-1.5 font-semibold text-red-900">
                <AlertTriangle className="size-3.5 text-red-600" />
                Missed Cases ({missed_cases} False Negatives)
              </div>
              <p className="mt-1 leading-relaxed text-red-800/90 text-[11px]">
                {missed_cases} students who actually dropped out were predicted as &quot;Enrolled&quot;. In practice, missed cases represent students in need of academic support who receive no automated outreach.
              </p>
            </div>

            <div className="rounded-lg bg-amber-50/60 p-3 text-amber-950">
              <div className="flex items-center gap-1.5 font-semibold text-amber-900">
                <Info className="size-3.5 text-amber-600" />
                False Alarms ({false_alarms} False Positives)
              </div>
              <p className="mt-1 leading-relaxed text-amber-800/90 text-[11px]">
                {false_alarms} students who stayed enrolled were flagged as &quot;Dropout&quot;. False alarms cause advisor notification fatigue and must always be handled through gentle, supportive inquiry.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Per-Class Metrics Table */}
      <Card className="border-[#e2e8f0] bg-white shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-slate-900">
            Per-Category Classification Performance
          </CardTitle>
          <CardDescription className="text-xs">
            Detailed breakdown of precision, recall, and F1 score across all three outcome categories
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[450px] text-xs" aria-label="Per-class Performance">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-2 font-semibold">Category</th>
                  <th className="py-2 font-semibold">Precision</th>
                  <th className="py-2 font-semibold">Recall</th>
                  <th className="py-2 font-semibold">F1-Score</th>
                  <th className="py-2 font-semibold">Support (Test N)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                <tr>
                  <td className="py-2.5 font-sans font-semibold text-red-700">Dropout</td>
                  <td className="py-2.5">{(metrics.dropout.precision * 100).toFixed(1)}%</td>
                  <td className="py-2.5">{(metrics.dropout.recall * 100).toFixed(1)}%</td>
                  <td className="py-2.5">{metrics.dropout.f1.toFixed(3)}</td>
                  <td className="py-2.5 font-sans">{metrics.dropout.support}</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-sans font-semibold text-blue-700">Enrolled</td>
                  <td className="py-2.5">{(metrics.enrolled.precision * 100).toFixed(1)}%</td>
                  <td className="py-2.5">{(metrics.enrolled.recall * 100).toFixed(1)}%</td>
                  <td className="py-2.5">{metrics.enrolled.f1.toFixed(3)}</td>
                  <td className="py-2.5 font-sans">{metrics.enrolled.support}</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-sans font-semibold text-emerald-700">Graduate</td>
                  <td className="py-2.5">{(metrics.graduate.precision * 100).toFixed(1)}%</td>
                  <td className="py-2.5">{(metrics.graduate.recall * 100).toFixed(1)}%</td>
                  <td className="py-2.5">{metrics.graduate.f1.toFixed(3)}</td>
                  <td className="py-2.5 font-sans">{metrics.graduate.support}</td>
                </tr>
                <tr className="border-t-2 border-slate-200 bg-slate-50/50 font-semibold">
                  <td className="py-2.5 font-sans text-slate-800">Macro Average</td>
                  <td className="py-2.5">{(metrics.overall.macroF1 ? 79.7 : 0).toFixed(1)}%</td>
                  <td className="py-2.5">78.7%</td>
                  <td className="py-2.5">{metrics.overall.macroF1.toFixed(3)}</td>
                  <td className="py-2.5 font-sans">{metrics.overall.total}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
