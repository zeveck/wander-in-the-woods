#!/bin/bash
# play-friend.sh <friend> [seed]: plays every tale for one friend from New Game in the browser session "tales"
# (the game served and open there), with tools/solve/solver.js following the where-next thought by real inputs.
# Screenshots each staged moment into design/screenshots/tales/, and writes the moves to tools/solve/<friend>.log.
set -e
F=$1; SEED=${2:-5}
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
PW="playwright-cli -s=tales --raw"
ev() { $PW eval "async () => { const g = window.__game; try { return JSON.stringify(await (async () => { $1 })()); } catch (e) { return 'ERR ' + e.stack; } }" 2>&1; }
$PW eval "() => { $(cat "$ROOT/tools/solve/solver.js")
 return 1; }" >/dev/null
ev "g.clearSave(); g.quiet(true); g.seed($SEED); await g.setFriend('$F'); return 1" >/dev/null
TALES=$(node -e "const T=require('$ROOT/game/data/tales.json');console.log(JSON.stringify(T.orders['$F'].filter(id=>T.tales[id]&&(T.tales[id].for==='all'||T.tales[id].for.includes('$F')))))")
n=0; : > "$ROOT/tools/solve/$F.log"
for i in $(seq 1 120); do
  r=$(ev "const r = await __solve.run({ tales: $TALES, max: 400, pause: 1.1 }); return r")
  st=$(echo "$r" | python3 -c "import sys,json; d=json.loads(json.loads(sys.stdin.read())); print('done' if d.get('done') else ('paused:'+d['paused']) if d.get('paused') else 'stuck'); print(d.get('shortcuts'), file=sys.stderr)" 2>/tmp/claude-1000/s/722402566698/scratchpad/sc.txt)
  if [[ $st == paused:* ]]; then
    n=$((n+1)); name=${st#paused:}
    $PW eval "() => { window.__game.quiet(false); window.__game.step(0, true); window.__game.quiet(true); return 1 }" >/dev/null
    playwright-cli -s=tales screenshot --filename="$ROOT/design/screenshots/tales/$F-$(printf %02d $n)-$name.png" >/dev/null
    echo "stage $name" >> "$ROOT/tools/solve/$F.log"
    continue
  fi
  ev "return __solve.log" | python3 -c "import sys,json; print('\n'.join(json.loads(json.loads(sys.stdin.read()))))" >> "$ROOT/tools/solve/$F.log"
  echo "$F: $st after $i runs, $n stages, shortcuts $(cat /tmp/claude-1000/s/722402566698/scratchpad/sc.txt)"
  ev "const s = g.state(); return Object.fromEntries(Object.entries(s.tales).map(([k, v]) => [k, v.state + ':' + v.step]))"
  break
done
