// wherenext.js: the where-next thought comes by itself after about 40 s on one screen, or 6 screens, without tale
// progress; never over a bubble, a staged moment, a menu or a screen change. The first time (per friend), a small
// held-button icon shows with it, so you learn you can ask for it yourself (hold Knack 1 s).

export function makeWhereNext({ seconds = 40, screens = 6 } = {}) {
  const st = { t: 0, n: 0, sig: null };
  return {
    state: st,
    // progress: any string that changes when the tale moves on (or a find is made)
    progress(sig) { if (sig !== st.sig) { st.sig = sig; st.t = 0; st.n = 0; } },
    screen() { st.n++; },
    asked() { st.t = 0; st.n = 0; },
    // call every frame in play; busy: a bubble, staged moment, menu or transition. Returns true when it's time.
    update(dt, busy) {
      if (busy) return false;
      st.t += dt;
      if (st.t >= seconds || st.n >= screens) { st.t = 0; st.n = 0; return true; }
      return false;
    },
  };
}
