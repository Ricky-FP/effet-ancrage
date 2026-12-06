# Effet d'Ancrage : Expérience Cognitive en Ligne

**Auteur :** Ricardo Pineiro

Une expérience cognitive en ligne complète et gamifiée sur l'**effet d'ancrage**, basée sur l'étude classique de Tversky et Kahneman (1974). L'expérience est exécutée sur un site statique (GitHub Pages) et collecte automatiquement les données des participants dans un backend gratuit (Firebase Realtime Database).

L'interface est disponible en **trois langues** — **français** (par défaut), **anglais** et **portugais** — sélectionnables dès la première page.

> 🔗 **Lien de l'expérience publiée :** `https://Ricky-FP.github.io/effet-ancrage/`

---

## 1. Introduction

L'**effet d'ancrage** est un biais cognitif selon lequel l'estimation numérique d'une personne est systématiquement influencée par une valeur initiale arbitraire — l'« ancre » — même lorsque cette valeur est connue pour être aléatoire ou sans rapport avec la question posée.

Tversky et Kahneman (1974) ont démontré ce phénomène dans une série d'expériences. Dans l'une d'elles, les participants faisaient tourner une **roue de la fortune** qui, en secret, était truquée pour ne s'arrêter que sur **10** ou **65**. On leur demandait ensuite d'estimer le pourcentage de pays africains membres de l'ONU. Le résultat fut remarquable : les participants ayant vu le nombre **65** ont produit des estimations moyennes **significativement plus élevées** que ceux ayant vu le nombre **10**, alors même que le nombre de la roue était clairement aléatoire et sans lien avec la question.

Ce projet reproduit ce paradigme dans un format étendu et ludique : **14 questions** variées (géographie, science, sport, économie), chacune avec ses **deux ancres possibles**.

---

## 2. Méthode

### 2.1 Plan expérimental

- **Plan :** **intra-sujets** (within-subjects). Chaque participant répond aux **14 questions**.
- **Manipulation :** pour chaque question, la roue s'arrête au hasard sur **l'une de deux ancres** :
  - **Ancre basse** (valeur plus petite) ;
  - **Ancre haute** (valeur plus grande).
- L'affectation basse/haute est **aléatoire et indépendante** à chaque question (50/50).

### 2.2 Participants

- **Échantillon cible :** N ≈ 10–20 participants.
- Recrutement opportuniste (camarades, réseaux sociaux), majeurs, disposant d'un navigateur moderne.

### 2.3 Matériel

- Page web en flux unique (single-page application) en **HTML, CSS et JavaScript purs** (vanilla), sans dépendances externes.
- **Roue de la fortune** animée en SVG/CSS, reconstruite à chaque question avec ses deux ancres.
- Thème visuel **géographie / gamifié** : écran d'accueil chaleureux, barre de progression, chronomètre (≈ 30 s/question).
- Backend de collecte : **Firebase Realtime Database** (plan gratuit Spark).

### 2.4 Procédure

1. **Accueil** — écran convivial (« Salut ! Merci beaucoup d'être là pour participer 🙌 ») avec sélecteur de langue.
2. **Consentement** — explication de l'étude et bouton « J'accepte et souhaite participer ».
3. **Instructions** — déroulement en 3 étapes.
4. **14 questions** — pour chacune :
   1. 🎡 le participant fait tourner la roue (elle s'arrête sur l'ancre basse ou haute) ;
   2. il répond à la **question de comparaison** (« supérieur ou inférieur à [ancre] ? ») ;
   3. il donne sa **meilleure estimation** numérique (≈ 30 s).
5. **Débriefing** — remerciement et explication de l'objectif réel ; envoi des données.

**Variable dépendante :** l'estimation numérique de chaque question.

### 2.5 Les 14 questions

> 🔒 Les valeurs réelles ne sont **jamais** montrées aux participants ; elles figurent ici pour référence.

| # | Question | Ancre basse | Ancre haute |
|---|----------|-------------|-------------|
| 1 | Pourcentage de la population mondiale vivant en Asie | 10 | 65 |
| 2 | Nombre de pays africains membres de l'ONU | 10 | 70 |
| 3 | Population de la Turquie (millions) | 30 | 80 |
| 4 | Pourcentage de personnes ayant accès à Internet | 15 | 70 |
| 5 | Pourcentage d'électricité mondiale d'origine renouvelable | 10 | 50 |
| 6 | Pourcentage des espèces animales qui sont des insectes | 25 | 75 |
| 7 | Nombre de pays frontaliers de la Russie | 3 | 25 |
| 8 | Nombre de pays sans accès à la mer (enclavés) | 10 | 60 |
| 9 | Nombre de pays ayant l'espagnol comme langue officielle | 3 | 25 |
| 10 | Pourcentage du plastique jamais produit qui a été recyclé | 5 | 30 |
| 11 | Nombre de fuseaux horaires en Russie | 3 | 20 |
| 12 | Nombre de pays membres de l'OPEP (Organisation des pays exportateurs de pétrole) | 3 | 20 |
| 13 | Pays ayant participé à la première Coupe du Monde FIFA (1930) | 3 | 30 |
| 14 | Pourcentage d'espèces de plantes comestibles pour l'humain | 5 | 25 |

---

## 3. Résultats

> ⚠️ **Note :** les résultats ci-dessous ont été calculés avec les **données d'exemple** (`analysis/dados_exemplo.csv`, N = 12, 168 observations), qui servent à démontrer le flux d'analyse. Une fois les données réelles collectées, remplacez le fichier et relancez le script.

### 3.1 Statistiques descriptives

| Condition   | n  | Moyenne | Écart-type | Médiane | Min. | Max. |
|-------------|----|---------|------------|---------|------|------|
| Ancre basse | 77 | 25,25   | 18,73      | 15,0    | 7    | 72   |
| Ancre haute | 91 | 42,68   | 26,09      | 36,0    | 13   | 96   |

### 3.2 Standardisation par question (z-scores)

Comme les questions ont des échelles très différentes (pourcentages, millions, comptages), chaque estimation est **standardisée (z-score) au sein de sa question**. On obtient alors une mesure comparable entre toutes les questions :

| Condition   | z moyen | Écart-type | Médiane |
|-------------|---------|------------|---------|
| Ancre basse | −0,97   | 0,44       | −0,90   |
| Ancre haute | +0,82   | 0,48       | +0,85   |

### 3.3 Test statistique (intra-sujets)

- **Test t apparié** sur les z-scores moyens par participant : `t(11) = 27,78, p < 0,001`.
- **Test de Wilcoxon (apparié)** : `W = 0, p = 0,0005`.
- **Taille d'effet (d de Cohen apparié)** : `d = 8,02` (effet très important).

Les estimations sont **significativement plus élevées** avec l'ancre haute qu'avec l'ancre basse, à l'intérieur des mêmes participants.

### 3.4 Graphique

![Boxplot des z-scores moyens par condition](analysis/boxplot.png)

---

## 4. Discussion

Les résultats sont cohérents avec l'hypothèse de l'effet d'ancrage : pour les mêmes participants, les questions accompagnées d'une ancre **haute** ont produit des estimations significativement plus élevées que celles accompagnées d'une ancre **basse**. L'effet, mesuré sur des estimations standardisées, est de très grande ampleur (d ≈ 8).

Le design intra-sujets est ici un atout : chaque participant étant son propre témoin, les différences individuelles (connaissances, tendance à donner des nombres grands ou petits) sont contrôlées, ce qui renforce l'attribution causale à l'ancre.

### Limites

- **Échantillon réduit** (N ≈ 10–20) : limite la généralisation.
- **Échantillon de convenance** : non représentatif de la population générale.
- **Environnement non contrôlé** : distractions, appareils variés.
- **Connaissance préalable possible** de l'effet d'ancrage ou de certaines réponses.
- **Ancres parfois proches de la valeur réelle** : certaines questions (ex. insectes ≈ 80 %, ancre haute 75) peuvent réduire la surprise.

### Conclusion

Malgré ses limites, l'expérience démontre de façon claire et reproductible l'effet d'ancrage : un nombre arbitraire, présenté comme le résultat d'une « roue de la fortune », influence fortement les estimations numériques, même sur des questions variées.

---

## 5. Comment reproduire

### 5.1 Configurer Firebase (collecte des données)

1. Accédez à [console.firebase.google.com](https://console.firebase.google.com) et créez un projet (plan Spark, gratuit).
2. Dans **Build → Realtime Database**, cliquez sur **Create Database** et choisissez une région.
3. Dans l'onglet **Rules**, collez le contenu de `firebase.rules` (écriture seule) :
   ```json
   { "rules": { ".read": false, ".write": true } }
   ```
4. Copiez l'**URL de la base** (format `https://VOTRE-PROJET-default-rtdb.firebasedatabase.app/`).
5. Dans `script.js`, remplacez le placeholder `FIREBASE_URL`.

### 5.2 Publier sur GitHub Pages

1. Créez un dépôt public et envoyez ces fichiers.
2. **Settings → Pages → Source : Deploy from a branch → branch `main`, dossier `/ (root)`**.
3. Le site sera sur `https://VOTRE-UTILISATEUR.github.io/NOM-DU-DEPOT/`.

### 5.3 Exporter les données de Firebase

1. Console Firebase → **Realtime Database → Data → ⋮ → Export JSON**.
2. Structure exportée :
   ```json
   {
     "participants": {
       "-Nx123...": {
         "participant_id": "P...",
         "langue": "fr",
         "timestamp_debut": "...",
         "reponses": [
           { "question_id": 1, "condition": "haute",
             "ancre_affichee": 65, "estimation": 58 }
         ]
       }
     }
   }
   ```

### 5.4 Lancer l'analyse

```bash
cd analysis
pip install -r ../requirements.txt   # numpy pandas scipy matplotlib
python analyze.py dados_exemplo.csv   # CSV long OU export JSON de Firebase
```

Le script accepte aussi bien le **CSV long** que l'**export JSON** de Firebase.
Il standardise les estimations par question et exécute un **test t apparié**,
un **Wilcoxon apparié** et calcule le **d de Cohen apparié**.

### 5.5 (Optionnel) Regénérer les données d'exemple

```bash
python gerar_dados_exemplo.py
```

---

## 6. Structure du dépôt

```
.
├── index.html                  # Écrans : accueil, consentement, instructions, 14 questions, débriefing
├── style.css                   # Thème géographie/gamifié + animation de la roue
├── script.js                   # Logique, i18n (FR/EN/PT), 14 questions, chronomètre, envoi Firebase
├── firebase.rules              # Règles de sécurité Firebase (écriture seule)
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
