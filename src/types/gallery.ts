export type GalleryCategory = "all" | "3d" | "editorial" | "interactive";

export type GalleryStyleId =
  // Existing 7
  | "masonry"
  | "marquee"
  | "coverflow"
  | "scatter"
  | "accordion"
  | "orbit"
  | "cursor"
  // 7 New 3D
  | "helix"
  | "tunnel"
  | "cube"
  | "flipbook"
  | "wave"
  | "wheel"
  | "accordion3d"
  | "bubbles"
  | "rising-bubbles"
  // 3 New Editorial / Normal
  | "bento"
  | "spotlight"
  | "contact"
  // 3 New Mouse-Interactive
  | "magnetic"
  | "spotlight-cursor"
  | "fisheye"
  // 4 New Editorial
  | "index"
  | "frontpage"
  | "splitflap"
  | "zine"
  // 7 New 3D
  | "globe"
  | "stack"
  | "kinetic"
  | "domino"
  | "coaster"
  | "fan"
  | "diorama"
  // 3 New Mouse-Interactive
  | "ripple"
  | "loupe"
  | "constellation";

export interface GalleryImage {
  id: number;
  src: string;
  alt: string;
  filename: string;
  width: number;
  height: number;
  aspectRatio: number;
  orientation: "portrait" | "landscape" | "square";
  label: string;
}

export interface GalleryStyleOption {
  id: GalleryStyleId;
  name: string;
  shortName: string;
  category: Exclude<GalleryCategory, "all">;
  description: string;
}
