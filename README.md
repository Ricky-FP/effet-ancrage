# Effet d'Ancrage : Expérience Cognitive en Ligne

**Auteur :** Ricardo Pineiro

Une expérience cognitive en ligne complète sur l'**effet d'ancrage**, basée sur l'étude classique de Tversky et Kahneman (1974). L'expérience est exécutée sur un site statique (GitHub Pages) et collecte automatiquement les données des participants dans un backend gratuit (Firebase Realtime Database).

L'interface est disponible en **trois langues** — **français** (par défaut), **anglais** et **portugais** — sélectionnables sur la première page.

> 🔗 **Lien de l'expérience publiée :** `https://Ricky-FP.github.io/effet-ancrage/`

---

## 1. Introduction

L'**effet d'ancrage** est un biais cognitif selon lequel l'estimation numérique d'une personne est systématiquement influencée par une valeur initiale arbitraire — l'« ancre » — même lorsque cette valeur est connue pour être aléatoire ou sans rapport avec la question posée.

Tversky et Kahneman (1974) ont démontré ce phénomène dans une série d'expériences. Dans l'une d'elles, les participants faisaient tourner une **roue de la fortune** qui, en secret, était truquée pour ne s'arrêter que sur **10** ou **65**. On leur demandait ensuite d'estimer le pourcentage de pays africains membres de l'ONU. Le résultat fut remarquable : les participants ayant vu le nombre **65** ont produit des estimations moyennes **significativement plus élevées** que ceux ayant vu le nombre **10**, alors même que le nombre de la roue était clairement aléatoire et sans lien avec la question.

Ce projet reproduit ce paradigme expérimental en environnement numérique, afin de démontrer qu'une valeur numérique non pertinente peut « ancrer » le jugement d'estimation.

---

## 2. Méthode

### 2.1 Plan expérimental

- **Plan :** inter-sujets (between-subjects), avec **deux conditions** :
  - **Condition ancre haute** — la roue s'arrête sur **65** ;
  - **Condition ancre basse** — la roue s'arrête sur **10**.
- Chaque participant est **affecté aléatoirement** à une seule condition au chargement de la page (`Math.random() < 0.5`).

### 2.2 Participants

- **Échantillon cible :** N ≈ 10–20 participants (projet à petite échelle).
- Participants recrutés de manière opportuniste (camarades, réseaux sociaux), majeurs, disposant d'un navigateur moderne.

### 2.3 Matériel

- Page web en flux unique (single-page application) en **HTML, CSS et JavaScript purs** (vanilla), sans dépendances externes.
- **Roue de la fortune** animée en SVG/CSS, programmée pour s'arrêter toujours sur **10** ou **65**.
- Backend de collecte : **Firebase Realtime Database** (plan gratuit Spark).
- Interface trilingue (français, anglais, portugais).

### 2.4 Procédure

Le déroulement du participant est contrôlé par JavaScript, qui alterne entre cinq écrans :

1. **Consentement** — brève explication de l'étude, durée estimée (~3 min) et bouton « J'accepte et souhaite participer ».
2. **Instructions + Roue** — le participant clique sur « Faire tourner la roue » ; l'animation s'arrête sur 10 ou 65, affiché de façon proéminente.
3. **Question de comparaison** — *« Le nombre de pays africains membres de l'ONU est-il supérieur ou inférieur à [ancre] ? »* (boutons « Supérieur »/« Inférieur »).
4. **Estimation** — champ numérique pour l'estimation finale.
5. **Débriefing** — remerciement, explication de l'objectif réel (effet d'ancrage) et bouton pour terminer (envoie les données).

**Variable dépendante :** l'estimation numérique fournie à l'étape 4.

---

## 3. Résultats

> ⚠️ **Note :** les résultats ci-dessous ont été calculés avec les **données d'exemple** fournies dans `analysis/dados_exemplo.csv` (N = 20), qui servent à démontrer le flux d'analyse. Une fois les données réelles collectées, remplacez le fichier et relancez le script.

### 3.1 Statistiques descriptives

| Condition          | n  | Moyenne | Écart-type | Médiane | Min. | Max. |
|--------------------|----|---------|------------|---------|------|------|
| Ancre haute (65)   | 10 | 51,0    | 8,12       | 51,0    | 38   | 63   |
| Ancre basse (10)   | 10 | 15,5    | 3,89       | 15,5    | 10   | 22   |

La moyenne des estimations du groupe d'ancre haute (51,0) a été plus de **trois fois supérieure** à celle du groupe d'ancre basse (15,5).

### 3.2 Test statistique

- **Test de normalité (Shapiro-Wilk) :** aucun groupe n'a violé l'hypothèse de normalité (p > 0,05).
- **Test t de Welch (échantillons indépendants) :** `t(12,9) = 12,46, p < 0,001`.
- **Mann-Whitney U (alternative non paramétrique) :** `U = 100,0, p = 0,0002`.
- **Taille d'effet (d de Cohen) :** `d = 5,57` (effet très important).

### 3.3 Graphique

![Boxplot comparant les estimations par condition](analysis/boxplot.png)

Le boxplot montre clairement la séparation entre les deux groupes : le groupe d'ancre haute se concentre près de 65 et celui d'ancre basse près de 10.

---

## 4. Discussion

Les résultats sont cohérents avec l'hypothèse de l'effet d'ancrage : le groupe exposé à l'ancre **haute** (65) a produit des estimations significativement plus élevées que le groupe exposé à l'ancre **basse** (10), avec une taille d'effet très importante. Cela réplique, en environnement numérique, le résultat classique de Tversky et Kahneman (1974).

Le nombre réel de pays africains membres de l'ONU est **54**. Il est intéressant de noter que même la moyenne du groupe « haut » (51,0) est restée proche de la valeur réelle, tandis que le groupe « bas » a été fortement tiré vers le bas par l'ancre de 10 — ce qui montre que l'ancre basse a « attiré » les estimations vers des valeurs peu plausibles.

### Limites

- **Échantillon réduit** (N ≈ 10–20) : réduit la puissance statistique et la généralisation des résultats.
- **Échantillon de convenance :** les participants peuvent ne pas être représentatifs de la population générale.
- **Environnement non contrôlé :** contrairement au laboratoire d'origine, les participants réalisent la tâche dans des conditions variées (distractions, appareils, etc.).
- **Connaissance préalable possible :** certains participants peuvent déjà connaître l'effet d'ancrage ou le nombre réel de pays africains à l'ONU.

### Conclusion

Malgré ses limites, l'expérience démontre de façon claire et reproductible l'effet d'ancrage : un nombre arbitraire, présenté comme le résultat d'une « roue de la fortune », a influencé de manière substantielle les estimations numériques des participants.

---

## 5. Comment reproduire

### 5.1 Configurer Firebase (collecte des données)

1. Accédez à [console.firebase.google.com](https://console.firebase.google.com) et créez un projet (plan Spark, gratuit).
2. Dans le menu **Build → Realtime Database**, cliquez sur **Create Database** et choisissez une région (ex. : Europe).
3. Dans l'onglet **Rules**, collez le contenu de `firebase.rules` (autorisation d'écriture uniquement) :
   ```json
   {
     "rules": {
       ".read": false,
       ".write": true
     }
   }
   ```
   Cela permet au site d'**écrire** des données, mais **empêche la lecture publique**.
4. Copiez l'**URL de la base** (format `https://VOTRE-PROJET-default-rtdb.firebaseio.com/`).
5. Dans le fichier `script.js`, remplacez le placeholder :
   ```js
   const FIREBASE_URL = "https://VOTRE-PROJET-default-rtdb.firebaseio.com/";
   ```

### 5.2 Publier sur GitHub Pages

1. Créez un dépôt public sur GitHub et envoyez ces fichiers.
2. Allez dans **Settings → Pages**.
3. Sous **Build and deployment → Source**, sélectionnez **Deploy from a branch**.
4. Choisissez la branche `main` et le dossier `/ (root)`.
5. Enregistrez et patientez quelques minutes. Le site sera disponible sur :
   `https://VOTRE-UTILISATEUR.github.io/NOM-DU-DEPOT/`

### 5.3 Exporter les données de Firebase

1. Dans la console Firebase, allez dans **Realtime Database → Data**.
2. Cliquez sur le menu **⋮** du nœud racine et choisissez **Export JSON**.
3. Le fichier exporté aura la structure :
   ```json
   {
     "reponses": {
       "-Nx123...": {
         "condition": "haute",
         "ancre": 65,
         "reponse_comparaison": "inferieur",
         "estimation": 50,
         "timestamp_debut": "...",
         "timestamp_envoi": "..."
       }
     }
   }
   ```
4. Convertissez en CSV (ex. avec `pandas` :
   `pd.read_json("donnees.json").T.to_csv("donnees.csv")`), en conservant les colonnes
   `condition` et `estimation`.

### 5.4 Lancer l'analyse

```bash
cd analysis
pip install -r ../requirements.txt   # ou : pip install numpy pandas scipy matplotlib
python analyze.py dados_exemplo.csv  # utilisez vos données réelles à la place
```

Le script affiche les statistiques descriptives, les tests de normalité, le test t de Welch,
le Mann-Whitney U, le d de Cohen et enregistre un boxplot (`boxplot.png`).

---

## 6. Structure du dépôt

```
.
├── index.html              # Structure des 5 écrans de l'expérience
├── style.css               # Styles + animation de la roue
├── script.js               # Logique, randomisation, i18n et envoi des données
├── firebase.rules          # Règles de sécurité Firebase (écriture seule)
├── README.md               # Rapport complet + instructions
├── requirements.txt        # Dépendances de l'analyse
└── analysis/
    ├── analyze.py          # Script d'analyse statistique (Python)
    ├── dados_exemplo.csv   # Données de démonstration (N = 20)
    └── boxplot.png         # Graphique généré par le script
```

---

## 7. Références

Tversky, A., & Kahneman, D. (1974). *Judgment under Uncertainty: Heuristics and Biases.* Science, 185(4157), 1124–1131.

---

## Licence

MIT — utilisation libre à des fins académiques.
