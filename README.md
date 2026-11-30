# Codémon · la ligue des lutins

Site statique qui gamifie les journées d'entraînement **sans IA** (7 → 11 et 14 → 18 décembre).
Chaque exercice validé par le formateur fait capturer ou évoluer une créature. Les flashcards servent à réviser chaque journée.

🌐 Site : `https://coda-dijon.github.io/codemon/` · 🎯 [Demander une capture](../../issues/new?template=capture.yml)

---

## 🧝 Pour les étudiant·es

1. Ouvre l'**arène du jour** sur le site, choisis un exercice (🟢 → 🟡 → 🔴) et résous-le **sans IA**.
2. Clique sur **« Capturer »** à côté de l'exercice : un formulaire GitHub s'ouvre, déjà rempli. Ajoute le lien vers ton code et envoie.
3. Ta demande passe en **⏳ en attente**. Le formateur :
   - pose **✅** : capture validée, ta créature apparaît dans ton Codédex en quelques minutes ;
   - ou pose **🔁 à revoir** : lis son retour, corrige, puis commente **« corrigé »** dans l'issue.
4. Ton **Codédex** (clique sur ton login dans le classement) montre ta collection, ta progression exercice par exercice et ton prochain objectif.

| Créature | Comment l'obtenir |
|---|---|
| Forme 1 | un exercice validé dans la journée |
| Forme 2 | **tous** les 🟡 de la journée |
| Forme 3 | forme 2 + **un** 🔴 |
| ✨ Shiny | le formateur ajoute ✨ quand la contrainte du jour est respectée |

XP : 🟢 10 · 🟡 25 · 🔴 50 · ✨ +30 · 👑 boss +100. Les flashcards ne rapportent pas d'XP.

> ⚠️ Le repo est **public** : tes demandes et les retours du formateur sont visibles de tous. Ne commite jamais tes inputs Advent of Code.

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

> ⚠️ **Ne renommez pas un exercice** dans `contenu.md` une fois sa journée ouverte : son identifiant (`d10-day-1-calorie-counting`) dérive de son titre, et les captures existantes seraient ignorées (le build l'affiche en avertissement).

---

## 🛠️ Développement

Node 22, TypeScript exécuté par `tsx`, aucun framework : un script lit les données, interroge les issues GitHub et génère du HTML statique dans `dist/`.

```sh
npm install
npm test                     # parsers, calculs, triage
npm run typecheck
npm run serve                # construit avec des données factices (7 lutins, jour 14) et sert sur http://localhost:3000
npm run serve:real           # construit avec les vraies données (issues lues si GITHUB_TOKEN est défini)
```

`npm run build` seul produit le site pour GitHub Pages : ses liens commencent par `/codemon/`, il ne s'ouvre donc pas tel quel en local.

| Fichier | Rôle |
|---|---|
| `contenu.md` | Source des journées et exercices (objectif, contrainte, tableau par niveau) |
| `data/players.json` · `data/days.json` | Joueurs · icône et monde de chaque journée |
| `data/flashcards.md` | Paquets de révision |
| `data/sprites.json` | 30 sprites 16×16 extraits de la maquette (`npm run extract:sprites`) |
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

La conception complète (backlog, brief design, maquette) est dans [`Ideas/`](Ideas) et [`Design/`](Design).
