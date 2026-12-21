// POST /api/sync  { id, cfg }  → 일정(알람 설정)을 서버에 저장합니다.
// id 는 앱이 처음 실행할 때 만든 추측 불가능한 임의 코드이며, 비밀번호처럼 다뤄 주세요.
const { cmd } = require('../lib/redis');

const ID_RE = /^[A-Za-z0-9_-]{16,64}$/;
const num = v => typeof v === 'number' && isFinite(v);

function clean(cfg) {
  const p = (Array.isArray(cfg && cfg.p) ? cfg.p : []).slice(0, 30)
    .filter(x => x && Array.isArray(x.w) && num(x.s) && num(x.l))
    .map(x => ({ w: x.w.filter(d => Number.isInteger(d) && d >= 1 && d <= 7), s: x.s, l: x.l }));
  const ov = (Array.isArray(cfg && cfg.ov) ? cfg.ov : []).slice(0, 2000)
    .filter(o => Array.isArray(o) && /^\d{4}-\d{2}-\d{2}$/.test(o[0]) && num(o[1]) && num(o[2]))
    .map(o => [o[0], o[1], o[2]]);
  return { p, ov };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  const id = body && body.id;
  if (typeof id !== 'string' || !ID_RE.test(id)) return res.status(400).json({ error: 'bad_id' });
  const cfg = clean(body.cfg);
  try {
    await cmd(['SET', 'cfg:' + id, JSON.stringify(cfg)]);
    res.status(200).json({ ok: true, days: cfg.ov.length, patterns: cfg.p.length });
  } catch (e) {
    const code = e.message === 'storage_not_configured' ? 503 : 502;
    res.status(code).json({ error: e.message });
  }
};
