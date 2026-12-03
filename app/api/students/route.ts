import fs from "fs"
import path from "path"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const csvPath = path.join(process.cwd(), "student_retention_synthetic.csv")
    if (!fs.existsSync(csvPath)) {
      return NextResponse.json({ error: "CSV file not found" }, { status: 404 })
    }

    const fileContent = fs.readFileSync(csvPath, "utf-8")
    const lines = fileContent
      .trim()
      .split(/\r?\n/)
      .filter((line) => line.trim().length > 0)

    if (lines.length === 0) {
      return NextResponse.json({ error: "CSV file is empty" }, { status: 404 })
    }

    const headers = lines[0].split(",").map((h) => h.trim())

    // Parse each CSV row into typed fields matching the synthetic dataset schema
    const records = lines.slice(1).map((line) => {
      const values = line.split(",")
      const record: Record<string, string | number> = {}
      headers.forEach((h, i) => {
        const val = (values[i] ?? "").trim()
        if (h === "student_id" || h === "study_support" || h === "financial_stress" || h === "outcome") {
          record[h] = val
        } else if (h === "failed_courses" || h === "credits_earned" || h === "credits_attempted") {
          record[h] = parseInt(val, 10)
        } else {
          record[h] = parseFloat(val)
        }
      })
      return record
    })

    return NextResponse.json({
      status: "success",
      count: records.length,
      fictionalNotice: "100% synthetic learning data. Zero PII.",
      data: records,
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to read CSV" }, { status: 500 })
  }
}
