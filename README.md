# Codémon · la ligue des elfes

Site statique qui gamifie les journées d'entraînement **sans IA** (7 → 11 et 14 → 18 décembre).
Chaque exercice validé par le formateur fait capturer ou évoluer une créature. Les flashcards servent à réviser chaque journée.

🌐 Site : `https://coda-dijon.github.io/codemon/` · 🎯 [Demander une capture](../../issues/new?template=capture.yml)

---

## 🧝 Pour les étudiant·es

1. Ouvre l'**arène du jour** sur le site et résous un exercice **sans IA**. Chaque journée suit la même progression : 🟢 échauffement → 🟡 **le chapitre du jour du [calendrier de l'Avent Coda](https://codadvent.fr/)**, le cœur de la journée → 🔴 pour aller plus loin.
2. Clique sur **« Capturer »** à côté de l'exercice : un formulaire GitHub s'ouvre, avec l'exercice déjà choisi (par exemple « 10 décembre - Calorie Counting »). Ajoute le lien vers ton code et envoie.
3. Ta demande passe en **⏳ en attente**. Le formateur :
   - pose **✅** : capture validée, ta créature apparaît dans ton Codédex en quelques minutes ;
   - ou pose **🔁 à revoir** : lis son retour, corrige, puis commente **« corrigé »** dans l'issue.

### 🎲 L'ancrage du matin

Chaque matin, **40 minutes** d'ancrage sur le chapitre de la veille, construites en **4C** et suivies d'une mini rétro. À la fin de chaque chapitre, une personne est tirée au sort : elle seule prépare la session le soir même et l'anime le lendemain, avec le guide [`ancrage.md`](ancrage.md), aussi affiché sur la page **Ancrage** du site (`/ancrage/`). Le tirage a lieu sur la page `/tirage/` : chaque personne passe une fois avant que quiconque passe une deuxième fois.

### Une créature par journée, trois formes

Chaque journée a sa créature. Elle grandit au fil des exercices validés **ce jour-là** :

| Forme | Comment l'obtenir |
|---|---|
| Forme 1 (capture) | **un** exercice validé dans la journée, n'importe lequel |
| Forme 2 (évolution) | le 🟡 : le **chapitre du jour** du calendrier de l'Avent Coda |
| Forme 3 (finale) | **un exercice de chaque couleur** : un 🟢, le 🟡 et un 🔴 |

Pas besoin de tout faire : trois exercices bien choisis suffisent pour la forme finale.

<p align="center"><img src="docs/evolution.svg" width="900" alt="Évolution de la créature du 10 décembre : Grepou (forme 1, un exercice validé), puis Pipelin (forme 2, le chapitre du jour du calendrier validé), puis Unixaure (forme 3, un exercice de chaque couleur : vert, jaune et rouge), et la version shiny dorée d'Unixaure quand la contrainte du jour est respectée."></p>

Une créature en forme 2 ou 3 te donne aussi le **badge d'arène** de la journée (les petits hexagones colorés du classement).

### Ton Codédex, sur un exemple

Ton Codédex, c'est ta page perso : clique sur ton login dans le classement (ensuite, le lien « Mon Codédex » apparaît dans le menu). Suivons Léa le **10 décembre**, journée « ligne de commande ». La créature du jour est **Grepou**, qui évolue en **Pipelin** puis en **Unixaure**. Les exercices sont : 🟢 *Text Processing*, 🟡 *Unix command* (le chapitre 10 du calendrier de l'Avent), puis quatre 🔴 : *cron*, *Le script fantôme*, *Calorie Counting* et *Logistique Elfique*.

**10 h**. Léa a fait valider *Text Processing*, envoyé le chapitre du jour, et le formateur lui a renvoyé *Le script fantôme*. Son Codédex affiche, de haut en bas :

- **Mes demandes** : « 🔁 1 demande à revoir » (lien vers l'issue pour lire le retour) et « ⏳ 1 en attente de validation » ;
- **Prochain objectif** : « Valide le chapitre du jour 🟡 pour faire évoluer Grepou en Pipelin », avec un bouton qui ouvre directement l'exercice ;
- **Collection** : Grepou est capturé (forme 1, une pastille sur trois). Les journées pas encore jouées affichent une silhouette « ??? » ;
- **Progression**, jour 10, « 1/6 » : *Text Processing* ✅ Validé · *Unix command* ⏳ En attente · *cron* ⬜ À faire · *Le script fantôme* 🔁 À revoir · les deux derniers ⬜ À faire. Chaque ⬜ a un bouton « Demander une capture ».

**14 h**. Le formateur valide le chapitre du jour : Grepou devient **Pipelin** (forme 2) et Léa gagne le badge d'arène du 10. Son prochain objectif devient « Encore un exercice 🔴 pour faire évoluer Pipelin en Unixaure ».

**16 h**. Elle résout *Calorie Counting* uniquement avec des pipes, comme l'impose la contrainte du jour. Le formateur valide avec ✨ : avec un 🟢, le 🟡 et un 🔴, **Unixaure** (forme 3) apparaît en version dorée.

Bilan de la journée : 10 + 25 + 50 + 30 (shiny) = **115 XP**. Léa passe « Elfe confirmé ». *Le script fantôme* attend encore sa correction : une fois validé, il lui rapportera 50 XP de plus.

### Les XP

Chaque exercice validé rapporte des XP selon sa difficulté :

| Exercice validé | XP |
|---|---|
| 🟢 échauffement | 10 |
| 🟡 chapitre du jour du calendrier de l'Avent | 25 |
| 🔴 pour aller plus loin | 50 |
| ✨ bonus shiny (voir plus bas) | +30 |
| 👑 exercice boss du Conseil des 4 (vendredis 11 et 18) | +100 |

- Un exercice ne rapporte qu'**une fois**, même si tu le fais valider deux fois.
- Les XP fixent ton **niveau** : Elfe stagiaire (0), Elfe confirmé (100), Chasseur de Démogorgon (250), Gardien du Pôle Nord (500), Explorateur de l'Upside Down (800), Maître des rennes (1 100), Héros de Hawkins (1 500), Légende de Codémon (2 000). La barre sous ton profil indique combien il te manque pour le suivant.
- **Classement individuel** : XP décroissants. En cas d'égalité, celui qui a atteint son total en premier passe devant.
- **Classement par équipe** : la **moyenne** des XP des membres, pour que les petites équipes ne soient pas désavantagées.
- Les **flashcards ne rapportent pas d'XP** : seul le formateur valide une avancée. Elles servent à réviser, et tes réponses (« Je savais » / « À revoir ») restent dans ton navigateur, personne d'autre ne les voit.

### Le shiny ✨

Un shiny récompense la **manière**, pas seulement le résultat. Le formateur ajoute le label ✨ à une capture quand tu as respecté la **contrainte du jour**, affichée en haut de chaque arène :

- 10 décembre : aucun script, uniquement des one-liners ;
- 11 décembre : aucune mutation, les objets sont immuables ;
- 18 décembre : aucun `throw`, aucun `null` retourné.

Les autres jours, il peut aussi l'accorder pour un travail remarquable (tests exemplaires, solution particulièrement lisible). Si tu penses le mériter, **dis-le en commentaire dans ton issue** en expliquant pourquoi.

Chaque exercice shiny rapporte **+30 XP**. Dès qu'une journée compte au moins une capture shiny, sa créature s'affiche en **version dorée** dans ta collection, et le compteur ✨ du classement augmente.

> ⚠️ Le repo est **public** : tes demandes et les retours du formateur sont visibles de tous.

---

## 🧑‍🏫 Pour le formateur

Tout se fait depuis GitHub (web ou appli mobile). Le site se reconstruit tout seul en 1 à 3 minutes.

| Je veux… | Je fais… |
|---|---|
| **Inscrire** un étudiant | J'ajoute `{ "login": "son-login", "team": "Les Grelots", "active": true }` dans [`data/players.json`](data/players.json) (édition web, commit sur `main`) |
| **Désactiver** un étudiant | `"active": false` (on ne supprime jamais : l'historique est conservé) |
| **Valider** une capture | Je pose le label **✅ capture** sur l'issue (ajouter **✨ shiny** ou **👑 boss** si besoin, avant ou après) |
| **Demander une correction** | J'écris mon retour en commentaire, puis je pose **🔁 à revoir** |
| **Annuler** une validation | Je retire le label ✅ capture |
| Voir la **file d'attente** | [Issues ⏳ en attente, plus anciennes d'abord](../../issues?q=is%3Aopen+label%3A%22%E2%8F%B3+en+attente%22+sort%3Acreated-asc) |
| Valider **en lot** | `gh issue edit 12 13 14 --add-label "✅ capture"` |
| Modifier les **exercices** | J'édite [`contenu.md`](contenu.md), puis `npm run gen:issue-form` (la CI le vérifie) |
| Modifier les **flashcards** | J'édite [`data/flashcards.md`](data/flashcards.md) (format en tête du fichier) |

Règles appliquées automatiquement :
- une demande d'un login **absent ou inactif** est refusée et fermée (🚫) ;
- un label ✅ ou 🔁 posé par quelqu'un **sans droit triage/write** est retiré ;
- une paire (étudiant, exercice) ne compte **qu'une fois**.

> ⚠️ **Ne renommez pas un exercice** dans `contenu.md` une fois sa journée ouverte : les issues retrouvent l'exercice par son libellé (« 10 décembre - Calorie Counting »), et les captures existantes seraient ignorées (le build l'affiche en avertissement).

---

## 🛠️ Développement

Node 22, TypeScript exécuté par `tsx`, aucun framework : un script lit les données, interroge les issues GitHub et génère du HTML statique dans `dist/`.

```sh
npm install
npm test                     # parsers, calculs, triage
npm run typecheck
npm run serve                # construit avec des données factices (7 elfes, jour 14) et sert sur http://localhost:3000
npm run serve:real           # construit avec les vraies données (issues lues si GITHUB_TOKEN est défini)
```

`npm run build` seul produit le site pour GitHub Pages : ses liens commencent par `/codemon/`, il ne s'ouvre donc pas tel quel en local.

| Fichier | Rôle |
|---|---|
| `contenu.md` | Source des journées et exercices (objectif, contrainte, tableau par niveau) |
| `data/players.json` · `data/days.json` | Joueurs · icône et monde de chaque journée |
| `data/flashcards.md` | Paquets de révision |
| `data/sprites.json` | 30 sprites 16×16 (3 formes × 10 créatures) |
| `scripts/gen-evolution-image.ts` | Régénère l'image `docs/evolution.svg` du README |
| `assets/social-preview.png` | Visuel de partage 1280×640 (balises Open Graph et Twitter de chaque page) |
| `src/league.ts` | Calcul pur : XP, formes, niveaux, classement, progression, prochain objectif |
| `src/build.ts` | Génération du site · `src/render/*` : gabarits HTML |
| `scripts/triage.cjs` | Automatisations des issues (refus, validation, correction) |
| `.github/workflows/site.yml` | Triage + build + déploiement Pages (aussi chaque nuit) |

Variables utiles : `TODAY` (jour de décembre forcé), `BASE_PATH` (`/` en local), `FAKE_ISSUES`, `PLAYERS_FILE`.

### Mise en place (une fois)
1. Créer le repo **public** `Coda-Dijon/codemon` et pousser `main`.
2. *Settings → Pages → Source : GitHub Actions*.
3. `./scripts/setup-labels.sh Coda-Dijon/codemon`.
4. Donner le rôle **Triage** (ou plus) aux co-formateurs. Les étudiants n'ont besoin d'aucun droit.
5. Remplir `data/players.json` avec les logins GitHub de la promo.
