# Codémon · contenu

Une thématique par jour, alignée sur le chapitre du calendrier de l'Avent 2026.
Chaque journée propose une progression : **échauffement → cœur de la journée → pour aller plus loin**.
Le cœur de la journée (🟡) est toujours l'**exercice du jour du calendrier de l'Avent Coda 2026**, et lui seul.

> Règle du jeu : pas d'IA (ni chat, ni autocomplétion IA). Documentation officielle, tests et binôme/mob autorisés.

Sources :
- 🎄 **Avent 26** : [codadvent.fr](https://codadvent.fr/)
- 🎁 **Avent 25** : https://coda-dijon.github.io/advent-2025/
- 🥋 [Codewars](https://www.codewars.com) · 🧩 [CodinGame](https://www.codingame.com/training) · 🏆 [HackerRank](https://www.hackerrank.com) · ⭐ [Advent of Code](https://adventofcode.com)

| Jour | Chapitre 2026            | Thématique de la journée                     |
|------|--------------------------|----------------------------------------------|
| 7    | Bug (Local vs UTC)       | Dates, heures & débogage méthodique          |
| 8    | Example Mapping          | Découvrir et formaliser des règles métier    |
| 9    | Algorithmique            | Analyser des séquences et parser des entrées |
| 10   | Unix command             | Traiter des données avec la ligne de commande |
| 11   | CQS & Pure functions     | Immutabilité, fonctions pures, état explicite |
| 14   | Performance / Regex      | Expressions régulières & complexité          |
| 15   | Enshittification         | UX éthique, dark patterns & audit web        |
| 16   | Algorithmique (Morse)    | Encodage / décodage de chaînes               |
| 17   | Mutation Testing         | Qualité réelle des tests                     |
| 18   | Avoid Exceptions         | Modéliser les erreurs (Result / Option)      |

---

## Jour 7 : Dates, heures & débogage méthodique
**Objectif** : manipuler le temps sans piège (fuseaux, UTC, formats, durées) et traquer un bug avec méthode (reproduire → test rouge → corriger).

| Niveau | Plateforme | Exercice | Pourquoi |
|--------|------------|----------|----------|
| 🟢 | 🎄 Avent 26 | [Chapitre 0 : Bug Bounty](https://codadvent.fr/?day=00) | Échauffement : reproduire un bug par un test avant de corriger |
| 🟢 | 🏆 HackerRank | [Time Conversion](https://www.hackerrank.com/challenges/time-conversion/problem) | Format 12h → 24h, cas limites `12:00AM` / `12:00PM` |
| 🟢 | 🥋 Codewars | [Human Readable Time](https://www.codewars.com/kata/human-readable-time) (5 kyu) | Secondes → `HH:MM:SS` |
| 🟡 | 🎄 Avent 26 | [Chapitre 7 : Bug (Local vs UTC)](https://codadvent.fr/?day=07) | **Exercice du jour** du calendrier de l'Avent Coda : le cœur de la journée |
| 🔴 | 🏆 HackerRank | [Day of the Programmer](https://www.hackerrank.com/challenges/day-of-the-programmer/problem) | Calendriers julien/grégorien, années bissextiles |
| 🔴 | 🥋 Codewars | [Human readable duration format](https://www.codewars.com/kata/human-readable-duration-format) (4 kyu) | Durées, pluriels, formatage |
| 🔴 | ⭐ AoC 2018 | [Day 4 : Repose Record](https://adventofcode.com/2018/day/4) | Logs horodatés **non triés** à remettre dans l'ordre : très proche du chapitre 7 |
| 🔴 | 🎁 Avent 25 | [Jour 11 : Un bug bloque la tournée](https://coda-dijon.github.io/advent-2025/?day=11) | Bug + règle du Scout |

**Défi bonus** : rejouer le chapitre 7 en injectant une horloge (`Clock`) pour rendre les tests déterministes.

---

## Jour 8 : Découvrir et formaliser des règles métier (Example Mapping)
**Objectif** : avant de coder, produire une carte Règles / Exemples / Questions, puis transformer les exemples en tests.

Déroulé conseillé : pour chaque exercice, **20 min d'Example Mapping** (post-its ou markdown) **avant** d'écrire la moindre ligne de code.

| Niveau | Plateforme | Exercice | Pourquoi |
|--------|------------|----------|----------|
| 🟢 | 🥋 Codewars | [Leap Years](https://www.codewars.com/kata/leap-years) (8 kyu) | Peu de règles, beaucoup de cas limites |
| 🟡 | 🎄 Avent 26 | [Chapitre 8 : Example Mapping](https://codadvent.fr/?day=08) | **Exercice du jour** du calendrier de l'Avent Coda : le cœur de la journée |
| 🔴 | ⭐ AoC 2020 | [Day 4 : Passport Processing](https://adventofcode.com/2020/day/4) | Une règle par champ, idéal pour l'Example Mapping |
| 🔴 | ⭐ AoC 2023 | [Day 7 : Camel Cards](https://adventofcode.com/2023/day/7) | Règles de classement + partie 2 qui change une règle (joker) |
| 🔴 | 🥋 Codewars | [Ten-Pin Bowling](https://www.codewars.com/kata/ten-pin-bowling) (4 kyu) | Règles métier piégeuses (strike, spare, 10e frame) |
| 🔴 | 🎁 Avent 25 | [Jour 6 : Une histoire de poids](https://coda-dijon.github.io/advent-2025/?day=06) | Transformer les exemples en tests unitaires |

**Livrable** : une example map par exercice + les tests qui en découlent.

---

## Jour 9 : Analyser des séquences et parser des entrées
**Objectif** : lire un fichier d'entrée, découper, classifier des suites de nombres (deltas, monotonie, seuils).

| Niveau | Plateforme | Exercice | Pourquoi |
|--------|------------|----------|----------|
| 🟢 | 🧩 CodinGame | [Temperatures](https://www.codingame.com/training/easy/temperatures) | Températures, valeur la plus proche de 0 |
| 🟢 | ⭐ AoC 2021 | [Day 1 : Sonar Sweep](https://adventofcode.com/2021/day/1) | Compter les hausses, fenêtres glissantes |
| 🟢 | 🏆 HackerRank | [Breaking the Records](https://www.hackerrank.com/challenges/breaking-best-and-worst-records/problem) | Parcours de séquence avec état min/max |
| 🟡 | 🎄 Avent 26 | [Chapitre 9 : Algorithmique](https://codadvent.fr/?day=09) | **Exercice du jour** du calendrier de l'Avent Coda : le cœur de la journée |
| 🔴 | ⭐ AoC 2024 | [Day 2 : Red-Nosed Reports](https://adventofcode.com/2024/day/2) | Séquences croissantes/décroissantes avec deltas bornés : jumeau du chapitre 9 |
| 🔴 | ⭐ AoC 2023 | [Day 9 : Mirage Maintenance](https://adventofcode.com/2023/day/9) | Différences successives, extrapolation |
| 🔴 | 🎁 Avent 25 | [Jour 9 : Une distance en traîneau](https://coda-dijon.github.io/advent-2025/?day=09) | Parsing + tri + calcul |
| 🔴 | 🎁 Avent 25 | [Jour 14 : Le chemin des cadeaux](https://coda-dijon.github.io/advent-2025/?day=14) | Algo sur entrée volumineuse |

---

## Jour 10 : Traiter des données avec la ligne de commande
**Objectif** : maîtriser `grep`, `cut`, `sort`, `uniq`, `wc`, `head`, `tail`, `tr` et les pipes.

**Contrainte** : interdit d'écrire un script, uniquement des one-liners.

| Niveau | Plateforme | Exercice | Pourquoi |
|--------|------------|----------|----------|
| 🟢 | 🏆 HackerRank | [Linux Shell → Text Processing](https://www.hackerrank.com/domains/shell?filters%5Bsubdomains%5D%5B%5D=text-processing) : *Cut #1 à #9*, *Head/Tail of a Text File*, *Sort Command #1 à #7*, *'Uniq' Command #1 à #4*, *'Grep' #1 à #3*, *'Tr' Command #1 à #3* | Une commande à la fois, progressivement |
| 🟡 | 🎄 Avent 26 | [Chapitre 10 : Unix command](https://codadvent.fr/?day=10) | **Exercice du jour** du calendrier de l'Avent Coda : le cœur de la journée |
| 🔴 | 🎄 Avent 26 | [Chapitre 3 : cron](https://codadvent.fr/?day=03) | Révision système |
| 🔴 | 🎁 Avent 25 | [Jour 3 : Le script fantôme](https://coda-dijon.github.io/advent-2025/?day=03) | Droits d'exécution |
| 🔴 | ⭐ AoC 2022 | [Day 1 : Calorie Counting](https://adventofcode.com/2022/day/1) | À résoudre **uniquement** avec des pipes (`awk` toléré en dernier recours) |
| 🔴 | 🎁 Avent 25 | [Jour 20 : Logistique Elfique](https://coda-dijon.github.io/advent-2025/?day=20) | Recréer `ls` : comprendre ce que fait la commande |

**Défi bonus** : prendre un vrai fichier de logs (`/var/log/system.log`, logs nginx…) et produire le top 10 des erreurs en une ligne.

---

## Jour 11 : Immutabilité, fonctions pures, état explicite (CQS)
**Objectif** : séparer commandes et requêtes, écrire des fonctions `state + input → newState` sans effet de bord.

**Contrainte** : aucune mutation. Les objets sont immuables, chaque déplacement renvoie une nouvelle valeur.

| Niveau | Plateforme | Exercice | Pourquoi |
|--------|------------|----------|----------|
| 🟢 | ⭐ AoC 2016 | [Day 1 : No Time for a Taxicab](https://adventofcode.com/2016/day/1) | Rotations L/R + avancer sur une grille |
| 🟡 | 🎄 Avent 26 | [Chapitre 11 : CQS & Pure functions](https://codadvent.fr/?day=11) | **Exercice du jour** du calendrier de l'Avent Coda : le cœur de la journée |
| 🔴 | ⭐ AoC 2020 | [Day 12 : Rain Risk](https://adventofcode.com/2020/day/12) | Navigation par commandes : un rover en tout sauf le nom |
| 🔴 | ⭐ AoC 2022 | [Day 9 : Rope Bridge](https://adventofcode.com/2022/day/9) | État dérivé (la queue suit la tête), sans mutation |
| 🔴 | 🎁 Avent 25 | [Jour 10 : La quête du cadeau parfait](https://coda-dijon.github.io/advent-2025/?day=10) | Strategy pattern : passer du comportement en paramètre |
| 🔴 | Kata | **Mars Rover** en version immuable (`Rover.execute("LMLMRM")` renvoie un nouveau `Rover`) | Rejouer le chapitre 11 en partant de zéro |

**Défi bonus** : vérifier la propriété `même état + mêmes commandes ⇒ même résultat` avec un test exécuté 1 000 fois dans un ordre aléatoire.

---

## Jour 14 : Expressions régulières & complexité
**Objectif** : savoir quand une regex simplifie un code, et mesurer (pas deviner) une performance.

| Niveau | Plateforme | Exercice | Pourquoi |
|--------|------------|----------|----------|
| 🟢 | 🏆 HackerRank | [Domaine Regex](https://www.hackerrank.com/domains/regex) : *Introduction* puis *Character Class* et *Repetitions* | Les bases, une notion par exercice |
| 🟢 | 🥋 Codewars | [Regex validate PIN code](https://www.codewars.com/kata/regex-validate-pin-code) (7 kyu) | Ancres `^` / `$` |
| 🟡 | 🎄 Avent 26 | [Chapitre 14 : Validation des codes traîneau](https://codadvent.fr/?day=14) | **Exercice du jour** du calendrier de l'Avent Coda : le cœur de la journée |
| 🔴 | 🥋 Codewars | [Regex Password Validation](https://www.codewars.com/kata/regex-password-validation) (5 kyu) | Lookaheads |
| 🔴 | ⭐ AoC 2024 | [Day 3 : Mull It Over](https://adventofcode.com/2024/day/3) | Extraire des motifs d'une entrée corrompue |
| 🔴 | ⭐ AoC 2015 | [Day 5 : Doesn't He Have Intern-Elvish Dreams?](https://adventofcode.com/2015/day/5) | Règles « nice/naughty » : regex vs boucles |
| 🔴 | 🥋 Codewars | [Sum of Pairs](https://www.codewars.com/kata/sum-of-pairs) (5 kyu) | La solution naïve dépasse le temps imparti : O(n²) → O(n) |
| 🔴 | ⭐ AoC 2021 | [Day 6 : Lanternfish](https://adventofcode.com/2021/day/6) | Partie 1 naïve OK, partie 2 impossible sans changer de modèle |

**Défi bonus** : benchmarker (JMH / BenchmarkDotNet / `hyperfine`) une version boucle vs regex sur *Passport Processing* (AoC 2020 Day 4).

---

## Jour 15 : UX éthique, dark patterns & audit web
**Objectif** : reconnaître les mécanismes d'enshittification et de dark patterns, savoir auditer une page (perf, accessibilité, sobriété).

| Niveau | Plateforme | Exercice | Pourquoi |
|--------|------------|----------|----------|
| 🟢 | Web | Catalogue [deceptive.design](https://www.deceptive.design/types) : trouver 5 dark patterns dans des sites/applis du quotidien (captures + nom du pattern) | Savoir les nommer |
| 🟡 | 🎄 Avent 26 | [Chapitre 15 : Enshittification](https://codadvent.fr/?day=15) | **Exercice du jour** du calendrier de l'Avent Coda : le cœur de la journée |
| 🔴 | 🎁 Avent 25 | [Jour 5 : Le piège de la date infernale](https://coda-dijon.github.io/advent-2025/?day=05) ([galerie](https://coda-dijon.github.io/datepickers-from-hell/)) | Implémenter des dark patterns pour les comprendre |
| 🔴 | 🎁 Avent 25 | [Jour 13 : La marketplace des Elfes](https://coda-dijon.github.io/advent-2025/?day=13) | Audit Lighthouse / EcoIndex |
| 🔴 | 🎄 Avent 26 | [Chapitre 12 : 404 / Web Component](https://codadvent.fr/?day=12) | HTML / CSS / JS sans framework |
| 🔴 | 🎁 Avent 25 | [Jour 19 : Le vrai visage du Père Noël](https://coda-dijon.github.io/advent-2025/?day=19) | Gestion d'événements clavier (Konami Code) |
| 🔴 | Atelier | Reprendre un dark pattern trouvé le matin et coder sa **version éthique** (même besoin business, sans tromper l'utilisateur) | Proposer une alternative, pas seulement critiquer |

---

## Jour 16 : Encodage / décodage de chaînes
**Objectif** : tables de correspondance, découpage de chaînes, gestion des séparateurs et des entrées corrompues.

| Niveau | Plateforme | Exercice | Pourquoi |
|--------|------------|----------|----------|
| 🟢 | 🥋 Codewars | [Decode the Morse code](https://www.codewars.com/kata/decode-the-morse-code) (6 kyu) | Jumeau direct du chapitre 16 |
| 🟢 | 🏆 HackerRank | [Caesar Cipher](https://www.hackerrank.com/challenges/caesar-cipher-1/problem) | Décalage, modulo |
| 🟡 | 🎄 Avent 26 | [Chapitre 16 : Algorithmique (Morse)](https://codadvent.fr/?day=16) | **Exercice du jour** du calendrier de l'Avent Coda : le cœur de la journée |
| 🔴 | 🧩 CodinGame | [Chuck Norris](https://www.codingame.com/training/easy/unary) | Binaire → encodage unaire |
| 🔴 | 🧩 CodinGame | [ASCII Art](https://www.codingame.com/training/easy/ascii-art) | Mapping caractères → représentation |
| 🔴 | 🥋 Codewars | [Decode the Morse code, advanced](https://www.codewars.com/kata/decode-the-morse-code-advanced) (4 kyu) | Bits → Morse, détecter l'unité de temps |
| 🔴 | 🎄 Avent 26 | [Chapitre 1 : message elfique (binaire → ASCII)](https://codadvent.fr/?day=01) | Révision |
| 🔴 | 🎁 Avent 25 | [Jour 16 : Un message secret](https://coda-dijon.github.io/advent-2025/?day=16) | Déchiffrement guidé par énigme |
| 🔴 | 🥋 Codewars | [Decode the Morse code, for real](https://www.codewars.com/kata/decode-the-morse-code-for-real) (2 kyu) | Signal bruité : pour les plus avancés |

---

## Jour 17 : Qualité réelle des tests (Mutation Testing)
**Objectif** : comprendre que 100 % de couverture ne prouve rien, utiliser un outil de mutation (PIT, Stryker, Stryker.NET, Infection) et écrire les tests qui tuent les mutants.

Déroulé : sur chaque exercice, **1) résoudre avec tests 2) lancer la mutation 3) tuer les survivants**.

| Niveau | Plateforme | Exercice | Pourquoi |
|--------|------------|----------|----------|
| 🟢 | 🥋 Codewars | [Roman Numerals Encoder](https://www.codewars.com/kata/roman-numerals-encoder) (6 kyu) | Beaucoup de conditions = beaucoup de mutants |
| 🟢 | 🎁 Avent 25 | [Jour 6 : Une histoire de poids](https://coda-dijon.github.io/advent-2025/?day=06) | Reprendre ses tests de l'an dernier et les passer à la mutation |
| 🟡 | 🎄 Avent 26 | [Chapitre 17 : Mutation Testing](https://codadvent.fr/?day=17) | **Exercice du jour** du calendrier de l'Avent Coda : le cœur de la journée |
| 🔴 | 🎄 Avent 26 | [Chapitre 14 : validation des codes traîneau](https://codadvent.fr/?day=14) | Valider que les tests survivent au refactoring regex |
| 🔴 | ⭐ AoC 2020 | [Day 4 : Passport Processing](https://adventofcode.com/2020/day/4) | Bornes (`>=` vs `>`) : terrain de jeu idéal des mutants |
| 🔴 | Kata | **Gilded Rose** (repo d'Emily Bache) : golden master puis mutation testing | Sécuriser un legacy avant refactoring |

---

## Jour 18 : Modéliser les erreurs (Result / Option)
**Objectif** : remplacer `throw` et `null` par des types explicites (`Optional`, `Result`/`Either`) et chaîner les étapes (`map`, `flatMap`).

**Contrainte** : aucun `throw`, aucun `null` retourné dans le code écrit aujourd'hui.

| Niveau | Plateforme | Exercice | Pourquoi |
|--------|------------|----------|----------|
| 🟢 | 🥋 Codewars | [Valid Parentheses](https://www.codewars.com/kata/valid-parentheses) (5 kyu) | Échauffement : retourner un résultat, pas une exception |
| 🟡 | 🎄 Avent 26 | [Chapitre 18 : Avoid Exceptions](https://codadvent.fr/?day=18) | **Exercice du jour** du calendrier de l'Avent Coda : le cœur de la journée |
| 🔴 | 🎄 Avent 26 | [Chapitre 6 : Robustesse du parsing GQS](https://codadvent.fr/?day=06) | Parser = cas d'école pour `Result` |
| 🔴 | 🎁 Avent 25 | [Jour 18 : Le mystère du GQS](https://coda-dijon.github.io/advent-2025/?day=18) | Conversion avec entrées invalides |
| 🔴 | ⭐ AoC 2021 | [Day 10 : Syntax Scoring](https://adventofcode.com/2021/day/10) | Deux types d'échec (*corrupted* / *incomplete*) à modéliser |
| 🔴 | ⭐ AoC 2020 | [Day 8 : Handheld Halting](https://adventofcode.com/2020/day/8) | Programme qui boucle vs termine : `Result<Accumulator, InfiniteLoop>` |
| 🔴 | 🎁 Avent 25 | [Jour 17 : if... elfe... refactor](https://coda-dijon.github.io/advent-2025/?day=17) | Object Calisthenics, complément naturel |

Ressources : [How to avoid Exceptions](https://xtrem-tdd.netlify.app/Flavours/Design/avoid-exceptions) · [Monads by Example](https://xtrem-tdd.netlify.app/Flavours/Design/monads)
