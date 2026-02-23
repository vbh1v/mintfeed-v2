import { Dimensions } from "react-native";

export const PAGE_SIZE = 10;

const { height: WINDOW_HEIGHT } = Dimensions.get("window");

/** Snap interval for full-screen card paging (matches viewport height). */
export const CARD_SNAP_INTERVAL = WINDOW_HEIGHT;

/** Category tabs displayed in the feed. */
export const TAB_CATEGORIES = [
  { label: "Crypto", value: "crypto" },
  { label: "AI", value: "ai" },
] as const;
