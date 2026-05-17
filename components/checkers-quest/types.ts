export type Screen =
  | "onboarding"
  | "home"
  | "heroes"
  | "game"
  | "profile"
  | "shop";

export type HeroId =
  | "knight"
  | "wizard"
  | "warrior"
  | "dragon-master"
  | "shadow-ninja";

export type AccountKind = "guest" | "account";

export interface HeroDefinition {
  id: HeroId;
  name: string;
  emoji: string;
  tagline: string;
  /** @deprecated use proOnly — kept for list blur on shop cards */
  locked: boolean;
  proOnly: boolean;
  price: number;
  accent: string;
  pieceGradient: string;
  glowColor: string;
  captureParticle: string;
}
