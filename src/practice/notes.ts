import { swaras } from "../music/swaras";
export const notes = [0, 2, 4, 5, 6, 7, 9, 11].map((offset) => ({
  ...swaras[offset],
  offset,
}));
