import { createContext, useContext } from "react";

/** True while static posters should be in the DOM (poster mode only). */
export const PosterContext = createContext(true);

export function useShowPoster(): boolean {
  return useContext(PosterContext);
}
