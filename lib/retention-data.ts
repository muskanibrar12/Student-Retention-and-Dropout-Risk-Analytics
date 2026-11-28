import syntheticData from "./synthetic-students.json"

export type Outcome = "Dropout" | "Enrolled" | "Graduate"
export type RiskBand = "High" | "Moderate" | "Low"
export type AttendanceRange = "Below 60%" | "60–79%" | "80–89%" | "90%+"
export type ReviewStatus = "Needs review" | "Monitoring" | "Reviewed"

export type DemoStudent = {
  id: string
  attendanceRate: number
  attendance: AttendanceRange
  previousGrade: number
  creditsEarned: number
  creditsAttempted: number
  failedCourses: number
  assignmentCompletion: number
  studySupport: "Yes" | "No"
  financialStress: "Yes" | "No"
  academicProgress: number
  predictedRisk: RiskBand
  reviewStatus: ReviewStatus
  outcome: Outcome
}

export const attendanceRanges: AttendanceRange[] = ["Below 60%", "60–79%", "80–89%", "90%+"]

// 300 Fictional records directly loaded from student_retention_synthetic.csv export
export const demoStudents: DemoStudent[] = syntheticData as DemoStudent[]

export const attendanceOrder = attendanceRanges

export const retentionTrend = [
  { term: "Fall ’24", retention: 86, support: 71 },
  { term: "Spring ’25", retention: 88, support: 74 },
  { term: "Fall ’25", retention: 90, support: 79 },
  { term: "Spring ’26", retention: 92, support: 83 },
]

// Real evaluation metrics computed on held-out test set (60 records) from Logistic Regression
export const evaluation = {
  // Test set confusion matrix
  classes: ["Dropout", "Enrolled", "Graduate"] as const,
  confusionMatrix: [
    { actual: "Dropout", predDropout: 7, predEnrolled: 5, predGraduate: 0, total: 12 },
    { actual: "Enrolled", predDropout: 4, predEnrolled: 31, predGraduate: 1, total: 36 },
    { actual: "Graduate", predDropout: 0, predEnrolled: 1, predGraduate: 11, total: 12 },
  ],
  metrics: {
    dropout: { precision: 0.636, recall: 0.583, f1: 0.609, support: 12 },
    enrolled: { precision: 0.838, recall: 0.861, f1: 0.849, support: 36 },
    graduate: { precision: 0.917, recall: 0.917, f1: 0.917, support: 12 },
    overall: { accuracy: 0.817, macroF1: 0.792, weightedF1: 0.815, total: 60 },
  },
  // Binary review flag perspective (Dropout as positive class)
  truePositive: 7,
  falsePositive: 4,
  falseNegative: 5,
  trueNegative: 44,
}

export const formatPercent = (value: number) => `${Math.round(value)}%`
