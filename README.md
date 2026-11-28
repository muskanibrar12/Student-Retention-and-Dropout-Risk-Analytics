# Student Retention and Dropout Risk Analytics

> **Important Educational & Ethics Notice**
> 
> All student records in this repository are **100% fictional and synthetically generated** for educational and prototyping purposes only. There is **zero personally identifiable information (PII)** and no connection to real students or institutions.
>
> **Predictive results and evaluation metrics obtained from this synthetic dataset cannot predict real students' outcomes.** In real-world educational institutions, model predictions must **never** be used to make automated or punitive decisions about students (such as disenrollment or loss of financial aid). All risk bands are intended strictly as prompts for human-led, voluntary academic advising and support.

---

## 1. Project Purpose

"Student Retention and Dropout Risk Analytics" is a beginner-friendly college data science and web prototype project. It demonstrates the complete end-to-end lifecycle of an educational analytics project:
1. **Synthetic Data Generation**: Creating a balanced, non-deterministic 300-student dataset reflecting multi-factor academic patterns.
2. **Data Cleaning & Auditing**: Inspecting schemas, data types, missing values, and value boundaries without silently removing data.
3. **Exploratory Data Analysis (EDA)**: Visualizing distributions, correlations, and credit accumulation patterns while explicitly highlighting that **association does not prove causation**.
4. **Beginner Statistical Analysis**: Performing a One-Way ANOVA hypothesis test to assess whether class attendance rates differ significantly across retention outcomes.
5. **Machine Learning Pipeline**: Preparing features without data leakage, training a multinomial Logistic Regression model, and evaluating it on a held-out test set using confusion matrices, precision, recall, and F1-score.
6. **Interactive Responsive Dashboard**: Delivering an accessible Next.js dashboard featuring summary cards, Recharts visualizations, a filterable student table, and model evaluation views.

---

## 2. Tools and Libraries Used

- **Python & Data Science Stack**:
  - `pandas` — Data loading, auditing, type casting, and tabular transformations.
  - `NumPy` — Mathematical functions and array operations.
  - `matplotlib` & `seaborn` — Statistical charting, box plots, violin plots, and distribution graphs.
  - `scipy` — Scientific computing and $F$-distribution statistical testing.
  - `scikit-learn` — Preprocessing pipelines (`ColumnTransformer`, `StandardScaler`, `OneHotEncoder`), stratified train/test splitting, and `LogisticRegression`.
- **Web Dashboard Stack**:
  - `Next.js 16` (App Router) & `React 19` — Full-stack React framework.
  - `TypeScript` — Strongly typed data models and components.
  - `Tailwind CSS v4` — Responsive, accessible styling for desktop and mobile.
  - `shadcn/ui` & `lucide-react` — Accessible UI primitives and iconography.
  - `Recharts` — Declarative, responsive SVG charting for outcome, attendance, and progress analytics.
  - `pnpm` — Node package manager.

---

## 3. Folder and File Descriptions

```
project/
├── student_retention_synthetic.csv   # Raw 300-record synthetic dataset (unchanged)
├── clean_data.py                    # Audits and cleans the raw CSV into student_retention_cleaned.csv
├── eda.py                           # Standalone Python script running EDA & saving charts
├── eda.ipynb                        # Interactive Jupyter notebook covering EDA, stats, and ML
├── statistical_analysis.py          # One-Way ANOVA test on attendance across outcome groups
├── prepare_model_data.py            # Scikit-learn data prep pipeline avoiding data leakage
├── train_model.py                   # Logistic regression training, confusion matrix, & classification report
├── app/
│   ├── page.tsx                     # Main dashboard page
│   ├── layout.tsx                   # Root HTML layout and metadata
│   ├── globals.css                  # Global Tailwind CSS styles
│   └── api/
│       ├── students/
│       │   └── route.ts             # API route serving the 300 synthetic records as JSON
│       └── model-evaluation/
│           └── route.ts             # API route serving actual model metrics from model_evaluation_results.json
├── model_evaluation_results.json    # Saved output from train_model.py (test set evaluation metrics)
├── components/
│   ├── retention/
│   │   ├── retention-dashboard.tsx  # Main dashboard layout, educational banner, & summary metric cards
│   │   ├── retention-charts.tsx     # Recharts components (outcomes, attendance, progress, bands)
│   │   ├── student-table.tsx        # Searchable, filterable, and sortable table (IDs S-1001 to S-1300)
│   │   ├── model-evaluation.tsx     # Multiclass confusion matrix and precision/recall/F1 analysis
│   │   └── about-section.tsx        # Project purpose, limitations, and ethical guidelines
│   └── ui/                          # Reusable UI primitives (cards, buttons, badges, tables, alerts)
├── lib/
│   ├── retention-data.ts            # Type definitions, demo student collection, & test evaluation scores
│   ├── synthetic-students.json      # Structured JSON export of the 300 CSV records for dashboard hydration
│   └── utils.ts                     # Helper utilities (cn class merging)
├── package.json                     # Node.js project metadata and dependencies
└── README.md                        # Complete project documentation and execution guide
```

---

## 4. Exact Steps to Install Dependencies and Run

### Step A: Python Data Science & ML Environment
Make sure Python (3.9+) is installed. Install the required Python packages in your terminal:
```bash
pip install pandas numpy matplotlib seaborn scipy scikit-learn
```

1. **Run Data Cleaning**:
   ```bash
   python clean_data.py
   ```
   *Action:* Inspects raw column types, missing values, and value ranges. Generates `student_retention_cleaned.csv` without dropping rows.

2. **Run Exploratory Data Analysis (EDA)**:
   ```bash
   python eda.py
   ```
   *Action:* Computes statistical summaries and displays/saves 4 visualizations to `eda_charts/`. Alternatively, open `eda.ipynb` in VS Code or Jupyter Notebook.

3. **Run Statistical Analysis (ANOVA)**:
   ```bash
   python statistical_analysis.py
   ```
   *Action:* Tests whether average attendance differs significantly among Dropout, Enrolled, and Graduate groups.

4. **Run Preprocessing Pipeline**:
   ```bash
   python prepare_model_data.py
   ```
   *Action:* Splits data 80/20 with stratification, fits the `ColumnTransformer` strictly on training data, and proves zero data leakage.

5. **Train & Evaluate Logistic Regression**:
   ```bash
   python train_model.py
   ```
   *Action:* Trains the model on 240 samples, evaluates on the 60 held-out test samples, prints metrics to the terminal, and saves `model_evaluation_results.json` on disk. This JSON file feeds the `/api/model-evaluation` endpoint. Whenever you re-run this script, the dashboard's Model Evaluation tab updates automatically upon refresh.

---

### Step B: Next.js Interactive Dashboard Backend
Make sure Node.js and `pnpm` are installed. Run in your terminal:
```bash
# 1. Install Node dependencies
pnpm install

# 2. Start the Next.js development server
pnpm dev
```
Open your browser and navigate to:
```
http://localhost:3000
```
- **Backend API Endpoints**:
  - `GET /api/students`: Serves the 300 parsed synthetic student records.
  - `GET /api/model-evaluation`: Serves the real evaluated test-set metrics directly from `model_evaluation_results.json`.
- **Model Evaluation Component**: Dynamically fetches from `/api/model-evaluation` with built-in loading spinners, error recovery, and instructions to run `python train_model.py` if the file is absent.
- Explore summary cards for cohort totals and outcome counts.
- View interactive charts for outcome proportions, attendance rates, and credits earned.
- Search fictional student IDs (e.g., `S-1042`), filter by risk band or outcome, and sort columns.
- Review the Model Evaluation tab to inspect the confusion matrix and trade-offs.

---

## 5. Brief Explanation of Charts and Model Metrics

### Charts
1. **Cohort Outcome Breakdown (Donut Chart)**:
   - Displays the class distribution across the 300 fictional students: **Enrolled** (179, 59.7%), **Dropout** (61, 20.3%), and **Graduate** (60, 20.0%).
2. **Average Attendance by Outcome (Bar Chart)**:
   - Shows mean attendance across outcomes: **83.3%** for Graduates, **76.1%** for Enrolled, and **63.4%** for Dropouts. Noticeable spread exists within each category.
3. **Academic Progress & Credit Earned Pace (Grouped Bar Chart)**:
   - Illustrates the gap between attempted credits and earned credits. Graduating students maintain a ~99% completion pace, while dropouts experience credit loss from failed or withdrawn classes.
4. **Attendance Ranges vs. Outcomes (Stacked Bar Chart)**:
   - Categorizes students into attendance quartiles (`<60%`, `60–79%`, `80–89%`, `90%+`), showing how dropout proportions increase at lower attendance levels while demonstrating that persistence occurs across all bands.

### Model Evaluation Metrics (Held-Out Test Set: 60 Records)
- **Why Not Accuracy Alone?** Because ~60% of students are Enrolled, a naive model that always predicts "Enrolled" would achieve 60% accuracy while failing to detect a single student at risk.
- **Dropout Recall (58.3%)**: Out of 12 actual test dropouts, the model caught 7. The remaining 5 are **Missed Cases (False Negatives)** who would have received no early advising intervention.
- **Dropout Precision (63.6%)**: Out of 11 predicted dropouts, 7 were actual dropouts. The other 4 are **False Alarms (False Positives)** who remained enrolled.
- **Dropout F1-Score (0.609)**: The harmonic mean balancing precision and recall.
- **Overall Multiclass Accuracy (81.7%)**: 49 out of 60 test records classified correctly across all three outcomes.

---

## 6. Association vs. Causation & Ethical Boundaries

> **Critical Disclaimer**
>
> 1. **No Proof of Causation**: A statistical link between lower attendance or missed assignments and dropout **does not prove that those factors cause a student to drop out**. In reality, missed classes are usually early visible symptoms of underlying personal challenges—such as family caregiving duties, acute health issues, transportation barriers, or conflicting job hours.
> 2. **Synthetic Data Boundaries**: These results are mathematical reflections of a synthetic generation formula. They cannot predict real university students' outcomes.
> 3. **Supportive, Human-in-the-Loop Use Only**: Automated model predictions must **never** automate disciplinary actions, deny course registration, or revoke financial support. They should only serve as an informal prompt for a human academic advisor to initiate a supportive, voluntary check-in.
