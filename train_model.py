"""
Student Retention and Dropout Risk Analytics - Model Training & Evaluation
==========================================================================
Trains a Logistic Regression classification model using the prepared scikit-learn
pipeline to predict student outcome: 'Dropout', 'Enrolled', or 'Graduate'.

Evaluates performance on the held-out test set with:
- Confusion Matrix
- Precision, Recall, and F1-score (per-class & macro/weighted)
- Plain-language explanation of Missed Cases vs. False Alarms
- Clear disclaimer on synthetic data boundaries and ethical use
"""

import json
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


def train_and_evaluate_model(csv_file="student_retention_synthetic.csv", random_state=42):
    csv_path = Path(csv_file)
    if not csv_path.exists():
        if Path("student_retention_cleaned.csv").exists():
            csv_path = Path("student_retention_cleaned.csv")
        else:
            raise FileNotFoundError(f"Cannot find dataset at '{csv_file}'")

    print("=" * 80)
    print("STEP 1: PREPARING PIPELINE & SPLITTING DATA")
    print("=" * 80)
    df = pd.read_csv(csv_path)

    numeric_features = [
        "attendance_rate",
        "previous_grade",
        "credits_earned",
        "credits_attempted",
        "failed_courses",
        "assignment_completion",
    ]
    categorical_features = ["study_support", "financial_stress"]
    feature_cols = numeric_features + categorical_features
    target_col = "outcome"

    X = df[feature_cols].copy()
    y = df[target_col].copy()

    # Split first: 80% train (240), 20% test (60), stratified
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=random_state, stratify=y
    )

    # Scikit-learn Pipeline combining preprocessor + Logistic Regression
    preprocessor = ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), numeric_features),
            (
                "cat",
                OneHotEncoder(drop="if_binary", sparse_output=False, handle_unknown="ignore"),
                categorical_features,
            ),
        ],
        remainder="drop",
    )

    clf_pipeline = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            (
                "classifier",
                LogisticRegression(
                    multi_class="multinomial",
                    max_iter=1000,
                    random_state=random_state,
                ),
            ),
        ]
    )

    print("Training Logistic Regression model on 240 training records...")
    clf_pipeline.fit(X_train, y_train)
    print("Model training complete.\n")

    # -------------------------------------------------------------------------
    # STEP 2: EVALUATION ON HELD-OUT TEST DATA
    # -------------------------------------------------------------------------
    print("=" * 80)
    print("STEP 2: EVALUATION ON HELD-OUT TEST DATA (60 Unseen Records)")
    print("=" * 80)

    y_pred = clf_pipeline.predict(X_test)
    classes = ["Dropout", "Enrolled", "Graduate"]

    # 1. Confusion Matrix
    cm = confusion_matrix(y_test, y_pred, labels=classes)
    cm_df = pd.DataFrame(
        cm,
        index=[f"Actual {c}" for c in classes],
        columns=[f"Pred {c}" for c in classes],
    )

    print("1. CONFUSION MATRIX:")
    print("   Rows = Ground Truth / Actual Outcome | Columns = Model Prediction")
    print(cm_df.to_string())
    print()

    # 2. Detailed Classification Report
    report = classification_report(y_test, y_pred, labels=classes, output_dict=True)
    report_df = pd.DataFrame(report).transpose().round(3)

    print("2. PRECISION, RECALL, AND F1 SCORE:")
    print(report_df.loc[classes + ["macro avg", "weighted avg"]].to_string())
    print(f"\nOverall Test Accuracy: {report['accuracy'] * 100:.1f}%\n")

    # -------------------------------------------------------------------------
    # STEP 3: PLAIN LANGUAGE METRICS EXPLANATION
    # -------------------------------------------------------------------------
    print("=" * 80)
    print("STEP 3: WHAT EACH MEASURE MEANS IN THIS PROJECT")
    print("=" * 80)

    dp_precision = report["Dropout"]["precision"]
    dp_recall = report["Dropout"]["recall"]
    dp_f1 = report["Dropout"]["f1-score"]

    print("Why We Must NOT Rely on Accuracy Alone:")
    print("  * In retention analytics, the majority of students (~60%) are Enrolled.")
    print("  * A naive baseline model that blindly predicts 'Enrolled' for everyone would")
    print("    achieve ~60% accuracy while failing to identify a single student at risk.")
    print("  * Looking at precision, recall, and F1-score for each category is essential.\n")

    print(f"FOCUS ON DROPOUT RISK (Target of Interest):")
    print(f"  * Recall for Dropout: {dp_recall * 100:.1f}%")
    print("    - Meaning: Out of all students who ACTUALLY dropped out, how many did the model catch?")
    print("    - Low recall leads to MISSED CASES (False Negatives): a struggling student who needed")
    print("      early tutoring or financial guidance receives no outreach.")
    print(f"  * Precision for Dropout: {dp_precision * 100:.1f}%")
    print("    - Meaning: When the model predicts a student will drop out, how often is it right?")
    print("    - Low precision leads to FALSE ALARMS (False Positives): an enrolled or graduating student")
    print("      is incorrectly flagged as at-risk.")
    print(f"  * F1-Score for Dropout: {dp_f1:.3f}")
    print("    - Meaning: The harmonic mean balancing precision and recall. It ensures high performance")
    print("      is not achieved by simply guessing 'Dropout' too often or too rarely.\n")

    # -------------------------------------------------------------------------
    # STEP 4: SAVE EVALUATION RESULTS TO JSON FOR BACKEND API
    # -------------------------------------------------------------------------
    results_json_path = Path("model_evaluation_results.json")
    results_payload = {
        "status": "success",
        "model": "LogisticRegression(multi_class='multinomial')",
        "test_sample_size": len(X_test),
        "train_sample_size": len(X_train),
        "fictional_notice": "100% synthetic learning data. Not for real student decisions.",
        "confusion_matrix": [
            {
                "actual": "Dropout",
                "predDropout": int(cm[0, 0]),
                "predEnrolled": int(cm[0, 1]),
                "predGraduate": int(cm[0, 2]),
                "total": int(cm[0].sum()),
            },
            {
                "actual": "Enrolled",
                "predDropout": int(cm[1, 0]),
                "predEnrolled": int(cm[1, 1]),
                "predGraduate": int(cm[1, 2]),
                "total": int(cm[1].sum()),
            },
            {
                "actual": "Graduate",
                "predDropout": int(cm[2, 0]),
                "predEnrolled": int(cm[2, 1]),
                "predGraduate": int(cm[2, 2]),
                "total": int(cm[2].sum()),
            },
        ],
        "metrics": {
            "dropout": {
                "precision": round(float(report["Dropout"]["precision"]), 3),
                "recall": round(float(report["Dropout"]["recall"]), 3),
                "f1": round(float(report["Dropout"]["f1-score"]), 3),
                "support": int(report["Dropout"]["support"]),
            },
            "enrolled": {
                "precision": round(float(report["Enrolled"]["precision"]), 3),
                "recall": round(float(report["Enrolled"]["recall"]), 3),
                "f1": round(float(report["Enrolled"]["f1-score"]), 3),
                "support": int(report["Enrolled"]["support"]),
            },
            "graduate": {
                "precision": round(float(report["Graduate"]["precision"]), 3),
                "recall": round(float(report["Graduate"]["recall"]), 3),
                "f1": round(float(report["Graduate"]["f1-score"]), 3),
                "support": int(report["Graduate"]["support"]),
            },
            "overall": {
                "accuracy": round(float(report["accuracy"]), 3),
                "macroF1": round(float(report["macro avg"]["f1-score"]), 3),
                "weightedF1": round(float(report["weighted avg"]["f1-score"]), 3),
                "total": int(report["macro avg"]["support"]),
            },
        },
        # Indices align with classes = ["Dropout", "Enrolled", "Graduate"]:
        # missed_cases = actual Dropout predicted as Enrolled/Graduate (FN)
        # false_alarms = actual Enrolled/Graduate predicted as Dropout (FP)
        "missed_cases": int(cm[0, 1] + cm[0, 2]),
        "false_alarms": int(cm[1, 0] + cm[2, 0]),
    }

    with open(results_json_path, "w", encoding="utf-8") as f:
        json.dump(results_payload, f, indent=2)
    print(f"Saved evaluation results to '{results_json_path.resolve()}'\n")

    # -------------------------------------------------------------------------
    # STEP 5: ETHICAL USAGE & SYNTHETIC DATA LIMITATIONS
    # -------------------------------------------------------------------------
    print("=" * 80)
    print("STEP 5: EDUCATIONAL BOUNDARIES & RESPONSIBLE USE")
    print("=" * 80)
    print("  1. Fictional Coding Demonstration Only:")
    print("     This model was trained exclusively on 300 fictional synthetic records.")
    print("     The resulting scores reflect patterns intentionally programmed into synthetic data.")
    print("     They DO NOT indicate how a logistic regression model would perform on real college data.")
    print()
    print("  2. Predictions Must NOT Be Used to Make Decisions About Real Students:")
    print("     Algorithmic predictions in education carry high ethical stakes. Model outputs")
    print("     must never automate punitive actions, deny academic enrollment, or revoke aid.")
    print("     In real institutions, predictive analytics are only responsible when used by human")
    print("     advisors as a preliminary signal to invite students to supportive conversations.")
    print("=" * 80)

    return clf_pipeline, cm_df, report_df


if __name__ == "__main__":
    train_and_evaluate_model()
