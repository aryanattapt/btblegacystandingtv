/// <reference types="react/experimental" />
import type { ExoticComponent, ViewTransitionProps } from "react";

declare module "react" {
  // @types/react 19.1 hanya mendeklarasikan unstable_ViewTransition. React 19.3 (runtime yang dipakai)
  // mengekspornya sebagai ViewTransition, sesuai dokumentasi Next.js 16.
  export const ViewTransition: ExoticComponent<ViewTransitionProps>;
}
