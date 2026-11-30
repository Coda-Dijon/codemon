# Flashcards Codémon

Source des paquets de révision, un paquet par journée. Le build lit ce fichier (voir RT-12 dans `Backlog.md`).

**Format à respecter** (le formateur peut éditer librement le contenu) :
- `## Jour NN · Titre` ouvre un paquet ;
- `### Question` ouvre une carte ;
- tout ce qui suit jusqu'au prochain titre est la **réponse** (Markdown, blocs de code autorisés) ;
- une ligne `> 💡 ...` en fin de réponse est affichée comme astuce.

---

## Jour 07 · Dates, heures & débogage

### Quelle est la différence entre l'heure locale et UTC ?
UTC est la référence universelle : pas de fuseau, pas d'heure d'été.
L'heure locale = UTC + un décalage qui **change** selon le lieu et la saison (Paris : +1 en hiver, +2 en été).

### Pourquoi stocker et comparer les horodatages en UTC ?
Parce qu'UTC donne un **ordre total** sans trou ni doublon : aucun saut au passage à l'heure d'été.
On ne convertit en heure locale qu'au moment de l'**affichage**.

### Que signifie `2026-12-07T06:42:01Z` ?
Une date au format **ISO 8601** : date, `T`, heure. Le `Z` (« Zulu ») veut dire UTC, c'est-à-dire un décalage `+00:00`.

### Pourquoi `LocalDateTime.now()` ou `new Date()` dans le code métier rend-il les tests fragiles ?
C'est une **dépendance cachée** à l'horloge système : le résultat change à chaque exécution.
On injecte plutôt une horloge (`Clock`, `TimeProvider`…) que les tests peuvent figer.

### Une journée dure-t-elle toujours 24 heures ?
Non. En heure locale, le jour du changement d'heure dure **23 h ou 25 h**.
Pour calculer des durées, il faut travailler en UTC ou avec des types de durée dédiés.

### Quelle démarche suivre pour corriger un bug ?
1. Le **reproduire**.
2. Écrire un **test rouge** qui le prouve.
3. Corriger le plus simplement possible : le test passe au vert.
4. Chercher le **même bug ailleurs**.
> 💡 Sans test rouge d'abord, rien ne prouve que tu as corrigé le bon problème.

---

## Jour 08 · Example Mapping

### Que représentent les 4 couleurs de cartes en Example Mapping ?
- 🟨 **Jaune** : la user story
- 🟦 **Bleu** : une règle métier
- 🟩 **Vert** : un exemple concret qui illustre une règle
- 🟥 **Rouge** : une question sans réponse

### À quoi sert l'Example Mapping ?
À construire une **compréhension partagée** de la story *avant* de coder, en découvrant les règles, les exemples et les zones d'ombre.

### Quelle est la différence entre une règle et un exemple ?
La **règle** est une généralité : « une séquence strictement croissante indique un réveil ».
L'**exemple** est un cas concret avec des données précises : « `-12, -8, -4` → RÉVEIL ».

### Que révèle une carte avec beaucoup de rouges ? Et beaucoup de bleus ?
- Beaucoup de 🟥 : la story **n'est pas prête**, il manque des réponses du métier.
- Beaucoup de 🟦 : la story est **trop grosse**, il faut la découper.

### Que faire d'une carte rouge ?
Ne **pas inventer** la réponse. On la note et on identifie qui peut répondre (le métier, le PO).

### Comment passe-t-on d'une example map au code ?
Chaque exemple 🟩 devient un scénario `Étant donné / Quand / Alors` (Gherkin), puis un **test automatisé**.

---

## Jour 09 · Séquences & parsing

### Comment savoir si une séquence est strictement croissante ?
On compare chaque paire de voisins : pour tout `i`, `a[i+1] > a[i]`.
On s'arrête dès qu'une paire échoue.

### Combien de deltas pour une séquence de `n` valeurs ?
`n - 1`. Chaque delta vaut `a[i+1] - a[i]`.

### Quelle est la complexité pour vérifier qu'une séquence est monotone ?
**O(n)** : un seul parcours suffit.

### Pourquoi séparer le parsing de la logique ?
Pour **tester la logique** sans fichier : `texte → structure de données → fonction pure → résultat`.

### Quels pièges guettent le parsing d'un fichier de nombres ?
Espaces multiples, ligne vide finale, fins de ligne Windows `\r\n`, nombres négatifs.
```ts
line.trim().split(/\s+/).map(Number)
```

### Comment comparer deux fenêtres glissantes de 3 valeurs sans tout additionner ?
`a[i] + a[i+1] + a[i+2]` vs `a[i+1] + a[i+2] + a[i+3]` : les termes communs s'annulent.
Il suffit de comparer `a[i+3] > a[i]`.

---

## Jour 10 · Ligne de commande Unix

### Que fait le pipe `|` ?
Il branche la **sortie standard** d'une commande sur l'**entrée standard** de la suivante.

### Comment compter les occurrences de chaque valeur, de la plus fréquente à la moins fréquente ?
```sh
sort | uniq -c | sort -rn
```
> 💡 `uniq` ne fusionne que les lignes **adjacentes** : il faut trier avant.

### Comment extraire la 2e colonne d'une ligne séparée par des espaces ?
```sh
cut -d' ' -f2
```

### Que font `grep -c`, `grep -v` et `grep -i` ?
- `-c` : compte les lignes qui correspondent
- `-v` : inverse, garde les lignes qui **ne** correspondent **pas**
- `-i` : ignore la casse

### Pourquoi des dates ISO 8601 se trient-elles correctement avec un simple `sort` ?
Le format va du plus grand au plus petit (année → seconde) avec une **largeur fixe**.
L'ordre alphabétique est donc aussi l'ordre chronologique, à condition que le fuseau soit le même.

### Quelle est la différence entre `>` et `>>` ?
`>` **écrase** le fichier, `>>` **ajoute** à la fin.

---

## Jour 11 · CQS & fonctions pures

### Que dit le principe CQS (Command Query Separation) ?
Une méthode est **soit** une *commande* (elle modifie l'état et ne retourne rien), **soit** une *requête* (elle retourne une valeur sans rien modifier). Jamais les deux.

### Qu'est-ce qu'une fonction pure ?
1. Mêmes entrées → **toujours** même sortie.
2. **Aucun effet de bord.**

### Cite 4 effets de bord.
Modifier un attribut ou une variable globale, écrire dans un fichier ou une base, logger, lire l'horloge, tirer un nombre aléatoire, appeler le réseau.

### Un test passe seul mais échoue avec les autres. Que soupçonner ?
Un **état partagé mutable** (champ `static`, singleton, objet réutilisé entre tests) : l'ordre d'exécution change le résultat.

### Comment rendre un objet immuable en pratique ?
Champs `final` / `readonly`, pas de setter, et des méthodes qui **retournent un nouvel objet** (`rover.move()` renvoie un nouveau `Rover`). Les `record` aident.

### Qu'est-ce que la transparence référentielle ?
On peut remplacer un appel par son résultat **sans changer** le programme. C'est vrai uniquement pour les fonctions pures.

---

## Jour 14 · Regex & performance

### À quoi servent `^` et `$` ?
Ce sont des ancres : début et fin de chaîne.
Sans elles, `\d{4}` trouve une correspondance dans `"12345"`, alors que `^\d{4}$` la refuse.

### Que signifient `\d`, `[A-Z]`, `{2}`, `+`, `*` et `?` ?
`\d` un chiffre · `[A-Z]` une majuscule · `{2}` exactement 2 fois · `+` 1 fois ou plus · `*` 0 fois ou plus · `?` 0 ou 1 fois.

### Quelle différence entre `(...)` et `(?:...)` ?
`(...)` **capture** le texte trouvé (récupérable ensuite). `(?:...)` regroupe **sans** capturer.

### À quoi sert un lookahead comme `(?=.*\d)` ?
Il **vérifie** qu'une condition est vraie plus loin dans la chaîne **sans consommer** de caractères. C'est pratique pour cumuler des règles de mot de passe.

### Ton entrée double de taille. Combien de temps prend un algorithme O(n) ? Et O(n²) ?
O(n) : environ **2×** plus de temps. O(n²) : environ **4×** plus.
> 💡 Un `Set` ou une `Map` permet souvent de passer de O(n²) à O(n).

### Comment mesurer correctement une performance ?
Un benchmark avec **échauffement** et **plusieurs itérations**, avec un outil dédié (JMH, BenchmarkDotNet, `hyperfine`). Jamais un seul `console.time`.
> 💡 Mesurer avant d'optimiser.

### Qu'est-ce que le « catastrophic backtracking » ?
Certaines regex, comme `(a+)+$`, explorent un nombre exponentiel de chemins sur une entrée qui ne correspond pas. Le programme se fige : c'est une faille de type **ReDoS**.

---

## Jour 15 · Enshittification & dark patterns

### Qu'est-ce que l'enshittification (Cory Doctorow) ?
La dégradation d'une plateforme en 3 temps :
1. elle est bonne pour ses utilisateurs ;
2. elle les exploite au profit de ses clients professionnels ;
3. elle exploite tout le monde au profit de ses actionnaires.

### Qu'est-ce qu'un dark pattern ?
Une interface conçue pour pousser l'utilisateur à faire quelque chose **contre son intérêt**.

### Cite 4 dark patterns.
Confirmshaming (« Non merci, je n'aime pas économiser »), abonnement facile à prendre mais **difficile à résilier**, article ajouté en douce au panier, **fausse urgence** (« plus que 2 en stock ! »), case pré-cochée.

### Que mesure Lighthouse ?
4 catégories : **Performance**, **Accessibilité**, **Bonnes pratiques**, **SEO**.

### Sur quoi se base l'EcoIndex ?
Taille du **DOM**, nombre de **requêtes**, **poids** de la page. Il en tire une note de A à G.

### Que dit le RGPD sur les bandeaux de cookies ?
Le consentement doit être **libre** : refuser doit être **aussi simple** qu'accepter.

---

## Jour 16 · Encodage & décodage

### Quelle structure utiliser pour décoder un alphabet (Morse, César…) ?
Une **table de correspondance** (`Map` / dictionnaire), avec un accès en O(1).

### Morse de l'Upside Down : faut-il découper d'abord sur `/` ou sur `//` ?
D'abord sur `//` (les **mots**), puis chaque mot sur `/` (les **lettres**). Dans l'autre ordre, la frontière entre les mots est perdue.

### Encodage, chiffrement, hachage : quelle différence ?
- **Encodage** : réversible, **sans clé** (Base64, Morse)
- **Chiffrement** : réversible **avec une clé** (AES, César)
- **Hachage** : **non réversible** (SHA-256)

### Base64 protège-t-il une donnée ?
Non. C'est un encodage : n'importe qui peut le décoder.

### Quel est le code ASCII de `'A'` ? Et de `'a'` ?
`'A'` = 65 (`01000001`) et `'a'` = 97. L'écart entre majuscule et minuscule est de 32.

### Comment décaler une lettre minuscule de `k` positions (César) ?
```ts
String.fromCharCode((c.charCodeAt(0) - 97 + k) % 26 + 97)
```
> 💡 Le modulo fait revenir de `z` à `a`.

---

## Jour 17 · Mutation testing

### Qu'est-ce que le mutation testing ?
Un outil modifie automatiquement le code (crée des **mutants**) puis relance les tests. Un bon test **échoue** face au mutant : il le **tue**.

### Que signifie un mutant survivant ?
Un changement de comportement que **personne ne détecte** : il manque un test, ou une assertion est trop faible.

### Pourquoi 100 % de couverture ne prouve-t-il pas que les tests sont bons ?
La couverture compte les lignes **exécutées**, pas les lignes **vérifiées**. Un test sans assertion couvre du code.

### Cite 4 mutations classiques.
`>` → `>=`, `+` → `-`, `true` → `false`, suppression d'un appel de méthode, retour d'une valeur vide.

### Qu'est-ce qu'un mutant équivalent ?
Une mutation qui **ne change pas** le comportement observable. Il est impossible à tuer, donc on l'ignore.

### Quel outil pour quel langage ?
**PIT** (Java), **Stryker** (JS/TS), **Stryker.NET** (C#), **Infection** (PHP).
Score de mutation = mutants tués ÷ mutants générés.

---

## Jour 18 · Modéliser les erreurs

### Pourquoi éviter les exceptions pour les échecs métier ?
L'échec est **invisible dans la signature**, le flux saute comme un `goto` caché, et l'appelant peut oublier de le gérer.

### À quoi sert `Option` / `Optional` / `Maybe` ?
À représenter une valeur **présente ou absente** sans `null`. Le compilateur force à traiter les deux cas.

### À quoi sert `Result` / `Either` ?
À représenter **soit un succès** (avec une valeur), **soit un échec** (avec une erreur explicite).
Par convention, `Left` = erreur et `Right` = succès (« right » = correct).

### `map` ou `flatMap` ?
- `map` : la fonction retourne une valeur simple, `T → U`.
- `flatMap` : la fonction retourne déjà un `Result`, `T → Result<U>`. Cela évite d'obtenir un `Result<Result<U>>`.

### Quand une exception reste-t-elle légitime ?
Pour les situations **vraiment exceptionnelles** et non récupérables : bug de programmation, mémoire épuisée, configuration absente au démarrage.

### Qu'est-ce que le « Railway Oriented Programming » ?
Deux rails : **succès** et **échec**. Chaque étape s'exécute sur le rail succès, et dès qu'une étape échoue, on reste sur le rail échec jusqu'au bout.
