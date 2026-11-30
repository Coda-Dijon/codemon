# Brief Claude Design : Codémon, la ligue des lutins

> À coller tel quel dans Claude Design. Chaque section « Écran » peut aussi être envoyée seule.

## Contexte
Codémon est un site web statique (GitHub Pages) qui gamifie 10 journées d'entraînement au code **sans IA** pour des étudiants en développement (18-25 ans, fans de jeux vidéo).
Le **formateur gère les joueurs et valide chaque avancée**. Les étudiants « capturent » des créatures en réussissant des exercices. Le site leur permet de :
- **suivre leur progression** : ce qu'ils ont capturé, ce qui attend une validation, ce qu'il leur reste à faire ;
- **réviser** chaque journée avec des **flashcards** ;
- se comparer au reste de la promo grâce au classement (la **Ligue**).

L'univers est un mélange **monstres à collectionner façon RPG** × **Noël** × **monde à l'envers sombre et néon** (années 80, VHS, lumières de Noël qui clignotent). Il prolonge le calendrier de l'Avent Coda, où des lutins affrontent des créatures venues de l'« Upside Down ».

⚠️ **Identité 100 % originale** : ne reprendre aucun personnage, sprite, logo, police ou élément d'interface d'une licence existante (pas de Pokéball, pas de Pikachu, pas de Pokédex rouge). On garde seulement les mécaniques : collection, évolution, types, arènes, ligue.

## Direction artistique : reprendre l'identité de codadvent.fr
> **Priorité absolue** : Codémon doit avoir l'air d'une extension naturelle du calendrier [codadvent.fr](https://codadvent.fr/).
> On réutilise **ses couleurs, ses 3 thèmes (« mondes ») et ses polices** à l'identique, sans inventer de nouvelle palette.
> Référence visuelle : ouvrir codadvent.fr et basculer entre les 3 mondes.

### Polices (celles de codadvent.fr, auto-hébergées en `woff2`)
| Usage | Police | Fichier |
|---|---|---|
| Titres, noms de créatures, chiffres XP | **Anton** | `anton.woff2` |
| Texte courant, boutons, tableaux | **Montserrat** 400 / 700 | `montserrat-400.woff2`, `montserrat-700.woff2` |
| Code, identifiants d'exercices, logins | **JetBrains Mono** | `jetbrains-mono.woff2` |

N'utiliser aucune autre police : pas de police pixel. Le côté jeu rétro passe par les sprites, pas par la typographie.

### Les 3 mondes = les 3 thèmes du site
Codadvent.fr permet de basculer entre trois mondes. Codémon reprend le même sélecteur et les mêmes variables CSS.

**1. Hawkins** (thème par défaut, rouge Stranger Things sur fond noir)
```css
--st-red: #ff4d4d;          /* accent principal, titres, liens */
--st-dark-red: #b22222;
--st-black: #050505;
--st-dark: #0b0b0b;          /* surfaces */
--st-blue: #2761bd;
--st-red-glow: rgba(255, 77, 77, 0.5);   /* halos néon */
--st-red-shadow: rgba(255, 77, 77, 0.3);
--st-fog: rgba(255, 77, 77, 0.35);       /* brume */
--text-main: #f5f5f5;
--text-muted: #d3d3d3;
--christmas-red: #b22222;
--christmas-green: #2e8b57;
--christmas-gold: #d4af37;   /* or : badges, shiny, podium */
--background-gradient: linear-gradient(180deg, #1a1a1a, #000000);
```

**2. Upside Down** (bleu glacé, halos froids)
```css
--st-blue: #6ecbff;
--st-dark-blue: #1e4f7a;
--st-shadow: rgba(110, 203, 255, 0.35);
--st-glow: rgba(110, 203, 255, 0.6);
--text-main: #e6f6ff;
/* fond : radial-gradient(circle at center, #06131f 0%, #020814 70%) + lignes de balayage façon VHS */
```

**3. Abyss** (jaune ambré, monde caché)
```css
--abyss-yellow: #f9b734;
--abyss-dark-yellow: #8a5f12;
--abyss-brown: #2a1c07;
--abyss-shadow: rgba(249, 183, 52, 0.25);
--abyss-glow: rgba(249, 183, 52, 0.45);
--text-main: #fff6dc;
/* fond : radial-gradient(circle at center, #1a1206 0%, #0f0a03 65%, #050300 100%) */
```

### Idées pour exploiter les mondes dans le jeu
- **Semaine 1** (jours 7 à 11) se déroule à **Hawkins**, **semaine 2** (jours 14 à 18) dans l'**Upside Down**. Chaque arène prend la couleur de son monde.
- Le **monde Abyss** est un clin d'œil caché, comme sur le site : il se débloque quand toutes les créatures ont atteint leur forme finale, ou pour le Conseil des 4.
- **Shiny ✨, badges et podium** utilisent `--christmas-gold` avec un halo, dans tous les mondes.
- Les effets du site sont à reprendre : halos néon (`text-shadow`/`box-shadow` avec les variables `*-glow`), brume, lignes de balayage VHS et transition de « portail » entre les mondes.

### Ambiance générale
Le calendrier de codadvent.fr (lutins, univers Stranger Things, années 80, VHS, lumières de Noël) croisé avec une console de monstres à collectionner. Fonds sombres et accents néon, comme sur le site. Les créatures sont en pixel art propre.
- **Créatures** : sprites pixel art en 64×64 px, avec un style « silhouette » pour celles qui ne sont pas encore capturées. La variante ✨ shiny a une palette alternative et un scintillement.
- **Animations** : légères et désactivées si `prefers-reduced-motion`. Les principales sont l'ouverture d'une capture, une barre d'XP qui se remplit et des guirlandes qui clignotent.
- **Ton des textes** : tutoiement, humour geek, phrases courtes. Par exemple : « Tikotik sauvage apparaît ! », « Il te manque 15 XP pour évoluer ».

## Les 10 créatures (une par journée, 3 formes chacune)
Les couleurs de type ci-dessous servent **uniquement** de pastilles et de petits accents sur les cartes. L'interface reste dans les couleurs du monde actif.

| Jour | Type | Couleur du type | 🟢 Base | 🟡 Évolution | 🔴 Finale | Idée visuelle |
|---|---|---|---|---|---|---|
| 7 | ⏰ Temps | `#7AA2FF` | Tikotik | Chronolutin | Horlogarde | Petit lutin-horloge, puis gardien à sablier |
| 8 | 📋 Règle | `#FFD166` | Postito | Exemplume | Mappatriarche | Post-it vivant, puis sage couvert de fiches |
| 9 | 📈 Séquence | `#06D6A0` | Deltix | Séquenard | Courbyss | Serpent en escalier, puis dragon-courbe |
| 10 | 🐚 Shell | `#9B9B9B` | Grepou | Pipelin | Unixaure | Coquillage-terminal, puis gardien en tuyaux |
| 11 | 💧 Pur | `#4CC9F0` | Purifish | Immutor | Sansefeu | Poisson d'eau claire, puis cristal figé |
| 14 | 🔍 Regex | `#F72585` | Ancrette | Regexard | Lookahydre | Petite ancre `^`, puis hydre à plusieurs têtes |
| 15 | 🦄 Éthique | `#B5179E` | Clicotin | Ethicorne | Darkbuster | Curseur farceur, puis licorne justicière |
| 16 | 📡 Signal | `#FB8500` | Bipbip | Morsard | Décrypton | Antenne `* ~`, puis décodeur robotique |
| 17 | 🧬 Mutant | `#80ED99` | Survivor | Mutanéon | Tueurdemutant | Gélatine qui mute, puis chasseur en blouse |
| 18 | 🛡️ Résultat | `#FFC93C` | Okay | Eitherion | Monadragon | Bouclier « Ok », puis dragon à deux têtes Ok / Err |

## Écrans à concevoir

### Écran 1 : Accueil / Ligue (classement de la promo)
- **En-tête** : logo « Codémon », sous-titre « La ligue des lutins · Promo 2026 » et compteur « J-x avant Noël ».
- **Podium** des 3 premiers lutins : avatar GitHub, pseudo, XP, nombre de créatures.
- **Tableau du classement** : rang, avatar, pseudo, équipe, XP, une rangée de 10 mini-badges d'arène (gris ou colorés) et un compteur ✨. On peut basculer entre classement **par équipe** et **individuel**.
- **Fil « Dernières captures »** : « lutin-alice a fait évoluer Grepou en Pipelin · il y a 12 min ».
- **Carte « Arène du jour »** : thématique, créature à capturer en silhouette, et « 8/24 lutins l'ont capturée ».

### Écran 2 : Codédex d'un étudiant
- **Profil** : avatar, pseudo, équipe, niveau (« Lutin stagiaire » → « Chasseur de Démogorgon ») et barre d'XP.
- **Grille de 10 cartes de créatures**, une par jour. Chaque carte a 4 états à dessiner :
  1. **Inconnue** : silhouette noire et « ??? » ;
  2. **Base** : sprite coloré, nom et type ;
  3. **Évoluée / Finale** : sprite plus grand et 2 ou 3 pastilles d'évolution remplies ;
  4. **✨ Shiny** : contour doré scintillant.
- **Rangée des 10 badges d'arène** et emplacement « Conseil des 4 » (2 badges boss).
- **Historique** : liste des captures avec la date et un lien vers l'issue GitHub.
- **En tête de page, avant la grille** :
  - un encart « Mes demandes » quand il y en a (« 1 demande à revoir », « 2 en attente de validation ») ;
  - une carte « Prochain objectif » : « Encore 1 exercice 🟡 pour faire évoluer Grepou en Pipelin », avec le bouton « J'y vais ».
- Deux onglets : **Collection** (la grille de créatures) et **Progression** (écran 2 bis).

### Écran 2 bis : Ma progression (onglet du Codédex)
- **Frise des 10 journées** : 7, 8, 9, 10, 11 | 14, 15, 16, 17, 18. Chaque jour a une mini-jauge circulaire et le sprite de la créature en petit.
- **Section dépliable par journée** :
  - en-tête : thématique, sprite à la forme actuelle, « 3 / 7 validés » ;
  - liste des exercices : pastille de niveau 🟢🟡🔴, titre, pastille de plateforme, **état** ;
  - les 4 états sont toujours signalés par une icône et un texte : ✅ Validé · ⏳ En attente · 🔁 À revoir (lien « Voir le retour du formateur ») · ⬜ À faire (bouton « Demander une capture ») ;
  - bouton secondaire « 🃏 Réviser les flashcards du jour ».
- La journée en cours est dépliée par défaut, et les journées futures sont grisées.

### Écran 6 : Flashcards d'une journée
- **En-tête** : « Arène 10 · Ligne de commande Unix », sprite de la créature, compteur « 3 / 6 ».
- **Une grande carte centrée**, au format portrait sur mobile :
  - **recto** : la question en Montserrat 700, l'icône du type et « Touchez pour retourner » ;
  - **verso** : la réponse, avec éventuellement un bloc de code en JetBrains Mono (même style que les blocs de code de codadvent.fr) et un encadré « 💡 Astuce » ;
  - retournement 3D, avec un halo de la couleur du monde actif.
- **Sous la carte, une fois retournée** : deux gros boutons, « 🔁 À revoir » et « ✅ Je savais ».
- **Navigation** : ← / → et « Mélanger ». Rappel discret des raccourcis clavier (Espace, ←, →).
- **Écran de fin** : « 4 sues · 2 à revoir », une petite animation de la créature, et les boutons « Revoir les 2 cartes » et « Retour à l'arène ».
- **Variante « Révision générale »** : cartes de plusieurs jours mélangées, chacune avec la pastille de son jour.
- **État verrouillé** d'un paquet : cadenas et « Ouvre le 15 décembre ».

### Écran 7 : Vue arbitre (formateur)
- **Tableau** : une ligne par joueur et une colonne par journée.
  - Chaque cellule affiche le nombre d'exercices validés, avec deux pastilles « ⏳ n » et « 🔁 n » cliquables qui ouvrent les issues GitHub.
  - Une ligne mise en évidence signale un joueur sans capture depuis 2 jours.
- **En haut** : compteur global « 12 demandes en attente » et bouton « Ouvrir la file d'attente ».
- **Raccourcis** : « Inscrire un joueur » et « Valider une avancée ». Ils ouvrent les workflows GitHub correspondants.
- Le style est plus sobre et dense que le reste (outil de travail), mais reste dans le même univers.

### Écran 3 : Fiche d'une créature (modale ou page)
- Grand sprite, numéro (#007), type et couleur.
- Chaîne d'évolution avec les 3 formes et, entre chaque, ce qu'il faut faire : « 🟡 Réussir tous les exercices jaunes du jour 7 ».
- Liste des exercices du jour avec niveau, plateforme (Codewars, HackerRank, CodinGame, Advent of Code, Avent Coda) et état (validé, en attente, à revoir, non tenté).
- Bouton **« Demander une capture »**, qui ouvre le formulaire d'issue GitHub.
- Bouton **« 🃏 Réviser »**, qui ouvre les flashcards du jour.
- Encart « Faible contre / efficace contre » (table des types).

### Écran 4 : Arène du jour
- Bannière de la journée : « Arène 14 · Regex & Performance ».
- Objectif pédagogique en une phrase et contrainte du jour (« Aucun `throw` aujourd'hui ! »).
- Exercices groupés par niveau 🟢 / 🟡 / 🔴, avec un lien vers chaque plateforme.
- Jauge de la promo : « 62 % des lutins ont capturé Ancrette ».

### Écran 5 : Table des types
- Grille interactive « type attaquant × type défenseur » : super efficace, peu efficace ou neutre.
- Exemples : Résultat → Exception, Pur → Effet de bord, Test → Mutant, HashMap → O(n²).

### Composants à fournir
Sélecteur de monde (Hawkins / Upside Down / Abyss, comme sur codadvent.fr), carte créature (4 états), badge d'arène (verrouillé ou débloqué), barre d'XP, ligne de classement, pastille de plateforme, pastille de niveau 🟢🟡🔴, item du fil d'activité, toast « Nouvelle capture ! », pastille d'état d'exercice (✅ ⏳ 🔁 ⬜), jauge circulaire de journée, carte « Prochain objectif », flashcard (recto, verso, verrouillée), boutons d'auto-évaluation, cellule du tableau arbitre, bouton principal et bouton secondaire.

## Contraintes
- **Site statique**, publié sur GitHub Pages. Les données viennent d'un `data.json` généré au build, sans backend.
- **Mobile first** : les étudiants consultent le site sur leur téléphone. Marges latérales de 16 px, pas de défilement horizontal.
- **Accessibilité** : contrastes AA, état jamais signalé par la couleur seule (icône et texte en plus), navigation au clavier, `alt` sur les sprites.
- **Sobriété** : sprites en SVG ou en PNG léger, pas de vidéo. On réutilise les 4 fichiers `woff2` de codadvent.fr (pas d'appel à Google Fonts).
- **Contrastes** : vérifier le texte `--text-muted` et les accents rouge, bleu et jaune sur chacun des 3 fonds.

## Données d'exemple
```json
{
  "promo": "2026",
  "today": 14,
  "players": [
    { "login": "lutin-alice", "team": "Les Grelots", "xp": 340, "level": "Chasseur de Démogorgon",
      "captures": [ { "day": 7, "stage": 3, "shiny": true }, { "day": 10, "stage": 2, "shiny": false } ] },
    { "login": "lutin-bob", "team": "Les Flocons", "xp": 185, "level": "Lutin confirmé",
      "captures": [ { "day": 7, "stage": 1, "shiny": false } ] }
  ],
  "feed": [ { "login": "lutin-alice", "text": "a fait évoluer Grepou en Pipelin", "at": "2026-12-10T09:12:00Z" } ],
  "progress": {
    "lutin-bob": {
      "nextGoal": "Encore 1 exercice 🟡 pour faire évoluer Grepou en Pipelin",
      "days": [
        { "day": 10, "stage": 1, "exercises": [
          { "id": "d10-hackerrank-text-processing", "level": "green", "source": "HackerRank", "title": "Text Processing", "status": "validated" },
          { "id": "d10-cron", "level": "yellow", "source": "Avent 26", "title": "Chapitre 3 : cron", "status": "pending" },
          { "id": "d10-script-fantome", "level": "yellow", "source": "Avent 25", "title": "Le script fantôme", "status": "to-review" },
          { "id": "d10-calorie-counting", "level": "red", "source": "Advent of Code", "title": "Calorie Counting", "status": "todo" }
        ] }
      ]
    }
  },
  "flashcards": [
    { "id": "d10-2", "day": 10,
      "question": "Comment compter les occurrences de chaque valeur, de la plus fréquente à la moins fréquente ?",
      "answer": "<pre><code>sort | uniq -c | sort -rn</code></pre>",
      "tip": "uniq ne fusionne que les lignes adjacentes : il faut trier avant." }
  ]
}
```

Le contenu complet des flashcards (60 cartes, 6 par journée) est dans `flashcards.md`. Il peut servir de texte réel dans les maquettes.
