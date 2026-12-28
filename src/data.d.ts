import type { Group } from "./directory.js";
import type { Index } from "./search.js";

export const index: Index;
export const groups: (() => Promise<{ default: Group }>)[];
