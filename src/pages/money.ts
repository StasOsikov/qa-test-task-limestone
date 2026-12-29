/** "$29.99" / "Item total: $39.98" -> 3998. Integer cents keep the maths free of float noise. */
export function toCents(text: string): number {
  const match = text.match(/\$(\d+)\.(\d{2})/);
  if (!match) throw new Error(`No price found in "${text}"`);
  return Number(match[1]) * 100 + Number(match[2]);
}
