/**
 * Curated emoji icon presets for categories/songs, grouped by theme.
 * Deliberately a small hand-picked set (not a full Unicode emoji picker) —
 * the icon value stored on a Category/Song is the raw emoji character itself,
 * so rendering never depends on this array's order or grouping staying stable.
 */
export interface EmojiGroup {
  key: string;
  label: string;
  emojis: string[];
}

export const EMOJI_GROUPS: EmojiGroup[] = [
  {
    key: "instruments",
    label: "악기",
    emojis: ["🎹", "🎸", "🎻", "🎺", "🎷", "🥁", "🪕", "🎼", "🎵", "🎶"],
  },
  {
    key: "genres",
    label: "장르/분위기",
    emojis: ["🎭", "🎬", "🎪", "🌙", "☀️", "🌊", "🔥", "❄️", "🌸", "🍂"],
  },
  {
    key: "mood",
    label: "감정",
    emojis: ["😊", "😢", "😤", "😌", "🥹", "😍", "🤯", "😴", "🎉", "💪"],
  },
  {
    key: "progress",
    label: "진행",
    emojis: ["⭐", "🏆", "✅", "🚧", "🌱", "📌", "🔥", "💯", "🎯", "⏳"],
  },
  {
    key: "symbols",
    label: "기호",
    emojis: ["📁", "📂", "❤️", "💛", "💚", "💙", "💜", "🔖", "📎", "✨"],
  },
];

export const ALL_PRESET_EMOJIS: string[] = EMOJI_GROUPS.flatMap(
  (g) => g.emojis,
);

/** Fallback icon used when a Category/Song has none set. */
export const DEFAULT_CATEGORY_ICON = "📁";
export const DEFAULT_SONG_ICON = "🎵";
