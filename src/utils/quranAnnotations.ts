import { HighlightModel } from '../types/models';

export interface AyahAnnotationState {
  hasNote: boolean;
  hasColorHighlight: boolean;
  isNoteOnly: boolean;
  highlightColor: number;
  noteText: string;
  primary?: HighlightModel;
}

/**
 * Classifies all saved annotation records for an ayah so the Mushaf renderer
 * and saved-items UI can cleanly distinguish:
 * - Plain color highlight (color > 0, no note)
 * - Note-only annotation (color === 0, non-empty note)
 * - Highlight + note (color > 0, non-empty note)
 */
export function classifyAyahAnnotations(items: HighlightModel[]): AyahAnnotationState {
  if (!items || items.length === 0) {
    return {
      hasNote: false,
      hasColorHighlight: false,
      isNoteOnly: false,
      highlightColor: 0,
      noteText: '',
    };
  }

  const noteItem = items.find((h) => h.note && h.note.trim().length > 0);
  const colorItem = items.find((h) => h.color > 0);
  const primary = colorItem ?? noteItem ?? items[0];

  const hasNote = Boolean(noteItem);
  const hasColorHighlight = Boolean(colorItem);

  return {
    hasNote,
    hasColorHighlight,
    isNoteOnly: hasNote && !hasColorHighlight,
    highlightColor: colorItem?.color ?? 0,
    noteText: noteItem?.note.trim() ?? '',
    primary,
  };
}

/**
 * Computes the clamped scrollTop needed to vertically center an active element
 * inside its scrollable container (used by Quick Jump drawer tabs).
 */
export function computeCenteredScrollTop(
  containerHeight: number,
  itemOffsetTop: number,
  itemHeight: number,
  scrollHeight: number
): number {
  const maxScroll = Math.max(0, scrollHeight - containerHeight);
  const ideal = itemOffsetTop - containerHeight / 2 + itemHeight / 2;
  return Math.max(0, Math.min(maxScroll, Math.round(ideal)));
}
