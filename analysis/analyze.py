#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Análise do experimento do Efeito de Ancoragem (Tversky & Kahneman, 1974).

Uso:
    python analyze.py [caminho/para/dados.csv]

Se nenhum caminho for informado, usa "dados.csv" na pasta atual.

O CSV esperado deve conter, no mínimo, as colunas:
    condicao               -> "alta" ou "baixa"
    estimativa             -> número inteiro (variável dependente)
    (opcional) resposta_comparacao, ancora, timestamp_*

Saídas:
    - Estatísticas descritivas por condição (n, média, dp, mediana, IQR)
    - Teste de normalidade (Shapiro-Wilk) por grupo
    - Teste t de Student (Welch) para amostras independentes
    - Teste de Mann-Whitney U (alternativa não paramétrica)
    - Tamanho do efeito (Cohen's d)
    - Boxplot salvo em "boxplot.png"
"""

import sys
from pathlib import Path

# Garante saída UTF-8 em qualquer plataforma (Windows, Linux, macOS)
if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

import matplotlib
matplotlib.use("Agg")  # não exige interface gráfica
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from scipy import stats


def carregar_dados(caminho: str) -> pd.DataFrame:
    df = pd.read_csv(caminho)
    obrigatorias = {"condicao", "estimativa"}
    faltando = obrigatorias - set(df.columns)
    if faltando:
        raise ValueError(f"Colunas obrigatórias ausentes no CSV: {sorted(faltando)}")

    df["condicao"] = df["condicao"].astype(str).str.strip().str.lower()
    df["estimativa"] = pd.to_numeric(df["estimativa"], errors="coerce")
    df = df.dropna(subset=["estimativa"])

    validas = {"alta", "baixa"}
    if not set(df["condicao"].unique()).issubset(validas):
        raise ValueError("A coluna 'condicao' deve conter apenas 'alta' e 'baixa'.")

    return df


def descritivas(df: pd.DataFrame) -> pd.DataFrame:
    return (
        df.groupby("condicao")["estimativa"]
        .agg(
            n="count",
            media="mean",
            desvio_padrao="std",
            mediana="median",
            q1=lambda s: s.quantile(0.25),
            q3=lambda s: s.quantile(0.75),
            minimo="min",
            maximo="max",
        )
        .assign(iqr=lambda d: d["q3"] - d["q1"])
    )


def cohens_d(a: pd.Series, b: pd.Series) -> float:
    na, nb = len(a), len(b)
    va, vb = a.var(ddof=1), b.var(ddof=1)
    sp = np.sqrt(((na - 1) * va + (nb - 1) * vb) / (na + nb - 2))
    return (a.mean() - b.mean()) / sp


def main() -> None:
    caminho = sys.argv[1] if len(sys.argv) > 1 else "dados.csv"
    df = carregar_dados(caminho)

    alta = df.loc[df["condicao"] == "alta", "estimativa"]
    baixa = df.loc[df["condicao"] == "baixa", "estimativa"]

    print("=" * 68)
    print("ANÁLISE DO EFEITO DE ANCORAGEM (Tversky & Kahneman, 1974)")
    print(f"Arquivo de dados: {caminho}")
    print(f"N total: {len(df)}")
    print("=" * 68)

    print("\n--- Estatísticas descritivas por condição ---")
    print(descritivas(df).round(2).to_string())

    print("\n--- Teste de normalidade (Shapiro-Wilk) ---")
    for nome, grupo in [("Âncora alta (65)", alta), ("Âncora baixa (10)", baixa)]:
        if len(grupo) >= 3:
            w, p = stats.shapiro(grupo)
            print(f"  {nome}: W = {w:.3f}, p = {p:.3f}")
        else:
            print(f"  {nome}: amostra muito pequena para o teste (n = {len(grupo)})")

    print("\n--- Comparação entre grupos ---")
    res_t = stats.ttest_ind(alta, baixa, equal_var=False)  # Welch
    t, p_t, df_t = res_t.statistic, res_t.pvalue, res_t.df
    print(f"  Teste t (Welch, independente): t({df_t:.1f}) = {t:.3f}, p = {p_t:.4f}")

    u, p_u = stats.mannwhitneyu(alta, baixa, alternative="two-sided")
    print(f"  Mann-Whitney U: U = {u:.1f}, p = {p_u:.4f}")

    d = cohens_d(alta, baixa)
    print(f"  Tamanho do efeito (Cohen's d): {d:.3f}")

    alpha = 0.05
    print("\n--- Conclusão ---")
    if p_t < alpha:
        print(f"  O teste t foi significativo (p = {p_t:.4f} < {alpha}).")
        print("  As estimativas do grupo de âncora alta são significativamente")
        print("  maiores que as do grupo de âncora baixa -> efeito de ancoragem observado.")
    else:
        print(f"  O teste t NÃO foi significativo (p = {p_t:.4f} >= {alpha}).")
        print("  Não foi possível rejeitar a hipótese nula com os dados atuais.")

    # ---- Boxplot ----
    saida = Path("boxplot.png")
    dados = [alta.values, baixa.values]
    fig, ax = plt.subplots(figsize=(6, 5))
    bp = ax.boxplot(dados, tick_labels=["Âncora alta (65)", "Âncora baixa (10)"],
                    patch_artist=True, widths=0.5)
    for patch, cor in zip(bp["boxes"], ["#fca5a5", "#93c5fd"]):
        patch.set_facecolor(cor)
    ax.set_ylabel("Estimativa (nº de países africanos na ONU)")
    ax.set_title("Estimativas por condição de ancoragem")
    ax.axhline(y=54, color="gray", linestyle="--", linewidth=0.8, alpha=0.7)
    ax.text(0.02, 55, "valor real ≈ 54", fontsize=8, color="gray")
    fig.tight_layout()
    fig.savefig(saida, dpi=150)
    print(f"\nBoxplot salvo em: {saida.resolve()}")


if __name__ == "__main__":
    main()
