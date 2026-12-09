export const CAMERA_FOV = 35;
/** Radius of the sphere that must stay fully visible (cube corners, outlines, arrows, bounce). */
export const FIT_RADIUS = 3.1;
/** Friendly 3/4 view: azimuth measured from +z toward +x, polar from +y. */
export const HOME_AZIMUTH = 0.62;
export const HOME_POLAR = 1.1;
export const AZIMUTH_RANGE = 0.95;
export const MIN_POLAR = 0.7;
export const MAX_POLAR = 1.6;

/** Camera distance that fits a sphere of `radius` in both the vertical and horizontal field of view. */
export function fitDistance(aspect: number, fovDeg = CAMERA_FOV, radius = FIT_RADIUS): number {
  const halfV = (fovDeg * Math.PI) / 360;
  const halfH = Math.atan(Math.tan(halfV) * Math.max(aspect, 0.05));
  return radius / Math.sin(Math.min(halfV, halfH));
}

/** Camera position on the home direction at `distance`, as a tuple. */
export function homePosition(distance: number): [number, number, number] {
  return [
    distance * Math.sin(HOME_POLAR) * Math.sin(HOME_AZIMUTH),
    distance * Math.cos(HOME_POLAR),
    distance * Math.sin(HOME_POLAR) * Math.cos(HOME_AZIMUTH),
  ];
}
