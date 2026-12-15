// jsonfmt.mjs: writes JSON the way the game's data files are laid out (2 spaces, short arrays and objects on one line).
export function fmt(v, ind = '', width = 110) {
  const one = JSON.stringify(v);
  if (one === undefined) return 'null';
  if (typeof v !== 'object' || v === null) return one;
  const pretty = one.replace(/,"/g, ', "').replace(/":/g, '": ').replace(/,(?=[\[{\d-])/g, ', ');
  if (ind.length + pretty.length < width && !(Array.isArray(v) && v.some((x) => x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).length > 3))) return pretty;
  const ni = ind + '  ';
  if (Array.isArray(v)) return '[\n' + v.map((x) => ni + fmt(x, ni, width)).join(',\n') + '\n' + ind + ']';
  return '{\n' + Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => ni + JSON.stringify(k) + ': ' + fmt(x, ni, width)).join(',\n') + '\n' + ind + '}';
}
export const fmtFile = (v) => fmt(v) + '\n';
