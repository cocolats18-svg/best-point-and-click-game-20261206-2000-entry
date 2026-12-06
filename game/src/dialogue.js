// The dialogue box: a queue of spoken lines, one shown at a time, advanced
// by click or Enter. Each line names its speaker and its text.
export function createDialogue() {
  return { queue: [], current: null, shownChars: 0 };
}

/** Add lines to the queue; the first shows at once when nothing is showing. */
export function say(dialogue, speaker, text) {
  dialogue.queue.push({ speaker, text });
  if (!dialogue.current) advanceDialogue(dialogue);
}

/** Add several lines at once, in order. */
export function sayMany(dialogue, lines) {
  for (const line of lines) dialogue.queue.push(line);
  if (!dialogue.current) advanceDialogue(dialogue);
}

/** Move to the next queued line; returns true when a line is now showing. */
export function advanceDialogue(dialogue) {
  if (dialogue.queue.length === 0) {
    dialogue.current = null;
    dialogue.shownChars = 0;
    return false;
  }
  dialogue.current = dialogue.queue.shift();
  dialogue.shownChars = 0;
  return true;
}

/** Reveal the current line's text a little further (typewriter effect). */
export function stepDialogue(dialogue, dt) {
  if (!dialogue.current) return;
  const full = dialogue.current.text.length;
  dialogue.shownChars = Math.min(full, dialogue.shownChars + dt * 55);
}

/** True when a dialogue line is on screen. */
export function isDialogueShowing(dialogue) {
  return dialogue.current !== null;
}

/** The text of the current line, up to the typewriter reveal. */
export function visibleDialogueText(dialogue) {
  if (!dialogue.current) return '';
  return dialogue.current.text.slice(0, Math.floor(dialogue.shownChars));
}

/** True when the current line is fully revealed. */
export function isDialogueComplete(dialogue) {
  if (!dialogue.current) return true;
  return dialogue.shownChars >= dialogue.current.text.length;
}

/**
 * A click or Enter while dialogue shows: finish the line if it is still
 * typing, otherwise move to the next line. Returns true when it consumed it.
 */
export function pressDialogue(dialogue) {
  if (!dialogue.current) return false;
  if (!isDialogueComplete(dialogue)) {
    dialogue.shownChars = dialogue.current.text.length;
    return true;
  }
  advanceDialogue(dialogue);
  return true;
}
