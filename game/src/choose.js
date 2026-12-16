// choose.js: Choose a friend. The seven stand in the clearing at Pooh's door (the title diorama); along the bottom,
// a paper strip with each one's clay sprite. Moving along them, the chosen one steps forward and waves, with their
// pip; under them, their home, knack and journal. One press (or a second tap) on a friend starts their wander:
// from home in the morning, or "Carry on from ..." when they stopped somewhere else.

const STEP = 0.14;   // how far the chosen one steps forward (m)

export function makeChoose({ W, G, UI, audio, start, shot = () => {} }) {
  const FR = W.friends;
  const root = document.getElementById('choose');
  const box = root.querySelector('.friends'), detail = root.querySelector('.detail'), starts = root.querySelector('.starts');
  let anim = 0, touchPrev = undefined;

  function open() {
    box.innerHTML = W.data.friends.playable.map((id) => `<button data-act="pick:${id}" data-id="${id}" aria-label="${FR[id].fullName || FR[id].name}"><img src="assets/img/friends/${id}.webp" alt=""><span>${FR[id].name}</span></button>`).join('');
    for (const b of box.querySelectorAll('button')) {
      b.addEventListener('menufocus', () => pick(b.dataset.id, true));
      // a tap on a friend chooses them; a second tap on the chosen one starts
      b.addEventListener('pointerdown', (e) => { touchPrev = e.pointerType === 'mouse' ? undefined : G.chosen; });
    }
    UI.openScreen('choose');
    shot(true);
    const last = W.data.friends.playable.indexOf(G.save.last);
    UI.setFocus(Math.max(0, last));
    if (!anim) anim = requestAnimationFrame(tick);
  }

  // preview: focus moved onto the friend. Otherwise the friend was pressed: start (a first tap only chooses).
  function pick(id, preview = false) {
    const was = G.chosen;
    G.chosen = id;
    const fr = FR[id], f = G.save.friends[id];
    const found = f?.finds.length || 0, tl = f ? Object.values(f.tales).filter((t) => t.state === 'done').length : 0;
    const both = / and /.test(fr.fullName || '');
    // the shared school-bag, once anything of his is found (the same line under every friend)
    const sb = G.save.schoolbag, nf = Object.keys(sb?.found || {}).length, ng = sb?.given?.length || 0;
    const sbLine = nf ? `<small class="sbline">Christopher Robin's school-bag: ${ng} in the bag${nf > ng ? ` (${nf - ng} in pockets)` : ''}${sb.fullSeen ? ', and a gold star' : ''}</small>` : '';
    detail.innerHTML = `<b>${fr.fullName || fr.name}</b> <span>${both ? 'live' : 'lives'} at ${W.place[fr.home].name}. Knack: ${fr.knack.label}. ${found} of 12 ${fr.collects.name} · ${tl} ${tl === 1 ? 'tale' : 'tales'}</span>${sbLine}`;
    const carry = f?.started && f.stopped?.place && f.stopped.place !== fr.home ? `<button data-act="carry">Carry on from ${W.place[f.stopped.place].name.replace(/^The /, 'the ')}</button>` : '';
    const html = `${carry}<button data-act="start">${f?.started ? 'Start at home in the morning' : 'Step out of the front door'}</button>`;
    if (starts.dataset.key !== id + html) { starts.innerHTML = html; starts.dataset.key = id + html; }
    for (const b of box.querySelectorAll('button')) b.classList.toggle('chosen', b.dataset.id === id);
    if (was !== id) { audio.pip(fr.pip || 'music-box'); wave(id); }
    if (preview) return;
    const tapped = touchPrev; touchPrev = undefined;
    if (tapped !== undefined && tapped !== id) return;   // a first tap: chosen, not started
    start(carry ? 'carry' : 'start');
  }

  // the chosen one steps forward and waves; the others step back into line
  function wave(id) {
    for (const p of G.title?.cast || []) {
      p.base ||= [p.holder.position.x, p.holder.position.z];
      if (p.id === id) { p.play(p.has('wave') ? 'wave' : p.has('cheer') ? 'cheer' : 'idle', { restart: true }); p.waveT = 1.6; }
      // the one who was waving stops, and steps back into line
      else if (p.waveT > 0) { p.waveT = 0; p.play('idle'); }
    }
  }
  function tick() {
    anim = 0;
    if (UI.topScreen() !== 'choose' || !G.title) {
      for (const p of G.title?.cast || []) if (p.base) { p.holder.position.x = p.base[0]; p.holder.position.z = p.base[1]; p.facing = p.restFacing ?? p.facing; }
      shot(false);
      return;
    }
    for (const p of G.title.cast) {
      p.base ||= [p.holder.position.x, p.holder.position.z];
      p.restFacing ??= p.facing;
      const chosen = p.id === G.chosen;
      const z = p.base[1] + (chosen ? STEP : 0);
      p.holder.position.z += (z - p.holder.position.z) * 0.12;
      p.holder.position.x = p.base[0];
      const f = chosen ? 0 : p.restFacing; p.facing += (f - p.facing) * 0.15;
      if (p.waveT > 0) { p.waveT -= 1 / 60; if (p.waveT <= 0) p.play('idle'); }
    }
    anim = requestAnimationFrame(tick);
  }
  return { open, pick };
}
