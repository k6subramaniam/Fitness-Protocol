import os
import sys
import json
import argparse
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

from metrics import (
    lins_ccc, mae, bias, bland_altman, proportional_bias_test,
    tem, lsc, stratified_metrics
)

def main():
    parser = argparse.ArgumentParser(description="Fitness Protocol AI Evaluation Harness")
    parser.add_argument("--input", type=str, required=True, help="Input CSV file")
    parser.add_argument("--output", type=str, required=True, help="Output directory for artifacts")
    parser.add_argument("--baseline-ci90", type=str, help="Optional baseline CI90 JSON")
    parser.add_argument("--synthetic", action="store_true", help="Use relaxed thresholds for synthetic data")
    args = parser.parse_args()

    os.makedirs(args.output, exist_ok=True)

    # Load and validate
    try:
        df = pd.pd.read_csv(args.input) if hasattr(pd, 'pd') else pd.read_csv(args.input)
    except Exception as e:
        print(f"Failed to load input CSV: {e}")
        sys.exit(1)

    required_cols = [
        'subject_id', 'bf_dxa_pct', 'bf_ai_pct', 'bf_ai_sigma', 'qc_grade', 
        'sex', 'bmi_bin', 'device_family', 'skin_tone_bin', 'duplicate_group'
    ]
    missing_cols = [c for c in required_cols if c not in df.columns]
    if missing_cols:
        print(f"Missing required columns: {missing_cols}")
        sys.exit(1)

    # Filter
    initial_len = len(df)
    df = df[df['qc_grade'] != 'D']
    df = df.dropna(subset=['bf_dxa_pct', 'bf_ai_pct'])
    print(f"Filtered {initial_len - len(df)} rows (D-grade or missing DXA). Remaining: {len(df)}")

    if len(df) == 0:
        print("No data left after filtering.")
        sys.exit(1)

    y_true = df['bf_dxa_pct'].values
    y_pred = df['bf_ai_pct'].values

    # Overall metrics
    overall_ccc = lins_ccc(y_true, y_pred)
    overall_mae = mae(y_true, y_pred)
    overall_bias = bias(y_true, y_pred)
    md, loa_l, loa_u = bland_altman(y_true, y_pred)
    slope, intercept, p_value = proportional_bias_test(y_true, y_pred)

    # Stratified metrics
    strata_masks = {}
    for s in df['sex'].unique():
        strata_masks[f"Sex_{s}"] = (df['sex'] == s)
    for b in df['bmi_bin'].unique():
        strata_masks[f"BMI_{b}"] = (df['bmi_bin'] == b)
    for d in df['device_family'].unique():
        strata_masks[f"Device_{d}"] = (df['device_family'] == d)

    strat_results = stratified_metrics(y_true, y_pred, strata_masks)

    # TEM and LSC
    tem_val = 0.0
    lsc_val = 0.0
    dup_df = df.dropna(subset=['duplicate_group'])
    if len(dup_df) > 0:
        m1, m2 = [], []
        for _, group in dup_df.groupby('duplicate_group'):
            if len(group) >= 2:
                m1.append(group['bf_ai_pct'].iloc[0])
                m2.append(group['bf_ai_pct'].iloc[1])
        if len(m1) > 0:
            tem_val = tem(m1, m2)
            lsc_val = lsc(tem_val)

    # CI90 by grade
    # half_width = 1.645 * sigma * grade_factor (A=1.0, B=1.2, C=1.4)
    grade_factors = {'A': 1.0, 'B': 1.2, 'C': 1.4}
    df['ci90_width'] = 2 * 1.645 * df['bf_ai_sigma'] * df['qc_grade'].map(grade_factors)
    
    ci90_by_grade = {}
    for g in ['A', 'B', 'C']:
        grade_df = df[df['qc_grade'] == g]
        if len(grade_df) > 0:
            ci90_by_grade[g] = float(grade_df['ci90_width'].median())
        else:
            ci90_by_grade[g] = None

    # Gates
    thresholds = {
        "ccc_overall": 0.96 if not args.synthetic else 0.80,
        "ccc_per_stratum": 0.94 if not args.synthetic else 0.70,
        "mae": 3.0 if not args.synthetic else 6.0,
        "bias": 1.0 if not args.synthetic else 3.0,
        "loa": 6.0 if not args.synthetic else 12.0,
        "prop_bias_p": 0.05
    }

    min_strat_ccc = min([v['ccc'] for k, v in strat_results.items() if v['ccc'] is not None] + [1.0])
    max_loa = max(abs(loa_l), abs(loa_u))

    gates = {
        "ccc_overall": {"value": overall_ccc, "threshold": thresholds["ccc_overall"], "pass": overall_ccc >= thresholds["ccc_overall"]},
        "ccc_per_stratum": {"min_value": min_strat_ccc, "threshold": thresholds["ccc_per_stratum"], "pass": min_strat_ccc >= thresholds["ccc_per_stratum"]},
        "mae": {"value": overall_mae, "threshold": thresholds["mae"], "pass": overall_mae <= thresholds["mae"]},
        "bias": {"value": overall_bias, "threshold": thresholds["bias"], "pass": abs(overall_bias) <= thresholds["bias"]},
        "loa": {"value": max_loa, "threshold": thresholds["loa"], "pass": max_loa <= thresholds["loa"]},
        "prop_bias_p": {"value": p_value, "threshold": thresholds["prop_bias_p"], "pass": p_value >= thresholds["prop_bias_p"]}
    }

    all_gates_passed = all(g["pass"] for g in gates.values())

    # Save JSON
    summary = {
        "overall": {
            "ccc": overall_ccc, "mae": overall_mae, "bias": overall_bias,
            "loa_lower": loa_l, "loa_upper": loa_u, "prop_bias_p": p_value
        },
        "stratified": strat_results,
        "precision": {"tem": tem_val, "lsc": lsc_val},
        "ci90_by_grade": ci90_by_grade,
        "gates": gates,
        "all_gates_passed": all_gates_passed
    }
    with open(os.path.join(args.output, "summary.json"), "w") as f:
        json.dump(summary, f, indent=2)

    # Save Markdown
    with open(os.path.join(args.output, "report.md"), "w") as f:
        f.write("# Fitness Protocol AI - Evaluation Report\n\n")
        f.write(f"**Status:** {'✅ PASS' if all_gates_passed else '❌ FAIL'}\n\n")
        f.write("## Gates\n")
        for k, v in gates.items():
            icon = "✅" if v["pass"] else "❌"
            val_key = "min_value" if "min_value" in v else "value"
            f.write(f"- {icon} **{k}**: {v[val_key]:.4f} (Threshold: {v['threshold']})\n")
        
        f.write("\n## Overall Metrics\n")
        f.write(f"- **CCC:** {overall_ccc:.4f}\n")
        f.write(f"- **MAE:** {overall_mae:.4f}\n")
        f.write(f"- **Bias:** {overall_bias:.4f}\n")
        f.write(f"- **LOA:** [{loa_l:.4f}, {loa_u:.4f}]\n")
        f.write(f"- **Proportional Bias p-value:** {p_value:.4f}\n")
        
        f.write("\n## Precision\n")
        f.write(f"- **TEM:** {tem_val:.4f}\n")
        f.write(f"- **LSC:** {lsc_val:.4f}\n")

    # Plots
    sns.set_theme(style="whitegrid")

    # 1. Scatter Overall
    plt.figure(figsize=(8, 8))
    plt.scatter(y_true, y_pred, alpha=0.6)
    min_val = min(min(y_true), min(y_pred))
    max_val = max(max(y_true), max(y_pred))
    plt.plot([min_val, max_val], [min_val, max_val], 'r--')
    plt.title("AI vs DXA Body Fat %")
    plt.xlabel("DXA BF%")
    plt.ylabel("AI BF%")
    plt.tight_layout()
    plt.savefig(os.path.join(args.output, "scatter_overall.png"))
    plt.close()

    # 2. Scatter by Sex
    plt.figure(figsize=(8, 8))
    sns.scatterplot(data=df, x='bf_dxa_pct', y='bf_ai_pct', hue='sex', alpha=0.7)
    plt.plot([min_val, max_val], [min_val, max_val], 'r--')
    plt.title("AI vs DXA Body Fat % by Sex")
    plt.xlabel("DXA BF%")
    plt.ylabel("AI BF%")
    plt.tight_layout()
    plt.savefig(os.path.join(args.output, "scatter_by_sex.png"))
    plt.close()

    # 3. Bland-Altman Overall
    diff = y_pred - y_true
    avg = (y_pred + y_true) / 2
    plt.figure(figsize=(10, 6))
    plt.scatter(avg, diff, alpha=0.6)
    plt.axhline(md, color='red', linestyle='--', label=f'Mean Bias: {md:.2f}')
    plt.axhline(loa_l, color='gray', linestyle='--', label=f'-1.96 SD: {loa_l:.2f}')
    plt.axhline(loa_u, color='gray', linestyle='--', label=f'+1.96 SD: {loa_u:.2f}')
    plt.title("Bland-Altman Plot")
    plt.xlabel("Average of AI and DXA BF%")
    plt.ylabel("Difference (AI - DXA)")
    plt.legend()
    plt.tight_layout()
    plt.savefig(os.path.join(args.output, "ba_overall.png"))
    plt.close()

    # 4. Bland-Altman by BMI
    plt.figure(figsize=(10, 6))
    df['ba_avg'] = avg
    df['ba_diff'] = diff
    sns.scatterplot(data=df, x='ba_avg', y='ba_diff', hue='bmi_bin', alpha=0.7)
    plt.axhline(md, color='red', linestyle='--')
    plt.axhline(loa_l, color='gray', linestyle='--')
    plt.axhline(loa_u, color='gray', linestyle='--')
    plt.title("Bland-Altman Plot by BMI Bin")
    plt.xlabel("Average of AI and DXA BF%")
    plt.ylabel("Difference (AI - DXA)")
    plt.legend()
    plt.tight_layout()
    plt.savefig(os.path.join(args.output, "ba_by_bmi.png"))
    plt.close()

    print(f"Evaluation complete. All gates passed: {all_gates_passed}")
    if not all_gates_passed:
        sys.exit(1)
    sys.exit(0)

if __name__ == "__main__":
    main()
