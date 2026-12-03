import fs from "fs"
import path from "path"
import { NextResponse } from "next/server"

// Read fresh evaluation JSON on each request so re-running train_model.py reflects immediately
export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const resultsPath = path.join(process.cwd(), "model_evaluation_results.json")

    if (!fs.existsSync(resultsPath)) {
      return NextResponse.json(
        {
          status: "error",
          error: "Model evaluation results file not found.",
          instruction: "Run 'python train_model.py' to generate 'model_evaluation_results.json'.",
        },
        { status: 404 }
      )
    }

    const fileContent = fs.readFileSync(resultsPath, "utf-8")
    const results = JSON.parse(fileContent)

    return NextResponse.json(
      {
        status: "success",
        source: "model_evaluation_results.json",
        fictional_notice: "100% synthetic learning data. Not for real student decisions.",
        ...results,
      },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        error: "Failed to read or parse model evaluation results.",
      },
      { status: 500 }
    )
  }
}
