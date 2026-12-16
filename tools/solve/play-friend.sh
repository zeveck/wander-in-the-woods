#!/bin/bash
# play-friend.sh <friend> [seed]: plays every tale for one friend from New Game in the browser session $SESSION
# (default "tales"; the game served and open there), with tools/solve/solver.js following the where-next thought by
# real inputs. Screenshots each staged moment (JPEG) into $SHOTS (default design/screenshots/tales/), and writes the
# moves to tools/solve/<friend>.log. $PAUSE: seconds into each staged moment for its screenshot (or 0.6 of it, if shorter).
set -e
F=$1; SEED=${2:-5}
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
SESSION=${SESSION:-tales}; SHOTS=${SHOTS:-$ROOT/design/screenshots/tales}; PAUSE=${PAUSE:-2.5}
mkdir -p "$SHOTS"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
PW="playwright-cli -s=$SESSION --raw"
ev() { $PW eval "async () => { const g = window.__game; try { return JSON.stringify(await (async () => { $1 })()); } catch (e) { return 'ERR ' + e.stack; } }" 2>&1; }
$PW eval "() => { $(cat "$ROOT/tools/solve/solver.js")
 return 1; }" >/dev/null
ev "g.clearSave(); g.three().G.offscreen = []; g.quiet(true); g.seed($SEED); await g.setFriend('$F'); return 1" >/dev/null
TALES=$(node --input-type=module -e "import { resolvedOrder } from '$ROOT/game/src/tales.js'; import fs from 'fs'; const T=JSON.parse(fs.readFileSync('$ROOT/game/data/tales.json','utf8')); console.log(JSON.stringify(resolvedOrder(T,'$F',null).filter(id=>T.tales[id]&&(T.tales[id].for==='all'||T.tales[id].for.includes('$F')))))")
NEEDS=$(node -e "const T=JSON.parse(require('fs').readFileSync('$ROOT/game/data/tales.json','utf8')); console.log(JSON.stringify(Object.fromEntries(Object.entries(T.tales).filter(([,t])=>t.needsDone).map(([k,t])=>[k,t.needsDone]))))")
n=0; : > "$ROOT/tools/solve/$F.log"
for i in $(seq 1 120); do
  r=$(ev "const r = await __solve.run({ tales: $TALES, needs: $NEEDS, max: 400, pause: $PAUSE }); return r")
  st=$(echo "$r" | python3 -c "import sys,json; d=json.loads(json.loads(sys.stdin.read())); print('done' if d.get('done') else ('paused:'+d['paused']) if d.get('paused') else ('FAILED: '+d['error']) if d.get('error') else 'stuck'); print(d.get('shortcuts'), file=sys.stderr)" 2>"$TMP/sc.txt")
  # a detour (a tale opened out of order) fails the run at once
  if [[ $st == FAILED* ]]; then ev "return __solve.log" | python3 -c "import sys,json; print('\n'.join(json.loads(json.loads(sys.stdin.read()))))" >> "$ROOT/tools/solve/$F.log"; echo "$F: $st after $i runs"; exit 1; fi
  if [[ $st == paused:* ]]; then
    retry=0
    n=$((n+1)); name=${st#paused:}
    $PW eval "() => { window.__game.quiet(false); window.__game.step(0, true); window.__game.quiet(true); return 1 }" >/dev/null
    playwright-cli -s=$SESSION screenshot --filename="$TMP/shot.png" >/dev/null
    python3 -c "from PIL import Image; Image.open('$TMP/shot.png').convert('RGB').save('$SHOTS/$F-$(printf %02d $n)-$name.jpg', quality=80)"
    echo "stage $name" >> "$ROOT/tools/solve/$F.log"
    continue
  fi
  # (a run that stops without finishing, right after a morning whose snowy models were still loading, gets two
  # more goes before it counts as stuck)
  if [[ $st == stuck && ${retry:-0} -lt 2 ]]; then retry=$((${retry:-0}+1)); sleep 2; continue; fi
  ev "return __solve.log" | python3 -c "import sys,json; print('\n'.join(json.loads(json.loads(sys.stdin.read()))))" >> "$ROOT/tools/solve/$F.log"
  echo "$F: $st after $i runs, $n stages, shortcuts $(cat "$TMP/sc.txt")"
  ev "const s = g.state(); return Object.fromEntries(Object.entries(s.tales).map(([k, v]) => [k, v.state + ':' + v.step]))"
  # lines spoken by somebody not on the screen (the game's own log): there should be none
  off=$(ev "return g.offscreen()")
  echo "offscreen $off" >> "$ROOT/tools/solve/$F.log"
  echo "$F: offscreen lines $off"
  break
done
