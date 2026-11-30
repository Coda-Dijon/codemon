# Backlog : Codémon, la ligue des lutins

Site statique (GitHub Pages) qui gamifie les journées d'entraînement sans IA (jours 7 à 11 et 14 à 18).
**Le formateur est la seule source de vérité** :
- il **gère les joueurs** : seuls les joueurs qu'il inscrit existent dans la ligue ;
- il **valide leur avancée** : une capture n'existe que s'il l'a validée.

Les joueurs **suivent leur progression** (captures, demandes en cours, prochain objectif) et **révisent** chaque journée avec des flashcards.

- Contenu pédagogique : [`ateliers/journees-entrainement.md`](../ateliers/journees-entrainement.md)
- Maquettes : [`claude-design-brief.md`](claude-design-brief.md)
- Flashcards : [`data/flashcards.md`](../data/flashcards.md)

## Vision
> Pour les étudiants Coda qui s'entraînent sans IA, Codémon est une ligue de créatures à collectionner : chaque exercice validé par le formateur fait capturer ou évoluer une créature. Contrairement à un simple tableau de suivi, il donne envie de revenir chaque jour, et le formateur reste maître de la validation.

## Personas
- **Lutin (étudiant)** : il a un compte GitHub, consulte surtout le site sur son téléphone, aime la compétition entre équipes.
- **Formateur (arbitre)** : il inscrit les joueurs, compose les équipes, valide les captures et rédige les flashcards. Il travaille depuis GitHub (web ou app mobile), avec le droit _write_ sur le repo central.
- **Co-formateur** : il a les mêmes droits que le formateur.

## Glossaire
| Terme | Définition |
|---|---|
| Joueur | Étudiant inscrit par le formateur dans `players.json`. Un login absent n'existe pas dans la ligue |
| Capture | Exercice validé par le formateur (issue fermée avec le label `✅ capture`) |
| Demande | Issue de capture pas encore validée : `⏳ en attente` ou `🔁 à revoir` |
| Flashcard | Carte question / réponse pour réviser les concepts d'une journée. Elle ne rapporte pas d'XP |
| Créature | Une par journée. Formes : 1 = base (🟢), 2 = évolution (tous les 🟡), 3 = finale (un 🔴) |
| Shiny ✨ | Variante obtenue avec le label `✨ shiny` (contrainte du jour respectée) |
| Badge d'arène | Débloqué quand la créature du jour atteint au moins la forme 2 |
| Conseil des 4 | Exercices boss des vendredis 11 et 18 (label `👑 boss`) |
| Codédex | Page personnelle d'un étudiant |
| Ligue | Classement de la promo |

## Règles de calcul (référence)
| Événement | XP |
|---|---|
| Exercice 🟢 validé | 10 |
| Exercice 🟡 validé | 25 |
| Exercice 🔴 validé | 50 |
| Shiny ✨ | +30 |
| Boss 👑 | 100 |

- **Forme de la créature d'un jour J** : 0 si aucun exercice validé ; 1 si au moins un exercice validé ; 2 si **tous** les 🟡 de J sont validés ; 3 si au moins un 🔴 de J est validé **et** la forme 2 est atteinte.
- **Niveau de dresseur** : 0 à 99 XP « Lutin stagiaire », 100 à 249 « Lutin confirmé », 250 à 499 « Chasseur de Démogorgon », 500 et plus « Gardien du Pôle Nord ».
- Une même paire (étudiant, exercice) validée plusieurs fois ne compte **qu'une fois**.
- XP d'une équipe = somme des XP de ses membres ÷ nombre de membres (moyenne, pour l'équité entre équipes de tailles différentes).

---

## Epic 0 : Gérer les joueurs (formateur)

### US-50 : Inscrire un joueur
**En tant que** formateur
**Je veux** inscrire un étudiant avec son login GitHub et son équipe
**Afin que** lui seul puisse participer à la ligue

```gherkin
Étant donné que je lance le workflow "👤 Gérer un joueur" avec l'action "inscrire",
  le login "lutin-alice" et l'équipe "Les Grelots"
Quand le workflow se termine
Alors "lutin-alice" est ajouté à players.json par un commit sur main
Et le site est reconstruit
Et son Codédex vide est accessible sur /player/lutin-alice/
```
- On peut aussi modifier directement `data/players.json` (édition web ou PR).
- Un login déjà inscrit n'est pas dupliqué : le workflow échoue avec un message clair.

**Priorité** : Must · **Estimation** : S

### US-51 : Changer d'équipe, désactiver un joueur
**En tant que** formateur
**Je veux** changer l'équipe d'un joueur ou le désactiver
**Afin de** recomposer les équipes ou de gérer un abandon

```gherkin
Étant donné que "lutin-bob" est inscrit avec des captures validées
Quand je le désactive
Alors il n'apparaît plus dans la Ligue ni dans les moyennes d'équipe
Et ses captures restent conservées
Et ses nouvelles demandes sont refusées
Et le réactiver restaure tout son historique
```
- La désactivation passe par le champ `"active": false`. On ne supprime jamais un joueur, pour garder l'historique.

**Priorité** : Should · **Estimation** : S

### US-52 : Valider directement une avancée
**En tant que** formateur
**Je veux** valider un exercice pour un joueur sans qu'il ait ouvert de demande
**Afin de** valider en direct ce que j'ai vu en classe (un oral, une démo, un mob)

```gherkin
Étant donné que je lance le workflow "✅ Valider une avancée"
  avec le login "lutin-alice", l'exercice "d10-calorie-counting" et "shiny" coché
Quand le workflow se termine
Alors une issue "[Capture] d10-calorie-counting · lutin-alice" est créée,
  avec les labels "✅ capture" et "✨ shiny", puis fermée
Et son corps contient "validated-by: <mon login>"
Et la capture apparaît dans le Codédex de lutin-alice
```
- On peut sélectionner plusieurs logins à la fois, séparés par des virgules (cas d'un mob).

**Priorité** : Should · **Estimation** : M

### US-53 : Refuser les joueurs non inscrits
```gherkin
Étant donné que "inconnu42" n'est pas dans players.json, ou qu'il est désactivé
Quand il ouvre une demande de capture
Alors l'issue reçoit le label "🚫 non inscrit"
Et un commentaire l'invite à contacter le formateur
Et l'issue est fermée
Et rien n'est compté, même si un label "✅ capture" est ajouté ensuite
```
**Priorité** : Must · **Estimation** : S

### US-54 : Vue d'ensemble des joueurs (formateur)
**En tant que** formateur
**Je veux** un tableau de tous les joueurs avec, pour chaque journée, le nombre d'exercices validés, en attente et à revoir
**Afin de** repérer qui décroche et qui attend ma validation

- Page `/arbitre/` du site. Elle n'est pas confidentielle : elle ne contient que des compteurs, pas le contenu des issues.
- Chaque compteur « en attente » renvoie vers la recherche d'issues filtrée sur le joueur.
- Les joueurs sans aucune capture depuis 2 jours sont mis en évidence.

**Priorité** : Should · **Estimation** : M

---

## Epic 1 : Demander et valider une capture (MVP)

### US-01 : Demander une capture
**En tant que** lutin
**Je veux** ouvrir une demande de capture depuis un formulaire
**Afin de** faire valider un exercice par le formateur

```gherkin
Étant donné que je suis sur le repo central
Quand je crée une issue avec le modèle "🎯 Demande de capture"
Alors je dois choisir un exercice dans une liste déroulante
Et fournir un lien vers mon code
Et l'issue reçoit automatiquement le label "⏳ en attente"
```
- Le titre est préfixé par `[Capture]`.
- Le champ « Ce dont tu es fier / ce qui t'a bloqué » est facultatif.

**Priorité** : Must · **Estimation** : S

### US-02 : Valider une capture
**En tant que** formateur
**Je veux** valider une demande en posant un label
**Afin de** rester l'unique source de vérité, y compris depuis mon téléphone

```gherkin
Étant donné une issue de capture "⏳ en attente"
Quand j'ajoute le label "✅ capture"
Alors un commentaire "🎉 Capture validée par @<moi> !" est publié
Et le label "⏳ en attente" est retiré
Et l'issue est fermée
Et le site est reconstruit et déployé
```
**Priorité** : Must · **Estimation** : M

### US-03 : Demander une correction
**En tant que** formateur
**Je veux** renvoyer une demande avec le label « à revoir »
**Afin que** l'étudiant corrige dans la même discussion

```gherkin
Étant donné une issue de capture
Quand j'ajoute le label "🔁 à revoir"
Alors l'issue reste ouverte
Et un commentaire invite le lutin à corriger puis à commenter "corrigé"
Et aucune capture n'est comptée
```
```gherkin
Étant donné une issue "🔁 à revoir"
Quand le lutin commente "corrigé"
Alors le label "🔁 à revoir" est remplacé par "⏳ en attente"
```
**Priorité** : Should · **Estimation** : S

### US-04 : Annuler une validation
**En tant que** formateur
**Je veux** retirer le label `✅ capture`
**Afin de** corriger une erreur de validation

```gherkin
Étant donné une capture validée
Quand je retire le label "✅ capture"
Alors le site est reconstruit
Et la capture n'apparaît plus dans le Codédex ni dans le classement
```
**Priorité** : Must · **Estimation** : XS (conséquence de US-05)

### US-05 : Seuls les arbitres comptent
**En tant que** formateur
**Je veux** que seules les validations des arbitres déclarés soient prises en compte
**Afin d'**éviter toute auto-validation

```gherkin
Étant donné une issue fermée avec le label "✅ capture"
Et que la personne qui a posé ce label n'est pas dans referees.json
Quand le site est construit
Alors la capture est ignorée
Et un avertissement est écrit dans les logs du build
```
**Priorité** : Must · **Estimation** : S

### US-06 : Shiny et boss
**En tant que** formateur
**Je veux** pouvoir ajouter les labels `✨ shiny` et `👑 boss`
**Afin de** récompenser une contrainte respectée ou un exercice boss

```gherkin
Étant donné une capture validée
Quand elle porte aussi le label "✨ shiny"
Alors la créature du jour s'affiche en variante shiny
Et le lutin gagne 30 XP supplémentaires
```
**Priorité** : Should · **Estimation** : S

### US-07 : Valider en lot
**En tant que** formateur
**Je veux** valider plusieurs issues d'un coup en ligne de commande
**Afin de** gagner du temps (par exemple sur l'atelier du jour 15)

```gherkin
Quand je lance "gh issue edit 12 13 14 --add-label '✅ capture'"
Alors les 3 captures sont validées
Et un seul déploiement final reflète les 3 captures
```
**Priorité** : Could · **Estimation** : XS (garanti par la concurrence du workflow)

---

## Epic 2 : Codédex (page étudiant)

### US-10 : Voir ma collection
**En tant que** lutin
**Je veux** voir mes 10 créatures et leur forme
**Afin de** savoir où j'en suis

```gherkin
Étant donné que j'ai une capture 🟢 validée le jour 7
Quand j'ouvre /player/<mon-login>/
Alors la carte du jour 7 affiche Tikotik (forme 1)
Et les jours sans capture affichent une silhouette "???"
```
**Priorité** : Must · **Estimation** : M

### US-11 : Voir mon XP et mon niveau
```gherkin
Étant donné que j'ai 2 exercices 🟢 et 1 exercice 🟡 validés
Quand j'ouvre mon Codédex
Alors je vois 45 XP
Et le niveau "Lutin stagiaire"
Et une barre de progression vers "Lutin confirmé" (45/100)
```
**Priorité** : Must · **Estimation** : S

### US-12 : Voir mes badges d'arène
```gherkin
Étant donné que tous les exercices 🟡 du jour 10 sont validés pour moi
Quand j'ouvre mon Codédex
Alors le badge d'arène du jour 10 est débloqué
```
**Priorité** : Should · **Estimation** : S

### US-13 : Voir mon historique
**En tant que** lutin
**Je veux** la liste de mes captures avec un lien vers chaque issue
**Afin de** retrouver les retours du formateur

**Priorité** : Should · **Estimation** : S

### US-14 : Animation de nouvelle capture
```gherkin
Étant donné que j'ai visité mon Codédex hier
Et qu'une capture a été validée depuis
Quand j'ouvre mon Codédex
Alors une animation "Nouvelle capture !" présente la créature
Et elle ne se rejoue pas à la visite suivante
```
- La mémoire de « déjà vu » est stockée en `localStorage`, et l'absence de stockage ne casse rien.

**Priorité** : Could · **Estimation** : S

---

### US-15 : Suivre ma progression journée par journée
**En tant que** joueur
**Je veux** voir, pour chaque journée, l'état de chaque exercice
**Afin de** savoir où j'en suis et ce qu'il me reste à faire

```gherkin
Étant donné que pour le jour 10 j'ai 2 exercices validés, 1 demande en attente
  et 1 demande à revoir
Quand j'ouvre l'onglet "Progression" de mon Codédex
Alors chaque exercice du jour 10 affiche son état :
  "✅ validé", "⏳ en attente", "🔁 à revoir" ou "⬜ à faire"
Et une jauge indique "2 / 7 exercices validés"
Et les demandes en attente ou à revoir renvoient vers leur issue
```
- Les états reposent sur une icône et un texte, jamais sur la couleur seule.

**Priorité** : Must · **Estimation** : M

### US-16 : Connaître mon prochain objectif
```gherkin
Étant donné que Grepou (jour 10) est en forme 1
Et qu'il me reste un exercice 🟡 à faire pour ce jour
Quand j'ouvre mon Codédex
Alors je vois "Encore 1 exercice 🟡 pour faire évoluer Grepou en Pipelin"
Et un lien vers cet exercice
```
- Le prochain objectif est calculé pour la journée en cours, ou à défaut pour la journée la moins avancée.

**Priorité** : Should · **Estimation** : S

### US-17 : Mes demandes en cours
**En tant que** joueur
**Je veux** voir en tête de mon Codédex mes demandes encore ouvertes
**Afin de** savoir ce qui attend le formateur et ce que je dois corriger

```gherkin
Étant donné que le formateur a passé une de mes demandes en "🔁 à revoir"
Quand j'ouvre mon Codédex
Alors un encart "1 demande à revoir" s'affiche en premier, avec un lien vers l'issue
```
**Priorité** : Should · **Estimation** : S

## Epic 3 : Ligue (classement)

### US-20 : Classement individuel
```gherkin
Quand j'ouvre la page d'accueil
Alors je vois les lutins triés par XP décroissant
Et, en cas d'égalité, celui qui a atteint ce total en premier est devant
Et chaque ligne affiche avatar, login, équipe, XP, badges, nombre de shiny
```
**Priorité** : Must · **Estimation** : M

### US-21 : Classement par équipe
```gherkin
Quand je bascule sur "Équipes"
Alors je vois les équipes triées par XP moyen
```
**Priorité** : Should · **Estimation** : S

### US-22 : Fil des dernières captures
```gherkin
Quand j'ouvre la page d'accueil
Alors je vois les 20 dernières captures, de la plus récente à la plus ancienne
Et chacune indique le lutin, l'événement (capture, évolution, shiny) et l'ancienneté
```
**Priorité** : Should · **Estimation** : S

### US-23 : Podium
Afficher les 3 premiers lutins en tête de page d'accueil.

**Priorité** : Could · **Estimation** : XS

---

## Epic 4 : Arènes (contenu pédagogique)

### US-30 : Arène du jour
```gherkin
Étant donné que nous sommes le 14 décembre
Quand j'ouvre la page d'accueil
Alors la carte "Arène du jour" présente la journée 14
Et "x/y lutins ont capturé Ancrette"
```
- En dehors des journées d'entraînement, la carte affiche la prochaine arène.

**Priorité** : Should · **Estimation** : S

### US-31 : Fiche d'une arène
**En tant que** lutin
**Je veux** voir pour un jour donné l'objectif, la contrainte et les exercices par niveau, avec les liens vers les plateformes
**Afin de** savoir quoi faire sans chercher

**Priorité** : Must · **Estimation** : M

### US-32 : Formulaire pré-rempli
```gherkin
Étant donné que je suis sur la fiche d'un exercice
Quand je clique sur "Demander une capture"
Alors le formulaire d'issue GitHub s'ouvre avec l'exercice déjà sélectionné
```
**Priorité** : Should · **Estimation** : S

### US-33 : Table des types
Page statique décrivant les forces et faiblesses des 10 types.

**Priorité** : Could · **Estimation** : S

---

## Epic 5 : Aide au formateur (non bloquant)

### US-40 : Pré-check automatique
**En tant que** formateur
**Je veux** un commentaire automatique d'indices à l'ouverture d'une demande
**Afin de** valider plus vite

```gherkin
Étant donné une nouvelle demande de capture pour un kata Codewars
Et que le lutin a renseigné son pseudo Codewars dans players.json
Quand l'issue est ouverte
Alors un commentaire indique si le kata figure dans ses katas terminés sur Codewars
Et aucun label de validation n'est posé automatiquement
```
- D'autres indices pourront être ajoutés plus tard : lien de preuve accessible, présence de `throw` pour le jour 18, etc.

**Priorité** : Could · **Estimation** : M

### US-41 : File d'attente
**En tant que** formateur
**Je veux** une vue des demandes en attente, de la plus ancienne à la plus récente
**Afin de** n'oublier personne

- Un lien vers la recherche d'issues GitHub filtrée suffit : `is:open label:"⏳ en attente" sort:created-asc`.

**Priorité** : Could · **Estimation** : XS

---

## Epic 6 : Flashcards de révision

### US-60 : Réviser les flashcards d'une journée
**En tant que** joueur
**Je veux** parcourir le paquet de flashcards d'une journée
**Afin de** réviser les concepts vus

```gherkin
Étant donné que j'ouvre /day/10/flashcards/
Alors je vois la première carte, côté question, et "1 / 6"
Quand je clique sur la carte ou que j'appuie sur Espace
Alors elle se retourne et affiche la réponse
Quand j'appuie sur → ou que je clique sur "Suivante"
Alors la carte suivante s'affiche, côté question
```
- Le paquet est accessible depuis la fiche d'arène et depuis la carte de la créature.
- La navigation fonctionne au clavier (Espace, ←, →) et au toucher, avec de grands boutons sur mobile.
- Un bouton « Mélanger » change l'ordre des cartes.

**Priorité** : Must · **Estimation** : M

### US-61 : Évaluer ce que je sais
```gherkin
Étant donné que j'ai retourné une carte
Quand je choisis "Je savais" ou "À revoir"
Alors mon choix est mémorisé dans ce navigateur
Et la fin du paquet affiche "4 sues · 2 à revoir"
Et le bouton "Revoir seulement les cartes à revoir" relance un paquet réduit
```
- La mémoire est stockée en `localStorage` : elle reste personnelle et propre à chaque navigateur, et n'est jamais envoyée ni comptée.
- Les flashcards **ne rapportent pas d'XP**, puisque seul le formateur valide l'avancée.

**Priorité** : Should · **Estimation** : S

### US-62 : Révision générale
**En tant que** joueur
**Je veux** réviser un paquet mélangé de toutes les journées déjà passées
**Afin de** préparer les boss du vendredi

```gherkin
Étant donné que nous sommes le 11 décembre
Quand j'ouvre /revision/
Alors je reçois 15 cartes tirées au hasard parmi les jours 7 à 11
Et les cartes marquées "À revoir" ont deux fois plus de chances d'être tirées
```
**Priorité** : Could · **Estimation** : S

### US-63 : Rédiger les flashcards
**En tant que** formateur
**Je veux** écrire et modifier les flashcards dans un simple fichier Markdown
**Afin de** les faire évoluer sans toucher au code

```gherkin
Étant donné que j'ajoute une carte sous "## Jour 14" dans data/flashcards.md
Quand je pousse sur main
Alors le site est reconstruit
Et la carte apparaît dans le paquet du jour 14
```
```gherkin
Étant donné que flashcards.md contient une carte sans réponse
Quand la CI s'exécute
Alors elle échoue en indiquant la ligne fautive
```
**Priorité** : Must · **Estimation** : S

### US-64 : Ouverture des paquets selon le calendrier
```gherkin
Étant donné que nous sommes le 9 décembre
Quand j'ouvre la liste des flashcards
Alors les paquets des jours 7, 8 et 9 sont ouverts
Et les suivants affichent un cadenas avec "Ouvre le 10 décembre"
```
- Paramètre `revealFlashcardsAfterDay` dans `days.json` : le formateur peut tout ouvrir d'un coup.

**Priorité** : Could · **Estimation** : XS

---

## Requirements techniques

### RT-01 : Architecture
- **Un seul repo central** `codemon-ligue`, qui contient le site, les données de référence, les workflows et les modèles d'issue.
- Les repos des étudiants contiennent **seulement leur code**. Ils n'ont pas de déploiement ni de workflow imposé.
- Le site est **100 % statique**. Toutes les données sont calculées au build et écrites dans `site/data.json`, sans appel d'API côté navigateur.
- Il est hébergé sur **GitHub Pages**, déployé par `actions/deploy-pages`.

### RT-02 : Source de vérité
- **Une capture correspond à** une issue fermée, portant le label `✅ capture`, **dont le label a été posé par un login présent dans `referees.json`**, et **dont le joueur est inscrit et actif** dans `players.json`.
- Le joueur est l'auteur de l'issue. Pour les validations directes (US-52), c'est le login indiqué par la ligne `player: <login>` du corps de l'issue.
- On vérifie qui a posé le label grâce à la timeline de l'issue (`GET /repos/{owner}/{repo}/issues/{n}/timeline`, événement `labeled`, champ `actor.login`). Il faut prendre en compte le **dernier** événement `labeled` ou `unlabeled` pour ce label.
- Exception pour les validations directes : si l'acteur est `github-actions[bot]`, la capture n'est acceptée que si **l'issue a été créée par ce même bot** et que la ligne `validated-by: <login>` désigne un arbitre. Les étudiants ne peuvent pas lancer de workflow ni poser de label, donc ce chemin leur est fermé.
- Les étudiants n'ont **aucun droit d'écriture** ni de _triage_ sur le repo central.
- Aucune autre source (tests, API externes) ne crée de capture.

### RT-03 : Données de référence (versionnées dans le repo)
```
data/
  exercises.json   # catalogue : id, day, level (green|yellow|red), source, title, url
  days.json        # jour → thème, objectif, contrainte, créature (3 noms), type
  players.json     # joueurs gérés par le formateur (voir ci-dessous)
  referees.json    # logins autorisés à valider
  flashcards.md    # paquets de révision, un par journée (voir RT-12)
```
```json
// players.json
[
  { "login": "lutin-alice", "team": "Les Grelots", "active": true, "codewars": "alice42" },
  { "login": "lutin-bob",   "team": "Les Flocons", "active": false }
]
```
- `exercises.json` est construit à partir de `ateliers/journees-entrainement.md`. Le format des identifiants est `d<jour>-<slug>`, par exemple `d07-time-conversion`.
- Un **schéma JSON** valide chaque fichier, et la CI échoue si un fichier est invalide. Elle échoue aussi si un login apparaît en double.
- **Un login absent de `players.json`, ou inactif, n'existe pas dans la ligue** : il n'est ni classé, ni affiché, ni compté.

### RT-04 : Modèle d'issue
- `.github/ISSUE_TEMPLATE/capture.yml` (GitHub issue form), avec les champs `exercise` (dropdown, requis), `proof` (URL, requis) et `notes` (facultatif).
- Les options de la liste déroulante sont **générées** depuis `exercises.json` par un script (`npm run gen:issue-form`). Une vérification en CI garantit qu'elles sont à jour.
- Chaque option commence par l'identifiant d'exercice suivi de `·`. Le parser lit l'identifiant avant le premier `·` dans la section `### Exercice` du corps de l'issue.
- Lien pré-rempli (US-32) : `issues/new?template=capture.yml&exercise=<option encodée>`.

### RT-05 : Labels
- `⏳ en attente`, `✅ capture`, `✨ shiny`, `👑 boss`, `🔁 à revoir`, `🚫 non inscrit`.
- Ils sont créés par le script idempotent `scripts/setup-labels.sh`, à base de `gh label create --force`.

### RT-06 : Workflows GitHub Actions
| Workflow | Déclencheur | Rôle |
|---|---|---|
| `rebuild.yml` | `issues: [labeled, unlabeled, closed, reopened]`, `push` sur `main`, `workflow_dispatch` | Commentaire et fermeture si `✅ capture`, build, déploiement |
| `triage.yml` | `issues: [opened, labeled]`, `issue_comment: [created]` | Gestion de `⏳ en attente` et `🔁 à revoir` (US-03), refus des joueurs non inscrits (US-53) |
| `player.yml` | `workflow_dispatch` (action : inscrire, changer d'équipe, désactiver, réactiver ; login ; équipe) | Modifie `players.json` par un commit sur `main` (US-50, US-51) |
| `validate.yml` | `workflow_dispatch` (logins, exercice, shiny, boss) | Crée et ferme une issue de capture par joueur (US-52) |
| `precheck.yml` | `issues: [opened]` | Indices pour le formateur (US-40) |
| `ci.yml` | `pull_request`, `push` | Lint, tests, validation des schémas, formulaire à jour |

- `concurrency: { group: ligue-deploy, cancel-in-progress: true }` sur le build : seul le dernier état est déployé (US-07).
- Le commentaire et la fermeture de US-02 se font **uniquement si l'acteur est un arbitre**. Sinon, le workflow retire le label et commente « Seul un arbitre peut valider ».
- Permissions minimales : `contents: read`, `issues: write`, `pages: write`, `id-token: write`. `player.yml` a en plus `contents: write`.
- `player.yml` et `validate.yml` vérifient en première étape que `github.actor` figure dans `referees.json`. Le droit _write_ est déjà nécessaire pour lancer un workflow manuel, et cette vérification ajoute une double sécurité.
- Un commit poussé par `GITHUB_TOKEN` ne déclenche pas d'autre workflow. `player.yml` lance donc lui-même le rebuild avec `gh workflow run rebuild.yml`, ce qui demande la permission `actions: write`.
- Seul le `GITHUB_TOKEN` est utilisé, sans aucun secret personnel.

### RT-07 : Build
- Node.js 22 et TypeScript, exécutés avec `tsx`. Le moteur de rendu est **sans framework lourd** : templates en chaînes de caractères, ou Eleventy si besoin. On réutilise l'approche de `static-site-generator.ts` du calendrier.
- Étapes :
  1. récupérer toutes les issues `✅ capture` fermées (en paginant) ;
  2. vérifier l'acteur sur la timeline ;
  3. parser l'exercice et le joueur ;
  4. dédupliquer les paires (joueur, exercice) ;
  5. récupérer les **issues ouvertes** `⏳ en attente` et `🔁 à revoir`, pour les états de progression (US-15, US-17, US-54) ;
  6. parser `flashcards.md` ;
  7. calculer XP, formes, badges, progression, prochain objectif et classement ;
  8. générer les pages.
- Le **calcul est une fonction pure**, `computeLeague(captures, pendingRequests, exercises, days, players) → League`, isolée de l'accès à GitHub.
- Le **calcul de la progression** d'un joueur est lui aussi pur : `progressOf(player, captures, pendingRequests, exercises, today) → { days: [{ day, exercises: [{ id, status }], stage }], nextGoal }`. Le statut vaut `validated`, `pending`, `to-review` ou `todo`. Une capture validée l'emporte toujours sur une demande ouverte.
- Une issue mal formée (exercice inconnu) est ignorée, avec un avertissement dans les logs. Le build ne doit jamais échouer à cause d'une issue.
- Pages générées : `/` (Ligue), `/player/<login>/` (Codédex et progression), `/day/<jj>/`, `/day/<jj>/flashcards/`, `/revision/`, `/arbitre/`, `/types/`, et `data.json`.

### RT-08 : Qualité
- Tests unitaires de `computeLeague` couvrant toutes les règles de calcul : formes, XP, shiny, boss, doublons, égalités, arbitre non autorisé, label retiré.
- Tests de `progressOf` : chaque statut, priorité de la capture sur la demande ouverte, prochain objectif.
- Tests de l'exclusion des joueurs : non inscrit, inactif, réactivé.
- Tests de parsing du corps d'issue (demande d'un joueur et validation directe) à partir de vrais exemples.
- Tests du parser de `flashcards.md` : carte sans réponse, bloc de code, astuce, jour inconnu.
- Mutation testing (Stryker) sur le module de calcul, avec un score de mutation d'au moins 80 %. Clin d'œil au jour 17.
- ESLint et Prettier. La CI doit être verte pour fusionner.

### RT-09 : Front
- HTML et CSS, avec du JavaScript vanilla limité à la bascule de classement, à l'animation de capture, au sélecteur de monde et aux flashcards.
- **Mobile first** : marges latérales de 16 px, pas de défilement horizontal.
- **Accessibilité** : niveau AA, un état n'est jamais signalé par la seule couleur, navigation au clavier, `alt` sur les sprites, respect de `prefers-reduced-motion`.
- **Identité visuelle de codadvent.fr** : on reprend les variables CSS et les 3 mondes (Hawkins, Upside Down, Abyss) de `src/css/styles.css`, `upside-down.css` et `abyss.css`, ainsi que les polices Anton, Montserrat et JetBrains Mono (`src/fonts/*.woff2`). Le monde choisi est mémorisé en `localStorage`.
- **Sobriété** : sprites en SVG ou en PNG de moins de 5 Ko, polices auto-hébergées (les `woff2` du calendrier), poids de la page d'accueil inférieur à 300 Ko.
- Créatures et mécaniques **100 % originales** (voir le brief Claude Design), sans aucun élément issu d'une licence existante.

### RT-10 : Confidentialité et visibilité
- Le repo central est **privé** dans l'organisation Coda. Il faut donc une organisation GitHub Team ou Education pour Pages sur un repo privé. **À confirmer.**
- Le site publié n'affiche que le login GitHub, l'avatar, l'équipe, la progression et l'état des demandes (en attente, à revoir). Il n'affiche jamais le contenu des issues, en particulier les retours du formateur : le joueur les lit dans son issue.
- Seuls les joueurs actifs apparaissent sur le site.
- Les inputs Advent of Code ne sont jamais commités, ni chez les étudiants ni dans le repo central.

### RT-11 : Limites d'API
- Pour une promo de 30 étudiants, il y a environ 300 issues et autant d'appels à la timeline par build. C'est bien en dessous de la limite de 1 000 requêtes par heure par repo du `GITHUB_TOKEN`.
- Si ça devient nécessaire, on peut mettre en cache le résultat de la timeline des issues fermées et inchangées (clé `issue.number + updated_at`) avec `actions/cache`.

### RT-12 : Flashcards
- **Source unique** : `data/flashcards.md`, rédigé par le formateur. Le contenu initial est dans [`data/flashcards.md`](../data/flashcards.md), avec 6 cartes par journée.
- **Format** :
  - `## Jour NN · Titre` ouvre un paquet ;
  - `### <question>` ouvre une carte ;
  - le texte jusqu'au titre suivant est la réponse, en Markdown ;
  - une ligne `> 💡 ...` en fin de réponse est une astuce.
- Le parser est une **fonction pure** `parseFlashcards(markdown) → Deck[]`, où une carte a la forme `{ id, day, question, answerHtml, tip? }`. L'`id` est stable : `d<jour>-<n>`.
- Le Markdown est converti en HTML **au build** (avec `marked` ou équivalent). Les blocs de code sont colorés au build, comme sur codadvent.fr : pas de coloration côté client.
- La CI échoue si une carte n'a pas de réponse, si un jour n'existe pas dans `days.json` ou si un paquet est vide.
- **Front** :
  - retournement en CSS (`transform: rotateY`), remplacé par un fondu si `prefers-reduced-motion` ;
  - la réponse reste dans le DOM, mais cachée avec `aria-hidden` tant que la carte n'est pas retournée ;
  - raccourcis clavier Espace, ← et → ;
  - l'auto-évaluation est stockée en `localStorage`, sous la clé `codemon:flashcards:<cardId>`. Les lectures et écritures sont protégées par `try/catch`, et le paquet fonctionne même sans stockage.
- Les flashcards ne lisent ni n'écrivent **aucune donnée de la ligue** : elles n'ont aucun effet sur l'XP ni sur les captures.

---

## Découpage proposé

### Sprint 1 : MVP « je gère, je valide, ils voient »
US-50, US-53, US-01, US-02, US-04, US-05, US-10, US-11, US-15, US-20, US-31, US-60, US-63 · RT-01 à RT-08 (hors `precheck.yml` et `validate.yml`) · RT-10 · RT-12

**Definition of Done** :
- le formateur inscrit un joueur de test ;
- le joueur ouvre une demande et voit « ⏳ en attente » dans sa progression ;
- le formateur pose `✅ capture` ;
- en moins de 3 minutes, la créature apparaît dans le Codédex, la progression passe à « ✅ validé » et le classement est à jour ;
- une demande d'un login non inscrit est refusée ;
- les flashcards de chaque journée sont consultables sur mobile ;
- la CI est verte.

### Sprint 2 : Pilotage et engagement
US-51, US-52, US-54, US-03, US-06, US-12, US-13, US-16, US-17, US-21, US-22, US-30, US-32, US-61 · RT-09 complet (mondes, animations, accessibilité)

### Sprint 3 : Confort
US-07, US-14, US-23, US-33, US-40, US-41, US-62, US-64 · RT-11

## Questions ouvertes
- [ ] L'organisation Coda est-elle en GitHub Team ou Education, pour Pages sur un repo privé ?
- [ ] Les équipes sont-elles fixes pour les deux semaines, ou recomposées le lundi 14 ?
- [ ] Les exercices boss du Conseil des 4 sont-ils définis à l'avance ou improvisés ?
- [ ] Qui dessine les sprites : Claude Design, un concours étudiant ou un mélange ?
- [ ] Faut-il une remise à zéro entre les deux semaines, ou un cumul sur les 10 jours ?
- [ ] Les flashcards sont-elles ouvertes dès le début, ou au fil du calendrier (US-64) ?
- [ ] Faut-il un moment « quiz flashcards » en classe, validé par le formateur via US-52, pour qu'elles rapportent de l'XP ?
