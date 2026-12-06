#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Analyse de l'expérience sur l'effet d'ancrage (Tversky & Kahneman, 1974).

Usage :
    python analyze.py [chemin/vers/donnees.csv]

Si aucun chemin n'est fourni, utilise "dados.csv" dans le dossier courant.

Le CSV attendu doit contenir, au minimum, les colonnes :
    condition            -> "haute" ou "basse"
    estimation           -> nombre entier (variable dépendante)
    (optionnel) ancre, reponse_comparaison, timestamp_*

Sorties :
    - Statistiques descriptives par condition (n, moyenne, écart-type, médiane, IQR)
    - Test de normalité (Shapiro-Wilk) par groupe
    - Test t de Student (Welch) pour échantillons indépendants
    - Test de Mann-Whitney U (alternative non paramétrique)
    - Taille d'effet (d de Cohen)
    - Boxplot enregistré dans "boxplot.png"
"""

import sys
from pathlib import Path

# Garantit une sortie UTF-8 sur toutes les plateformes (Windows, Linux, macOS)
if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

import matplotlib
matplotlib.use("Agg")  # ne nécessite pas d'interface graphique
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from scipy import stats


def charger_donnees(chemin: str) -> pd.DataFrame:
    df = pd.read_csv(chemin)
    obligatoires = {"condition", "estimation"}
    manquantes = obligatoires - set(df.columns)
    if manquantes:
        raise ValueError(f"Colonnes obligatoires absentes du CSV : {sorted(manquantes)}")

    df["condition"] = df["condition"].astype(str).str.strip().str.lower()
    df["estimation"] = pd.to_numeric(df["estimation"], errors="coerce")
    df = df.dropna(subset=["estimation"])

    valides = {"haute", "basse"}
    if not set(df["condition"].unique()).issubset(valides):
        raise ValueError("La colonne 'condition' doit contenir uniquement 'haute' et 'basse'.")

    return df


def descriptives(df: pd.DataFrame) -> pd.DataFrame:
    return (
        df.groupby("condition")["estimation"]
        .agg(
            n="count",
            moyenne="mean",
            ecart_type="std",
            mediane="median",
            q1=lambda s: s.quantile(0.25),
            q3=lambda s: s.quantile(0.75),
            minimum="min",
            maximum="max",
        )
        .assign(iqr=lambda d: d["q3"] - d["q1"])
    )


def d_cohen(a: pd.Series, b: pd.Series) -> float:
    na, nb = len(a), len(b)
    va, vb = a.var(ddof=1), b.var(ddof=1)
    sp = np.sqrt(((na - 1) * va + (nb - 1) * vb) / (na + nb - 2))
    return (a.mean() - b.mean()) / sp


def main() -> None:
    chemin = sys.argv[1] if len(sys.argv) > 1 else "dados.csv"
    df = charger_donnees(chemin)

    haute = df.loc[df["condition"] == "haute", "estimation"]
    basse = df.loc[df["condition"] == "basse", "estimation"]

    print("=" * 68)
    print("ANALYSE DE L'EFFET D'ANCRAGE (Tversky & Kahneman, 1974)")
    print(f"Fichier de données : {chemin}")
    print(f"N total : {len(df)}")
    print("=" * 68)

    print("\n--- Statistiques descriptives par condition ---")
    print(descriptives(df).round(2).to_string())

    print("\n--- Test de normalité (Shapiro-Wilk) ---")
    for nom, groupe in [("Ancre haute (65)", haute), ("Ancre basse (10)", basse)]:
        if len(groupe) >= 3:
            w, p = stats.shapiro(groupe)
            print(f"  {nom} : W = {w:.3f}, p = {p:.3f}")
        else:
            print(f"  {nom} : échantillon trop petit pour le test (n = {len(groupe)})")

    print("\n--- Comparaison entre les groupes ---")
    res_t = stats.ttest_ind(haute, basse, equal_var=False)  # Welch
    t, p_t, dl_t = res_t.statistic, res_t.pvalue, res_t.df
    print(f"  Test t (Welch, indépendant) : t({dl_t:.1f}) = {t:.3f}, p = {p_t:.4f}")

    u, p_u = stats.mannwhitneyu(haute, basse, alternative="two-sided")
    print(f"  Mann-Whitney U : U = {u:.1f}, p = {p_u:.4f}")

    d = d_cohen(haute, basse)
    print(f"  Taille d'effet (d de Cohen) : {d:.3f}")

    alpha = 0.05
    print("\n--- Conclusion ---")
    if p_t < alpha:
        print(f"  Le test t est significatif (p = {p_t:.4f} < {alpha}).")
        print("  Les estimations du groupe d'ancre haute sont significativement")
        print("  plus élevées que celles du groupe d'ancre basse -> effet d'ancrage observé.")
    else:
        print(f"  Le test t n'est PAS significatif (p = {p_t:.4f} >= {alpha}).")
        print("  Impossible de rejeter l'hypothèse nulle avec les données actuelles.")

    # ---- Boxplot ----
    sortie = Path("boxplot.png")
    donnees = [haute.values, basse.values]
    fig, ax = plt.subplots(figsize=(6, 5))
    bp = ax.boxplot(donnees, tick_labels=["Ancre haute (65)", "Ancre basse (10)"],
                    patch_artist=True, widths=0.5)
    for patch, couleur in zip(bp["boxes"], ["#fca5a5", "#93c5fd"]):
        patch.set_facecolor(couleur)
    ax.set_ylabel("Estimation (nombre de pays africains à l'ONU)")
    ax.set_title("Estimations par condition d'ancrage")
    ax.axhline(y=54, color="gray", linestyle="--", linewidth=0.8, alpha=0.7)
    ax.text(0.02, 55, "valeur réelle ≈ 54", fontsize=8, color="gray")
    fig.tight_layout()
    fig.savefig(sortie, dpi=150)
    print(f"\nBoxplot enregistré dans : {sortie.resolve()}")


if __name__ == "__main__":
    main()
