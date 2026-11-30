#!/usr/bin/env bash
# Crée (ou met à jour) les labels de la ligue. Idempotent.
#   ./scripts/setup-labels.sh            (repo courant)
#   ./scripts/setup-labels.sh owner/repo
set -euo pipefail
REPO_ARG=${1:+--repo "$1"}
label() { gh label create "$1" --color "$2" --description "$3" --force $REPO_ARG; }
label "⏳ en attente"  "d4af37" "Demande de capture en attente de validation"
label "✅ capture"     "2e8b57" "Capture validée par un arbitre"
label "✨ shiny"       "f9b734" "Contrainte du jour respectée (+30 XP)"
label "👑 boss"        "b5179e" "Exercice boss du Conseil des 4 (+100 XP)"
label "🔁 à revoir"    "ff9f6e" "Correction demandée par le formateur"
label "🚫 non inscrit" "555555" "Auteur absent de data/players.json"
