export type Track = {
  title: string;
  artist: string;
  youtubeId: string | null;
  note: string;
  pending?: boolean;
};
export type RevealItem = { label: string; symbol: string; text: string };
export type NhoaExperience =
  | { kind: "music"; label: string; tracks: Track[] }
  | { kind: "files"; label: string; items: RevealItem[]; verdict?: string }
  | {
      kind: "certificate";
      label: string;
      heading: string;
      lines: string[];
      footer: string;
    }
  | {
      kind: "quiz";
      questions: { text: string; answers: string[] }[];
      results: { title: string; text: string }[];
      retryLabel?: string;
    }
  | { kind: "generator"; label: string; button: string; entries: string[] }
  | { kind: "memory"; symbols: string[] }
  | {
      kind: "adventure";
      label?: string;
      nodes: { text: string; choices: { label: string; next: number }[] }[];
    }
  | {
      kind: "receipt";
      label: string;
      rows: { label: string; value: string }[];
      total: string;
      footer: string;
    }
  | { kind: "translator"; entries: { input: string; output: string }[] }
  | { kind: "bingo"; squares: string[] }
  | {
      kind: "puzzle";
      letters: string;
      clue: string;
      answer: string;
      reveal: string;
    }
  | { kind: "book"; chapters: { title: string; text: string }[] }
  | { kind: "stars"; messages: string[]; final: string }
  | {
      kind: "ticket";
      heading: string;
      rows: { label: string; value: string }[];
      footer: string;
      admission?: string;
    }
  | {
      kind: "letter";
      label: string;
      paragraphs: string[];
      closing: string;
      finale?: {
        tracks: Track[];
        collection: { day: number; track: Track }[];
        spotifyUrl: string | null;
      };
    };

export type NhoaDay = {
  day: number;
  title: string;
  message: string;
  accent: string;
  mediaType: "none" | "youtube";
  mediaUrl: string;
  linkUrl: string;
  category?: string;
  experience?: NhoaExperience;
};
