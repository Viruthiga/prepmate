// Reads filters from the page address and drops anything the page does not know.

/** Keeps search[key] only when it is the id of one of `items`. */
export function pickKnown(search, key, items) {
  const value = search[key];
  return items.some((item) => item.id === value) ? { [key]: value } : {};
}

export function pickText(search, key) {
  const value = search[key];
  if (typeof value === "number") return { [key]: String(value) };
  return typeof value === "string" && value !== "" ? { [key]: value.slice(0, 100) } : {};
}
