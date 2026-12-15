// camera-math.js: the play camera as plain numbers (the same as the kit's frame()), so data-check can project
// points under node exactly as three.js will in the game. Pure.

const rad = (d) => (d * Math.PI) / 180;

// Where the camera sits for a target, a pitch (degrees down) and a width x height window to fit.
export function cameraPose({ aspect, fov = 30, pitch = 28, target = [0, 0, 0.25], width = 3.4, height = 1.5 }) {
  const v = Math.tan(rad(fov) / 2);
  const dist = Math.max(height / 2 / v, width / 2 / (v * aspect));
  const dir = [0, Math.sin(rad(pitch)), Math.cos(rad(pitch))];
  const pos = [target[0] + dir[0] * dist, target[1] + dir[1] * dist, target[2] + dir[2] * dist];
  return { pos, dir, dist, v, aspect, target };
}

// A world point to normalised screen coordinates (-1..1, y up).
export function project(pose, p) {
  const d = [p[0] - pose.pos[0], p[1] - pose.pos[1], p[2] - pose.pos[2]];
  const r = [1, 0, 0], u = [0, pose.dir[2], -pose.dir[1]];
  const xc = d[0] * r[0] + d[1] * r[1] + d[2] * r[2];
  const yc = d[0] * u[0] + d[1] * u[1] + d[2] * u[2];
  const zc = d[0] * pose.dir[0] + d[1] * pose.dir[1] + d[2] * pose.dir[2];
  return [xc / -zc / (pose.v * pose.aspect), yc / -zc / pose.v];
}

// The follow offset: the camera moves at most `follow` metres with the friend, in proportion to where they stand.
export function followOffset(x, z, follow = 0.1) {
  const c = (v) => Math.max(-1, Math.min(1, v));
  return [c(x / 1.5) * follow, c(z / 1.0) * follow];
}
