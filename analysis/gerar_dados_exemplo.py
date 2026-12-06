#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Génère des données d'exemple (long format) qui illustrent l'effet d'ancrage.

Le modèle de simulation :
    estimation = valeur_reelle * (1 - w) + ancre * w + bruit
avec w = 0.3 (force d'ancrage) et un bruit gaussien.

Utilisation :
    python gerar_dados_exemplo.py
Produit : dados_exemplo.csv (N participants × 14 questions)
"""

import csv
from pathlib import Path

import numpy as np

# (valeur_reelle, ancre_basse, ancre_haute) — la valeur réelle ne sert
# QU'À générer des données réalistes ; elle n'est jamais utilisée par l'analyse.
PERGUNTAS = [
    (60, 10, 65),   # 1  Asie (%)
    (54, 10, 70),   # 2  Pays africains à l'ONU
    (85, 30, 80),   # 3  Turquie (millions)
    (60, 15, 70),   # 4  Internet (%)
    (30, 10, 50),   # 5  Énergies renouvelables (%)
    (80, 25, 75),   # 6  Insectes (%)
    (14, 3, 25),    # 7  Frontières de la Russie
    (44, 10, 60),   # 8  Pays enclavés
    (20, 3, 25),    # 9  Pays hispanophones
    (9, 5, 30),     # 10 Plastique recyclé (%)
    (11, 3, 20),    # 11 Fuseaux horaires de la Russie
    (12, 3, 20),    # 12 Membres de l'OPEP
    (13, 3, 30),    # 13 Première Coupe du Monde
    (20, 5, 25),    # 14 Plantes comestibles (%)
]

N_PARTICIPANTS = 12
W_ANCRAGE = 0.3
GRAINE = 42

rng = np.random.default_rng(GRAINE)

colonnes = [
    "participant_id", "question_id", "condition",
    "ancre_affichee", "estimation",
]

lignes = []
for p in range(1, N_PARTICIPANTS + 1):
    pid = f"P{p:02d}"
    for i, (vraie, basse, haute) in enumerate(PERGUNTAS, start=1):
        condition = "haute" if rng.random() < 0.5 else "basse"
        ancre = haute if condition == "haute" else basse
        bruit = rng.normal(0, 0.06 * vraie)
        estimation = vraie * (1 - W_ANCRAGE) + ancre * W_ANCRAGE + bruit
        estimation = int(round(max(0, estimation)))
        lignes.append([pid, i, condition, ancre, estimation])

sortie = Path("dados_exemplo.csv")
with sortie.open("w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(colonnes)
    writer.writerows(lignes)

print(f"{sortie} généré : {len(lignes)} lignes ({N_PARTICIPANTS} participants × {len(PERGUNTAS)} questions).")
