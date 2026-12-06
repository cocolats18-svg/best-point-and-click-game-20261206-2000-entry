// The inventory strip: what Nell carries, which item is selected, and how
// an item is used on a hotspot. Items are plain objects with an id, a label
// and a short description; drawing lives in render.js.
export const ITEM_INFO = {
  oil: { label: 'Oil can', blurb: 'Lamp oil, thick and dark. The mechanism drinks it.' },
  cracker: { label: 'Cracker', blurb: 'A dry sea biscuit. Captain Beak would trade the world for one.' },
  key: { label: 'Brass key', blurb: 'Heavy brass, warm from the drawer. It fits the lamp room door.' },
  matches: { label: 'Matches', blurb: 'A box of matches, dry as bone. One spark is all the lamp needs.' },
  crank: { label: 'Winding crank', blurb: 'The crank Captain Beak stole. It winds the lamp mechanism.' },
};

export function createInventory() {
  return { items: [], selected: null };
}

/** True when the item is in the strip. */
export function hasItem(inventory, id) {
  return inventory.items.includes(id);
}

/** Add an item once; returns true when it was new. */
export function addItem(inventory, id) {
  if (hasItem(inventory, id)) return false;
  inventory.items.push(id);
  return true;
}

/** Remove an item; returns true when it was there. */
export function removeItem(inventory, id) {
  const index = inventory.items.indexOf(id);
  if (index === -1) return false;
  inventory.items.splice(index, 1);
  if (inventory.selected === id) inventory.selected = null;
  return true;
}

/** Select an item (or null to put it away). Clicking the selected item again deselects it. */
export function selectItem(inventory, id) {
  inventory.selected = inventory.selected === id ? null : id;
  return inventory.selected;
}

/** Select by number key, 1..9, left to right. */
export function selectItemByIndex(inventory, index) {
  if (index < 0 || index >= inventory.items.length) return null;
  inventory.selected = inventory.items[index];
  return inventory.selected;
}

/** The label of an item, for tooltips and the strip. */
export function itemLabel(id) {
  return ITEM_INFO[id] ? ITEM_INFO[id].label : id;
}
