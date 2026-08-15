/**
 * 2D coordinate point representing positions in container or canvas space.
 */
export type Point = {
  x: number
  y: number
}

/**
 * 2D dimensions for image elements, pages, or the container viewport.
 */
export type Size = {
  width: number
  height: number
}

/**
 * Discrete 90-degree step rotations supported by the document viewer.
 */
export type Rotation = 0 | 90 | 180 | 270

/**
 * Active transform state for the viewport.
 */
export type Viewport = {
  zoom: number
  pan: Point
  rotation: Rotation
}

/**
 * Async function signature for loading an individual document page blob by source string.
 */
export type PageLoader = (
  src: string,
  signal?: AbortSignal
) => Promise<Blob>

/**
 * Fitting modes supported by the viewport calculations and toolbar controls.
 */
export type FitMode = "contain" | "cover" | "width" | "height" | "actual" | "fit"

/**
 * State of an individual page inside use-document-pages.
 */
export type PageState =
  | { status: "loading" }
  | { status: "ready"; url: string }
  | { status: "error"; error: Error }