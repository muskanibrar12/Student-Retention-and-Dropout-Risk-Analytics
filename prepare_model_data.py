"""
Student Retention and Dropout Risk Analytics - Data Preparation & Preprocessing Pipeline
========================================================================================
This beginner-friendly script prepares student retention data for scikit-learn models:
1. Identifies features (inputs) vs. target (label).
2. Drops student_id to prevent memorization and false patterns.
3. Splits data into Train and Test sets BEFORE fitting any preprocessor to prevent data leakage.
4. Uses ColumnTransformer with:
   - StandardScaler for numeric features
   - OneHotEncoder (drop='if_binary') for Yes/No categorical features
5. Demonstrates how to fit on training data and transform both train and test data safely.
"""

from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder, StandardScaler


def prepare_student_data(csv_file="student_retention_synthetic.csv", test_size=0.2, random_state=42):
    csv_path = Path(csv_file)
    if not csv_path.exists():
        if Path("student_retention_cleaned.csv").exists():
            csv_path = Path("student_retention_cleaned.csv")
        else:
            raise FileNotFoundError(f"Cannot find dataset at '{csv_file}'")

    print("=" * 80)
    print("STEP 1: LOADING DATA & FEATURE SELECTION")
    print("=" * 80)
    df = pd.read_csv(csv_path)
    print(f"Loaded dataset '{csv_path.name}' with {len(df)} rows and {len(df.columns)} columns.\n")

    # 1. Target Column
    target_col = "outcome"
    print(f"Target Column (What we want to predict): '{target_col}'")
    print("Classes in target:")
    for cls, cnt in df[target_col].value_counts().items():
        print(f"  - {cls:<10}: {cnt:3d} ({cnt / len(df) * 100:.1f}%)")
    print()

    # 2. Excluded Identifier Column
    excluded_col = "student_id"
    print(f"Excluded Column: '{excluded_col}'")
    print("  * Reason: 'student_id' is an arbitrary identifier (e.g. S-1001). Using it as an input")
    print("    would cause the model to memorize specific student IDs rather than learning generalizable")
    print("    educational signals.\n")

    # 3. Input Features (X)
    numeric_features = [
        "attendance_rate",
        "previous_grade",
        "credits_earned",
        "credits_attempted",
        "failed_courses",
        "assignment_completion",
    ]

    categorical_features = [
        "study_support",
        "financial_stress",
    ]

    feature_cols = numeric_features + categorical_features

    print("Input Features (X) - 8 total:")
    print(f"  - Numeric ({len(numeric_features)}):     {numeric_features}")
    print(f"  - Categorical ({len(categorical_features)}): {categorical_features}\n")

    X = df[feature_cols].copy()
    y = df[target_col].copy()

    # -------------------------------------------------------------------------
    # STEP 2: TRAIN / TEST SPLIT BEFORE PREPROCESSING
    # -------------------------------------------------------------------------
    print("=" * 80)
    print("STEP 2: TRAIN / TEST SPLIT (PREVENTING DATA LEAKAGE)")
    print("=" * 80)
    print("Why split before fitting preprocessing?")
    print("  * 'Data leakage' occurs when information from outside the training dataset")
    print("    (i.e. from the test set) is used to create or scale features.")
    print("  * For example, if we computed the mean and standard deviation of 'attendance_rate'")
    print("    across ALL 300 rows before splitting, the test set values would influence the scaler.")
    print("  * By splitting FIRST, the test set remains completely unseen until final evaluation.\n")

    # Using stratify=y to ensure identical class proportions in both sets
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=test_size,
        random_state=random_state,
        stratify=y,
    )

    print(f"Split results (test_size = {test_size * 100:.0f}%, random_state = {random_state}):")
    print(f"  - Training set : {len(X_train)} samples ({len(X_train) / len(X) * 100:.0f}%)")
    print(f"  - Test set     : {len(X_test)} samples ({len(X_test) / len(X) * 100:.0f}%)")
    print("\nClass distribution in Train vs. Test (Stratified):")
    for cls in sorted(y.unique()):
        tr_cnt = (y_train == cls).sum()
        te_cnt = (y_test == cls).sum()
        print(f"  - {cls:<10} -> Train: {tr_cnt:3d} ({tr_cnt/len(y_train)*100:4.1f}%) | Test: {te_cnt:2d} ({te_cnt/len(y_test)*100:4.1f}%)")
    print()

    # -------------------------------------------------------------------------
    # STEP 3: SCIKIT-LEARN PREPROCESSING PIPELINE
    # -------------------------------------------------------------------------
    print("=" * 80)
    print("STEP 3: DEFINING THE PREPROCESSING PIPELINE (ColumnTransformer)")
    print("=" * 80)
    print("We create a ColumnTransformer with tailored transformers for each data type:")
    print("  1. Numeric features -> StandardScaler:")
    print("     Standardizes each numeric column so it has mean = 0 and variance = 1.")
    print("     This ensures features with large numbers (like credits_attempted) do not dominate")
    print("     features with smaller ranges (like failed_courses) in distance- or gradient-based models.")
    print("  2. Categorical features -> OneHotEncoder(drop='if_binary'):")
    print("     Converts binary 'Yes'/'No' text fields into numeric 0 and 1 indicator columns.\n")

    preprocessor = ColumnTransformer(
        transformers=[
            (
                "num",
                StandardScaler(),
                numeric_features,
            ),
            (
                "cat",
                OneHotEncoder(drop="if_binary", sparse_output=False, handle_unknown="ignore"),
                categorical_features,
            ),
        ],
        remainder="drop",
    )

    # -------------------------------------------------------------------------
    # STEP 4: FIT ON TRAIN, TRANSFORM BOTH TRAIN AND TEST
    # -------------------------------------------------------------------------
    print("=" * 80)
    print("STEP 4: FITTING PREPROCESSOR ON TRAIN SET ONLY")
    print("=" * 80)

    # FIT ONLY ON TRAINING SET
    X_train_processed = preprocessor.fit_transform(X_train)

    # TRANSFORM TEST SET USING TRAINED PARAMETERS (DO NOT FIT ON TEST)
    X_test_processed = preprocessor.transform(X_test)

    # Retrieve transformed feature names
    feature_names = preprocessor.get_feature_names_out()

    print(f"Preprocessed Feature Names ({len(feature_names)} columns):")
    for idx, fn in enumerate(feature_names):
        print(f"  [{idx}] {fn}")
    print()

    # Convert to DataFrames for inspection
    df_train_proc = pd.DataFrame(X_train_processed, columns=feature_names, index=X_train.index)
    df_test_proc = pd.DataFrame(X_test_processed, columns=feature_names, index=X_test.index)

    print("Sample of Transformed Training Data (first 3 rows):")
    print(df_train_proc.head(3).round(3).to_string())
    print("\nSample of Transformed Test Data (first 3 rows):")
    print(df_test_proc.head(3).round(3).to_string())
    print()

    print("=" * 80)
    print("STEP 5: VERIFYING ZERO DATA LEAKAGE")
    print("=" * 80)
    num_scaler = preprocessor.named_transformers_["num"]
    print("Scaler parameters calculated STRICTLY from training set:")
    for col, mean, scale in zip(numeric_features, num_scaler.mean_, num_scaler.scale_):
        print(f"  - {col:<22}: Train Mean = {mean:6.2f}, Train Std = {scale:5.2f}")

    print("\nVerification check:")
    print(f"  - Transformed Train numeric means ~ {np.mean(X_train_processed[:, :len(numeric_features)], axis=0).round(2)} (near 0)")
    print(f"  - Transformed Train numeric stds   ~ {np.std(X_train_processed[:, :len(numeric_features)], axis=0).round(2)} (near 1)")
    print(f"  - Test set was scaled purely using the train parameters above.")
    print("  - Data leakage successfully avoided!")
    print("=" * 80)

    return {
        "X_train": X_train,
        "X_test": X_test,
        "y_train": y_train,
        "y_test": y_test,
        "preprocessor": preprocessor,
        "X_train_processed": X_train_processed,
        "X_test_processed": X_test_processed,
        "feature_names": feature_names,
    }


if __name__ == "__main__":
    prepare_student_data()
