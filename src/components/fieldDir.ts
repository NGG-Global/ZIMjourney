/**
 * Text direction for a user-written field. `dir="auto"` picks the direction from
 * the first strong character, so English input flips to LTR. An empty field has
 * no such character and browsers then fall back to LTR, which misplaces the
 * punctuation of the Hebrew placeholder; so an empty field inherits RTL instead.
 */
export const fieldDir = (value: string): 'auto' | undefined => (value.trim() ? 'auto' : undefined)
