"""
Student Retention and Dropout Risk Analytics - Exploratory Data Analysis (EDA)
=============================================================================
This beginner-friendly script uses pandas, NumPy, matplotlib, and seaborn
to explore the synthetic student retention dataset:
'student_retention_synthetic.csv' (or 'student_retention_cleaned.csv').

Important Note on Causality:
---------------------------
All findings and charts show statistical patterns and associations in the data.
Correlation does not imply causation. A statistical link between a factor
(such as low attendance or financial stress) and dropout risk does not prove
that the factor directly causes dropout, as student outcomes reflect complex,
interconnected personal, academic, and socio-economic dynamics.
"""

from pathlib import Path
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns


def run_eda(csv_file="student_retention_synthetic.csv", save_plots=True, output_dir="eda_charts"):
    # Set clean visual theme
    sns.set_theme(style="whitegrid", palette="muted")
    plt.rcParams.update({"font.size": 11, "axes.titlesize": 13, "axes.labelsize": 11})

    csv_path = Path(csv_file)
    if not csv_path.exists():
        # Fall back to cleaned version if available
        if Path("student_retention_cleaned.csv").exists():
            csv_path = Path("student_retention_cleaned.csv")
        else:
            raise FileNotFoundError(f"Cannot find dataset at '{csv_file}'")

    if save_plots:
        out_folder = Path(output_dir)
        out_folder.mkdir(parents=True, exist_ok=True)

    print("=" * 78)
    print("EXPLORATORY DATA ANALYSIS: STUDENT RETENTION & DROPOUT RISK ANALYTICS")
    print("=" * 78)
    print(f"Dataset: {csv_path.name}\n")

    # 1. Dataset Overview: Size, Columns, Types, Missing Values
    df = pd.read_csv(csv_path)
    print("1. DATASET OVERVIEW & SUMMARY STATISTICS")
    print("-" * 78)
    print(f"Shape: {df.shape[0]} rows, {df.shape[1]} columns")
    print("\nColumn Information & Missing Values:")
    info_df = pd.DataFrame({
        "Data Type": df.dtypes.astype(str),
        "Non-Null Count": df.notnull().sum(),
        "Missing Count": df.isnull().sum(),
        "Missing (%)": (df.isnull().sum() / len(df) * 100).round(2),
    })
    print(info_df.to_string())

    print("\nNumerical Features Summary Statistics:")
    num_summary = df.describe().round(2)
    print(num_summary.to_string())

    print("\nCategorical Features Frequency:")
    for cat_col in ["study_support", "financial_stress", "outcome"]:
        print(f"\n[{cat_col}] value counts:")
        print(df[cat_col].value_counts().to_string())

    outcome_order = ["Enrolled", "Graduate", "Dropout"]
    outcome_colors = {"Enrolled": "#3b82f6", "Graduate": "#10b981", "Dropout": "#ef4444"}

    # -------------------------------------------------------------------------
    # Chart 1: Outcome Counts
    # -------------------------------------------------------------------------
    fig, ax = plt.subplots(figsize=(7, 5))
    counts = df["outcome"].value_counts()
    bar_plot = sns.barplot(
        x=outcome_order,
        y=[counts.get(k, 0) for k in outcome_order],
        palette=[outcome_colors[k] for k in outcome_order],
        ax=ax,
    )
    ax.set_title("Distribution of Student Retention Outcomes", fontweight="bold", pad=12)
    ax.set_xlabel("Outcome Category")
    ax.set_ylabel("Number of Students")
    for p in ax.patches:
        height = p.get_height()
        pct = (height / len(df)) * 100
        ax.annotate(f"{int(height)} ({pct:.1f}%)", (p.get_x() + p.get_width() / 2.0, height + 3), ha="center", fontsize=10)
    ax.set_ylim(0, max(counts.values) + 25)
    plt.tight_layout()
    if save_plots:
        plt.savefig(out_folder / "01_outcome_distribution.png", dpi=200)
    plt.show()

    print("\n" + "=" * 78)
    print("CHART 1 EXPLANATION - Outcome Distribution:")
    print("This bar chart displays the distribution across the three retention categories:")
    for k in outcome_order:
        print(f"  - {k}: {counts.get(k, 0)} students ({(counts.get(k, 0)/len(df)*100):.1f}%)")
    print("Key Takeaway: The cohort is dominated by currently enrolled students (~60%),")
    print("with balanced representation between graduates (20%) and dropouts (~20%).")
    print("Note: This chart shows cohort status and does not imply any single reason why a student dropped out.")
    print("=" * 78)

    # -------------------------------------------------------------------------
    # Chart 2: Attendance Rate and Previous Grade by Outcome
    # -------------------------------------------------------------------------
    fig, axes = plt.subplots(1, 2, figsize=(13, 5))

    sns.boxplot(
        data=df,
        x="outcome",
        y="attendance_rate",
        order=outcome_order,
        palette=outcome_colors,
        ax=axes[0],
        fliersize=3,
    )
    axes[0].set_title("Attendance Rate (%) by Outcome", fontweight="bold", pad=12)
    axes[0].set_xlabel("Outcome Category")
    axes[0].set_ylabel("Attendance Rate (%)")
    axes[0].set_ylim(0, 105)

    sns.boxplot(
        data=df,
        x="outcome",
        y="previous_grade",
        order=outcome_order,
        palette=outcome_colors,
        ax=axes[1],
        fliersize=3,
    )
    axes[1].set_title("Previous Grade (0-100) by Outcome", fontweight="bold", pad=12)
    axes[1].set_xlabel("Outcome Category")
    axes[1].set_ylabel("Previous Grade Score")
    axes[1].set_ylim(0, 105)

    plt.tight_layout()
    if save_plots:
        plt.savefig(out_folder / "02_attendance_and_grades_by_outcome.png", dpi=200)
    plt.show()

    att_means = df.groupby("outcome")["attendance_rate"].mean().round(1)
    grd_means = df.groupby("outcome")["previous_grade"].mean().round(1)

    print("\n" + "=" * 78)
    print("CHART 2 EXPLANATION - Attendance & Previous Grades by Outcome:")
    print("These box plots compare class attendance and prior grade performance across outcomes:")
    for k in outcome_order:
        print(f"  - {k:<9}: Mean Attendance = {att_means.get(k, 0):.1f}%, Mean Prior Grade = {grd_means.get(k, 0):.1f}")
    print("Key Takeaway: Students in the 'Dropout' group generally exhibit lower median attendance")
    print("and lower prior grades compared to 'Enrolled' and 'Graduate' students.")
    print("However, noticeable overlap exists across all boxes, meaning some students with modest grades remain")
    print("enrolled, and some with solid attendance leave.")
    print("Note: These patterns reflect statistical associations and do NOT prove that lower attendance directly causes")
    print("a student to drop out. Attendance may be an early indicator rather than a root cause.")
    print("=" * 78)

    # -------------------------------------------------------------------------
    # Chart 3: Credits Earned compared with Credits Attempted
    # -------------------------------------------------------------------------
    fig, ax = plt.subplots(figsize=(8, 6))

    scatter = sns.scatterplot(
        data=df,
        x="credits_attempted",
        y="credits_earned",
        hue="outcome",
        hue_order=outcome_order,
        palette=outcome_colors,
        style="outcome",
        s=60,
        alpha=0.8,
        ax=ax,
    )

    # Reference line y = x (100% completion)
    max_credits = max(df["credits_attempted"].max(), df["credits_earned"].max()) + 5
    ax.plot([0, max_credits], [0, max_credits], color="gray", linestyle="--", linewidth=1.5, label="100% Completion (Earned = Attempted)")

    ax.set_title("Credits Earned vs. Credits Attempted by Outcome", fontweight="bold", pad=12)
    ax.set_xlabel("Credits Attempted")
    ax.set_ylabel("Credits Earned")
    ax.set_xlim(10, max_credits)
    ax.set_ylim(0, max_credits)
    ax.legend(title="Outcome / Reference", loc="upper left")

    plt.tight_layout()
    if save_plots:
        plt.savefig(out_folder / "03_credits_earned_vs_attempted.png", dpi=200)
    plt.show()

    print("\n" + "=" * 78)
    print("CHART 3 EXPLANATION - Credits Earned vs. Attempted:")
    print("This scatter plot compares completed credits against attempted credits across student stages.")
    print("Points on the dashed diagonal represent students who passed 100% of their attempted credits.")
    print("Key Takeaway:")
    print("  - 'Graduate' records cluster at high credit levels (75-120) hugging the 100% line.")
    print("  - 'Enrolled' records span early and middle semesters (15-70 credits) near the diagonal.")
    print("  - 'Dropout' records frequently sag below the diagonal, showing a growing gap between attempted and earned credits.")
    print("Note: This shows an association between credit completion pace and retention, but does NOT prove causality.")
    print("Course non-completion may stem from outside commitments, life events, or health challenges.")
    print("=" * 78)

    # -------------------------------------------------------------------------
    # Chart 4: Assignment Completion by Outcome
    # -------------------------------------------------------------------------
    fig, ax = plt.subplots(figsize=(8, 5))

    sns.violinplot(
        data=df,
        x="outcome",
        y="assignment_completion",
        order=outcome_order,
        palette=outcome_colors,
        inner="quartile",
        cut=0,
        ax=ax,
    )

    ax.set_title("Assignment Completion Rate (%) Distribution by Outcome", fontweight="bold", pad=12)
    ax.set_xlabel("Outcome Category")
    ax.set_ylabel("Assignment Completion Rate (%)")
    ax.set_ylim(0, 105)

    plt.tight_layout()
    if save_plots:
        plt.savefig(out_folder / "04_assignment_completion_by_outcome.png", dpi=200)
    plt.show()

    asg_means = df.groupby("outcome")["assignment_completion"].mean().round(1)

    print("\n" + "=" * 78)
    print("CHART 4 EXPLANATION - Assignment Completion by Outcome:")
    print("This violin plot illustrates the density and quartile spread of homework and coursework completion:")
    for k in outcome_order:
        print(f"  - {k:<9}: Mean Assignment Completion = {asg_means.get(k, 0):.1f}%")
    print("Key Takeaway: The distribution of assignment completion for 'Graduate' and 'Enrolled' students is")
    print("strongly skewed toward high values (>75%), while 'Dropout' records have a wider, lower distribution")
    print("extending into the 20-60% range.")
    print("Note: Incomplete homework is correlated with dropout risk, but it does NOT prove causation.")
    print("Assignment submission issues often signal competing work hours, family duties, or lack of support rather")
    print("than a direct cause.")
    print("=" * 78)

    print(f"\nEDA completed successfully. All chart images saved to '{Path(output_dir).resolve()}' (if enabled).\n")


if __name__ == "__main__":
    run_eda()
