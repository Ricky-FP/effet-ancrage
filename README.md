# Effet d'Ancrage : Expérience Cognitive en Ligne

**Auteur :** Ricardo Pineiro

Une expérience cognitive en ligne complète et **gamifiée** sur l'**effet d'ancrage**, basée sur l'étude classique de Tversky et Kahneman (1974). L'expérience tourne sur un site statique (GitHub Pages) et collecte automatiquement les données dans un backend gratuit (Firebase Realtime Database).

**Fonctionnalités :**
- 🌍 Thème géographie / jeu : écran d'accueil chaleureux, **pseudo** au début, barre de progression.
- 🎡 **Roue de la fortune** (segments de 5 à 100) affichant tous les nombres ; elle s'arrête sur l'une des deux ancres de chaque question.
- 🏆 **Statistiques** du joueur et **classement** (top 5 + position) à la fin.
- 🌐 Interface en **3 langues** : français (défaut), anglais, portugais.

> 🔗 **Lien de l'expérience publiée :** `https://Ricky-FP.github.io/effet-ancrage/`

---

## 1. Introduction

L'**effet d'ancrage** est un biais cognitif selon lequel l'estimation numérique d'une personne est systématiquement influencée par une valeur initiale arbitraire — l'« ancre » — même lorsque cette valeur est connue pour être aléatoire ou sans rapport avec la question posée.

Tversky et Kahneman (1974) ont démontré ce phénomène dans une série d'expériences. Dans l'une d'elles, les participants faisaient tourner une **roue de la fortune** truquée pour ne s'arrêter que sur **10** ou **65**, puis devaient estimer le pourcentage de pays africains membres de l'ONU. Les participants ayant vu **65** ont produit des estimations moyennes **significativement plus élevées** que ceux ayant vu **10**, alors que le nombre était clairement aléatoire.

Ce projet reproduit ce paradigme dans un format étendu et ludique : **13 questions** variées, chacune avec **deux ancres possibles**.

---

## 2. Méthode

### 2.1 Plan expérimental

- **Plan :** **intra-sujets** (within-subjects). Chaque participant répond aux **13 questions**.
- **Manipulation :** pour chaque question, la roue s'arrête au hasard sur **l'une de deux ancres** (basse ou haute).
- **Équilibrage :** la séquence basse/haute est générée de façon **équilibrée** (6 basses / 7 hautes) **sans deux ancres basses consécutives**.

### 2.2 Participants

- **Échantillon cible :** N ≈ 10–20 participants, recrutés de manière opportuniste.

### 2.3 Matériel

- Page web single-page en **HTML, CSS et JavaScript purs** (vanilla), sans dépendances.
- **Roue de la fortune** en SVG/CSS : 20 segments (5, 10, 15… 100) affichant tous les nombres ; la roue s'arrête sur l'une des **deux ancres** de la question.
- **Pseudo** demandé au début (anonyme), **statistiques** et **classement** à la fin.
- Backend : **Firebase Realtime Database** (plan Spark).

### 2.4 Procédure

1. **Accueil** — pseudo + sélecteur de langue, bouton « C'est parti ! ».
2. **Consentement** — explication et acceptation.
3. **Instructions** — déroulement en 3 étapes.
4. **13 questions** — pour chacune :
   1. 🎡 faire tourner la roue (elle s'arrête sur l'ancre basse ou haute) ;
   2. répondre à la **question de comparaison** (« supérieur ou inférieur à [ancre] ? ») ;
   3. donner sa **meilleure estimation**.
5. **Débriefing** — révélation « Vous avez été trompé ! », explication du but réel, **statistiques du joueur** et **classement** (top 5).

**Variable dépendante :** l'estimation numérique de chaque question.

### 2.5 Les 13 questions

> 🔒 Les valeurs réelles ne sont **jamais** montrées aux participants ; elles servent uniquement au score final.

| # | Question | Ancre basse | Ancre haute |
|---|----------|-------------|-------------|
| 1 | Pourcentage de la population mondiale vivant en Asie | 10 | 65 |
| 2 | Nombre de pays africains membres de l'ONU | 10 | 70 |
| 3 | Population de la Turquie (millions) | 30 | 80 |
| 4 | Pourcentage de personnes ayant accès à Internet | 15 | 70 |
| 5 | Pourcentage d'électricité mondiale d'origine renouvelable | 10 | 50 |
| 6 | Pourcentage des espèces animales qui sont des insectes | 25 | 75 |
| 7 | Nombre de pays frontaliers de la Russie | 5 | 25 |
| 8 | Nombre de pays sans accès à la mer (enclavés) | 10 | 60 |
| 9 | Nombre de pays ayant l'espagnol comme langue officielle | 5 | 25 |
| 10 | Pourcentage du plastique jamais produit qui a été recyclé | 5 | 30 |
| 11 | Nombre de fuseaux horaires en Russie | 5 | 20 |
| 12 | Pays ayant participé à la première Coupe du Monde FIFA (1930) | 5 | 30 |
| 13 | Pourcentage d'espèces de plantes comestibles pour l'humain | 5 | 25 |

### 2.6 Score et classement (gamification)

- À la fin, un **score (0–100)** est calculé à partir de la **précision moyenne** des estimations (plus l'estimation est proche de la valeur réelle, plus le score est élevé).
- Le pseudo et le score sont enregistrés dans un nœud public **`placar`**, affiché en **top 5** avec la position du joueur.

---

## 3. Résultats

> ⚠️ **Note :** résultats calculés avec les **données d'exemple** (`analysis/dados_exemplo.csv`, N = 12, 156 observations) pour démontrer le flux d'analyse. Remplacez par les données réelles puis relancez.

### 3.1 Statistiques descriptives

| Condition   | n  | Moyenne | Écart-type | Médiane | Min. | Max. |
|-------------|----|---------|------------|---------|------|------|
| Ancre basse | 68 | 31,43   | 19,81      | 30,0    | 7    | 69   |
| Ancre haute | 88 | 39,69   | 24,25      | 34,5    | 13   | 91   |

### 3.2 Standardisation par question (z-scores)

Chaque estimation est **standardisée (z-score) au sein de sa question** pour rendre comparables des questions d'échelles différentes :

| Condition   | z moyen | Écart-type | Médiane |
|-------------|---------|------------|---------|
| Ancre basse | −1,03   | 0,47       | −1,06   |
| Ancre haute | +0,80   | 0,40       | +0,79   |

### 3.3 Test statistique (intra-sujets)

- **Test t apparié** sur les z-scores moyens par participant : `t(11) = 26,35, p < 0,001`.
- **Test de Wilcoxon (apparié)** : `W = 0, p = 0,0005`.
- **Taille d'effet (d de Cohen apparié)** : `d = 7,61` (effet très important).

### 3.4 Graphique

![Boxplot des z-scores moyens par condition](analysis/boxplot.png)

---

## 4. Discussion

Les résultats sont cohérents avec l'hypothèse de l'effet d'ancrage : pour les mêmes participants, les questions accompagnées d'une ancre **haute** produisent des estimations significativement plus élevées que celles accompagnées d'une ancre **basse**, avec un effet de très grande ampleur.

Le design intra-sujets est un atout : chaque participant étant son propre témoin, les différences individuelles sont contrôlées, renforçant l'attribution causale à l'ancre.

### Limites

- **Échantillon réduit** (N ≈ 10–20) : généralisation limitée.
- **Échantillon de convenance** : non représentatif.
- **Environnement non contrôlé** : distractions, appareils variés.
- **Connaissance préalable possible** de l'effet d'ancrage ou de certaines réponses.

### Conclusion

Malgré ses limites, l'expérience démontre de façon claire et reproductible l'effet d'ancrage : un nombre arbitraire, présenté comme le résultat d'une « roue de la fortune », influence fortement les estimations numériques.

---

## 5. Comment reproduire

### 5.1 Configurer Firebase

1. Créez un projet sur [console.firebase.google.com](https://console.firebase.google.com) (plan Spark).
2. **Build → Realtime Database → Create Database**.
3. Onglet **Rules** : collez le contenu de `firebase.rules` :
   ```json
   {
     "rules": {
       "participants": { ".read": false, ".write": true },
       "placar":       { ".read": true,  ".write": true }
     }
   }
   ```
   - `participants` : **écriture seule** (données brutes privées).
   - `placar` : **lecture + écriture** (pour le classement public).
4. Copiez l'**URL de la base** et remplacez `FIREBASE_URL` dans `script.js`.

### 5.2 Publier sur GitHub Pages

1. Créez un dépôt public et envoyez ces fichiers.
2. **Settings → Pages → Deploy from a branch → `main`, `/ (root)`**.
3. Site : `https://VOTRE-UTILISATEUR.github.io/NOM-DU-DEPOT/`.

### 5.3 Exporter les données

- Console Firebase → **Realtime Database → Data → ⋮ → Export JSON**.
- Nœud `participants` : un enregistrement par joueur (avec ses 13 réponses).
- Nœud `placar` : `{ nickname, score, timestamp }` pour le classement.

### 5.4 Lancer l'analyse

```bash
cd analysis
pip install -r ../requirements.txt
python analyze.py dados_exemplo.csv   # CSV long OU export JSON Firebase
```

Le script standardise les estimations par question et exécute un **test t apparié**,
un **Wilcoxon apparié** et calcule le **d de Cohen apparié**.

### 5.5 Regénérer les données d'exemple

```bash
python gerar_dados_exemplo.py
```

---

## 6. Structure du dépôt

```
.
├── index.html                  # Écrans : accueil, consentement, instructions, 13 questions, débriefing
├── style.css                   # Thème géographie/gamifié + animation de la roue
├── script.js                   # Logique, i18n (FR/EN/PT), 13 questions, score, classement, envoi Firebase
├── firebase.rules              # Règles Firebase (participants privé / placar public)
├── README.md                   # Rapport complet + instructions
├── requirements.txt            # Dépendances de l'analyse
└── analysis/
    ├── analyze.py              # Analyse intra-sujets (test t apparié, Wilcoxon, d de Cohen)
    ├── gerar_dados_exemplo.py  # Générateur de données d'exemple
    ├── dados_exemplo.csv       # Données de démonstration (N = 12)
    └── boxplot.png             # Graphique généré
```

---

## 7. Références

Tversky, A., & Kahneman, D. (1974). *Judgment under Uncertainty: Heuristics and Biases.* Science, 185(4157), 1124–1131.

---

## Licence

MIT — utilisation libre à des fins académiques.
