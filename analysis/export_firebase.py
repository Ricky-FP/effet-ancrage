#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Convertit l'export JSON de Firebase en CSV (format long).

Étapes pour obtenir le JSON :
  1. Console Firebase -> Realtime Database -> Data
  2. Menu ⋮ du nœud racine (ou du nœud "participants") -> Export JSON
  3. Enregistrez le fichier (ex. : export.json)

Utilisation :
    python export_firebase.py export.json [dados.csv]

Sortie : un CSV long, une ligne par (participant, question).
"""

import csv
import sys
from pathlib import Path

import json as _json


def main() -> None:
    entrada = sys.argv[1] if len(sys.argv) > 1 else "export.json"
    saida = sys.argv[2] if len(sys.argv) > 2 else "dados.csv"

    with open(entrada, encoding="utf-8") as f:
        brut = _json.load(f)

    # Le nœud racine de l'export contient "participants" et/ou "placar"
    noeud = brut.get("participants", brut)

    colunas = [
        "participant_id", "nickname", "score", "langue",
        "question_id", "dominio", "condition",
        "ancre_basse", "ancre_haute", "ancre_affichee",
        "reponse_comparaison", "estimation", "temps_ms",
    ]

    linhas = []
    for chave, part in noeud.items():
        if not isinstance(part, dict):
            continue
        pid = part.get("participant_id", chave)
        nickname = part.get("nickname", "")
        score = part.get("score", "")
        langue = part.get("langue", "")
        for r in part.get("reponses", []):
            linhas.append({
                "participant_id": pid,
                "nickname": nickname,
                "score": score,
                "langue": langue,
                "question_id": r.get("question_id"),
                "dominio": r.get("dominio"),
                "condition": r.get("condition"),
                "ancre_basse": r.get("ancre_basse"),
                "ancre_haute": r.get("ancre_haute"),
                "ancre_affichee": r.get("ancre_affichee"),
                "reponse_comparaison": r.get("reponse_comparaison"),
                "estimation": r.get("estimation"),
                "temps_ms": r.get("temps_ms"),
            })

    if not linhas:
        print("Aucune réponse trouvée dans le fichier.")
        return

    with open(saida, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=colunas)
        writer.writeheader()
        writer.writerows(linhas)

    print(f"CSV généré : {saida} ({len(linhas)} lignes)")


if __name__ == "__main__":
    main()
