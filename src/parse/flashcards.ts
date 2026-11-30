import type { Card, Deck } from '../types.ts';
import { pad } from './contenu.ts';

export class FlashcardsError extends Error {}

/**
 * Format (RT-12) :
 *   ## Jour NN · Titre   → ouvre un paquet
 *   ### Question         → ouvre une carte
 *   texte suivant        → réponse (Markdown)
 *   > 💡 ...             → astuce, en fin de réponse
 * Lève FlashcardsError (avec le numéro de ligne) si une carte n'a pas de réponse ou si un paquet est vide.
 */
export function parseFlashcards(markdown: string, knownDays?: number[]): Deck[] {
  const decks: Deck[] = [];
  let deck: Deck | undefined;
  let card: { question: string; line: number; body: string[] } | undefined;
  let deckLine = 0;
  let inFence = false;

  const closeCard = () => {
    if (!card || !deck) return;
    const body = [...card.body];
    while (body.length && body.at(-1)!.trim() === '') body.pop();
    let tip: string | undefined;
    const last = body.at(-1);
    const tipMatch = last?.match(/^>\s*💡\s*(.+)$/);
    if (tipMatch) {
      tip = tipMatch[1]!.trim();
      body.pop();
    }
    const answerMd = body.join('\n').trim();
    if (!answerMd) throw new FlashcardsError(`Ligne ${card.line} : la carte « ${card.question} » n'a pas de réponse`);
    deck.cards.push({ id: `d${pad(deck.day)}-${deck.cards.length + 1}`, day: deck.day, question: card.question, answerMd, tip });
    card = undefined;
  };
  const closeDeck = () => {
    closeCard();
    if (deck && deck.cards.length === 0) throw new FlashcardsError(`Ligne ${deckLine} : le paquet du jour ${deck.day} est vide`);
    deck = undefined;
  };

  markdown.split(/\r?\n/).forEach((line, index) => {
    const lineNo = index + 1;
    if (line.trim().startsWith('```')) inFence = !inFence;
    if (!inFence) {
      const deckHeading = line.match(/^## Jour (\d+)\s*·\s*(.+)$/);
      if (deckHeading) {
        closeDeck();
        const day = Number(deckHeading[1]);
        if (knownDays && !knownDays.includes(day)) throw new FlashcardsError(`Ligne ${lineNo} : le jour ${day} n'existe pas`);
        deck = { day, title: deckHeading[2]!.trim(), cards: [] };
        deckLine = lineNo;
        decks.push(deck);
        return;
      }
      const cardHeading = line.match(/^### (.+)$/);
      if (cardHeading && deck) {
        closeCard();
        card = { question: cardHeading[1]!.trim(), line: lineNo, body: [] };
        return;
      }
      if (line.trim() === '---' || /^##? /.test(line)) {
        if (/^##? /.test(line)) closeDeck();
        else closeCard();
        return;
      }
    }
    card?.body.push(line);
  });
  closeDeck();
  return decks;
}
