#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Analyse de l'expérience sur l'effet d'ancrage (Tversky & Kahneman, 1974).

Design : intra-sujets (14 questions par participant ; chaque question reçoit
au hasard une ancre basse ou une ancre haute).

Usage :
    python analyze.py [chemin/vers/donnees.csv|.json]

Formats acceptés :
  1) CSV long : une ligne par (participant, question), colonnes :
       participant_id, question_id, condition, ancre_affichee, estimation
  2) JSON exporté depuis Firebase (structure imbriquée « participants »).

Analyse :
  - Statistiques descriptives par condition ;
  - Standardisation (z-score) de l'estimation au sein de chaque question ;
  - Test t apparié (paired t-test) sur la moyenne des z-scores par participant ;
  - Test de Wilcoxon (alternative non paramétrique appariée) ;
  - Taille d'effet (d de Cohen apparié) ;
  - Boxplot des z-scores moyens par condition.
"""

import json
import sys
from pathlib import Path

# Garantit une sortie UTF-8 sur toutes les plateformes
if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from scipy import stats


# ---------------------------------------------------------------
# Chargement des données (CSV long ou JSON Firebase)
# ---------------------------------------------------------------
def charger_donnees(chemin: str) -> pd.DataFrame:
    p = Path(chemin)
    if p.suffix.lower() == ".json":
        with open(p, encoding="utf-8") as f:
            brut = json.load(f)
        noeud = brut.get("participants", brut)
        if isinstance(noeud, dict):
            lignes = []
            for cle, participant in noeud.items():
                if not isinstance(participant, dict):
                    continue
                pid = participant.get("participant_id", cle)
                for r in participant.get("reponses", []):
                    lignes.append({
                        "participant_id": pid,
                        "question_id": r.get("question_id"),
                        "condition": r.get("condition"),
                        "ancre_affichee": r.get("ancre_affichee"),
                        "estimation": r.get("estimation"),
                    })
            df = pd.DataFrame(lignes)
        else:
            df = pd.DataFrame(noeud)
    else:
        df = pd.read_csv(chemin)

    # Nettoyage
    df["condition"] = df["condition"].astype(str).str.strip().str.lower()
    df["estimation"] = pd.to_numeric(df["estimation"], errors="coerce")
    df = df.dropna(subset=["estimation"])

    valides = {"haute", "basse"}
    if not set(df["condition"].unique()).issubset(valides):
        raise ValueError("La colonne 'condition' doit contenir uniquement 'haute' et 'basse'.")

    return df


# ---------------------------------------------------------------
# Analyse principale
# ---------------------------------------------------------------
def main() -> None:
    chemin = sys.argv[1] if len(sys.argv) > 1 else "dados.csv"
    df = charger_donnees(chemin)

    print("=" * 70)
    print("ANALYSE DE L'EFFET D'ANCRAGE (design intra-sujets)")
    print(f"Fichier : {chemin}")
    print(f"N participants : {df['participant_id'].nunique() if 'participant_id' in df else '?'}")
    print(f"N observations : {len(df)}")
    print(f"Questions : {df['question_id'].nunique() if 'question_id' in df else '?'}")
    print("=" * 70)

    # --- Descriptives brutes par condition ---
    print("\n--- Statistiques descriptives (estimations brutes) ---")
    desc = (
        df.groupby("condition")["estimation"]
        .agg(n="count", moyenne="mean", ecart_type="std", mediane="median",
             minimum="min", maximum="max")
    )
    print(desc.round(2).to_string())

    # --- Z-score au sein de chaque question (contrôle l'échelle hétérogène) ---
    df["z"] = df.groupby("question_id")["estimation"].transform(
        lambda s: (s - s.mean()) / s.std(ddof=0) if s.std(ddof=0) > 0 else 0.0
    )

    print("\n--- Z-scores moyens par condition (standardisés par question) ---")
    z_desc = (
        df.groupby("condition")["z"]
        .agg(n="count", moyenne="mean", ecart_type="std", mediane="median")
    )
    print(z_desc.round(3).to_string())

    # --- Agrégation par participant (moyenne des z par condition) ---
    if "participant_id" in df.columns:
        pivot = df.pivot_table(index="participant_id", columns="condition",
                               values="z", aggfunc="mean").dropna()
        n_participants = len(pivot)
        print(f"\n--- Comparaison intra-sujets (N participants complets = {n_participants}) ---")
        if n_participants >= 3 and "haute" in pivot and "basse" in pivot:
            haute = pivot["haute"]
            basse = pivot["basse"]
            t_stat, p_t = stats.ttest_rel(haute, basse)
            dl = n_participants - 1
            print(f"  Test t apparié : t({dl}) = {t_stat:.3f}, p = {p_t:.4f}")

            w, p_w = stats.wilcoxon(haute, basse)
            print(f"  Wilcoxon (apparié) : W = {w:.1f}, p = {p_w:.4f}")

            diff = (haute - basse).values
            d = diff.mean() / diff.std(ddof=1) if diff.std(ddof=1) > 0 else float("nan")
            print(f"  Taille d'effet (d de Cohen apparié) : {d:.3f}")
            print(f"  Moyenne z (haute) = {haute.mean():.3f} | Moyenne z (basse) = {basse.mean():.3f}")

            alpha = 0.05
            print("\n--- Conclusion ---")
            if p_t < alpha:
                print(f"  Le test t apparié est significatif (p = {p_t:.4f} < {alpha}).")
                print("  Les estimations sont significativement plus élevées avec l'ancre")
                print("  haute qu'avec l'ancre basse -> effet d'ancrage observé.")
            else:
                print(f"  Le test t apparié n'est PAS significatif (p = {p_t:.4f} >= {alpha}).")
        else:
            print("  Pas assez de participants ayant vu les deux conditions pour le test apparié.")
    else:
        print("\n  (colonne 'participant_id' absente : impossible de faire le test apparié)")

    # --- Tableau par question (moyennes brutes) ---
    if "question_id" in df.columns:
        print("\n--- Moyenne des estimations par question et condition ---")
        tab = df.pivot_table(index="question_id", columns="condition",
                             values="estimation", aggfunc="mean")
        tab["diff_haute-basse"] = tab.get("haute", 0) - tab.get("basse", 0)
        print(tab.round(1).to_string())

    # --- Boxplot des z-scores moyens par participant ---
    if "participant_id" in df.columns and "haute" in pivot.columns and "basse" in pivot.columns:
        sortie = Path("boxplot.png")
        fig, ax = plt.subplots(figsize=(6, 5))
        donnees = [pivot["haute"].values, pivot["basse"].values]
        bp = ax.boxplot(donnees, tick_labels=["Ancre haute", "Ancre basse"],
                        patch_artist=True, widths=0.5)
        for patch, couleur in zip(bp["boxes"], ["#fca5a5", "#93c5fd"]):
            patch.set_facecolor(couleur)
        ax.set_ylabel("Estimation standardisée (z-score moyen)")
        ax.set_title("Effet d'ancrage : z-scores moyens par condition")
        ax.axhline(y=0, color="gray", linestyle="--", linewidth=0.8, alpha=0.7)
        fig.tight_layout()
        fig.savefig(sortie, dpi=150)
        print(f"\nBoxplot enregistré dans : {sortie.resolve()}")


if __name__ == "__main__":
    main()
