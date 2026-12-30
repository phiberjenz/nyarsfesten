// Gästlistan i länken: #fest-raket-42~<namnen>. Delen efter # stannar i webbläsaren och skickas aldrig till servern.
const Namn = (() => {
  const packa = g => { const t = ['barn', 'vuxna'].map(l => (g?.[l] || []).map(n => (n || '').replace(/[,;]/g, ' ')).join(',')).join(';'); return t.replace(/[,;]/g, '') ? '~' + btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '') : ''; };
  const läs = s => { try { const t = new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))), [barn, vuxna] = t.split(';').map(d => d ? d.split(',').slice(0, 20).map(n => n.trim().slice(0, 24) || null) : []); return vuxna ? { barn, vuxna } : null; } catch { return null; } };
  const finns = g => !!(g?.barn?.some(Boolean) || g?.vuxna?.some(Boolean));
  // Läser länken till S. Med behåll byts aldrig en festkod som redan finns.
  const ta = (S, hash, behåll) => {
    const m = hash.match(/^#fest-([a-z]+-\d{2})(?:~([\w-]+))?$/); if (!m) return false;
    const ny = m[1] !== S.kod, g = m[2] && läs(m[2]);
    if (ny && !(behåll && S.kod)) { if (S.kod) { S.jag = {}; S.upp = {}; } S.kod = m[1]; }
    // En lista som någon har skrivit in här skrivs bara över när man byter fest
    if (g && (S.lanad || !finns(S.gaster) || (ny && !behåll))) { S.gaster = g; S.lanad = true; }
    return true;
  };
  return { packa, ta, finns };
})();
