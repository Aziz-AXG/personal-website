/**
 * Contract colours, in start order. Shared by the career track and the
 * contract cards so each contract keeps one colour across the section.
 */
export const TRACK_TONES = ["cyan", "yellow", "salmon", "violet"] as const;

export type TrackTone = (typeof TRACK_TONES)[number];

export function toneFor(index: number): TrackTone {
  return TRACK_TONES[index % TRACK_TONES.length];
}
