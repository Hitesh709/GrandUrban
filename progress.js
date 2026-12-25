/* GrandUrban shared player progress API v1.0
 * Local-device profile and game score persistence; no account/backend required.
 * Each game iframe may use parent.GrandUrbanProgress when same-origin.
 */
(() => {
  const KEY = "gu:progress:v1";
  const blank = () => ({ profile: { name: "Player", xp: 0, level: 1 }, scores: {}, played: [], achievements: [] });
  const read = () => {
    try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; }
    catch { return blank(); }
  };
  const write = (data) => { try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; } };
  const levelFor = (xp) => Math.max(1, Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1);
  const api = {
    version: "1.0.0",
    getProfile() { const d = read(); return { ...d.profile }; },
    setName(name) {
      const d = read(); d.profile.name = String(name || "Player").trim().slice(0, 24) || "Player";
      write(d); return { ...d.profile };
    },
    getScore(gameId) { return Number(read().scores[String(gameId)] || 0); },
    submitScore(gameId, score) {
      const id = String(gameId || "").slice(0, 80), n = Math.max(0, Math.floor(Number(score) || 0));
      if (!id) return { accepted: false, reason: "gameId required" };
      const d = read(), previous = Number(d.scores[id] || 0), improved = n > previous;
      if (improved) d.scores[id] = n;
      d.played = [{ id, score: n, at: Date.now() }, ...d.played.filter(x => x.id !== id)].slice(0, 30);
      if (improved) {
        d.profile.xp += Math.max(0, n - previous);
        d.profile.level = levelFor(d.profile.xp);
      }
      write(d);
      return { accepted: true, score: n, best: Number(d.scores[id] || 0), improved, profile: { ...d.profile } };
    },
    getLeaderboard(limit = 10) {
      const d = read(); return Object.entries(d.scores).map(([id, score]) => ({ id, score }))
        .sort((a, b) => b.score - a.score).slice(0, Math.max(1, Math.min(50, Number(limit) || 10)));
    },
    unlock(achievementId) {
      const id = String(achievementId || "").slice(0, 80); if (!id) return false;
      const d = read(); if (d.achievements.includes(id)) return false;
      d.achievements.push(id); write(d); return true;
    },
    getAchievements() { return [...read().achievements]; },
    getPlayed() { return [...read().played]; },
    reset() { write(blank()); }
  };
  Object.defineProperty(window, "GrandUrbanProgress", { value: api, configurable: false, writable: false });
})();
