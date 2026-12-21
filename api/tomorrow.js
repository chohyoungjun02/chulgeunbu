// GET /api/tomorrow?id=<앱 코드>[&d=1][&format=json]   (서버에 저장된 일정 사용)
//  또는 /api/tomorrow?c=<base64url JSON>  (예전 방식: 주소 안에 일정 포함)
// 내일(한국시간) 출근 기상 알람 시각을 ISO 문자열(+09:00)로 돌려줍니다. 없으면 빈 응답(단축어에서 "값을 가지고 있지 않음"으로 처리).
// id 방식은 /api/sync 로 저장된 일정을, c 방식은 주소에 담긴 일정을 사용합니다.
const { cmd } = require('../lib/redis');

module.exports = async (req, res) => {
  const q = req.query || {};
  let cfg = { p: [], ov: [] };
  res.setHeader('Cache-Control', 'no-store');
  if (q.id !== undefined) {
    if (!/^[A-Za-z0-9_-]{16,64}$/.test(String(q.id))) return res.status(400).json({ error: 'bad_id' });
    try {
      const raw = await cmd(['GET', 'cfg:' + q.id]);
      if (raw) cfg = JSON.parse(raw);
    } catch (e) {
      return res.status(e.message === 'storage_not_configured' ? 503 : 502).json({ error: e.message });
    }
  } else {
    try { cfg = JSON.parse(Buffer.from(String(q.c || ''), 'base64url').toString('utf8')); } catch (e) {}
  }
  const KST = 9 * 3600 * 1000;
  const k = new Date(Date.now() + KST);
  const base = Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate());
  let off = q.d !== undefined ? parseInt(q.d, 10) : 1;
  if (isNaN(off)) off = 1;
  const day = new Date(base + off * 86400000);
  const p2 = n => String(n).padStart(2, '0');
  const ds = `${day.getUTCFullYear()}-${p2(day.getUTCMonth() + 1)}-${p2(day.getUTCDate())}`;
  const weekday = day.getUTCDay() + 1; // 1=일 ... 7=토

  const ov = (cfg.ov || []).filter(o => o[0] === ds);
  const list = ov.length
    ? ov.filter(o => o[1] >= 0).map(o => ({ s: o[1], l: o[2] || 0 }))
    : (cfg.p || []).filter(p => (p.w || []).includes(weekday)).map(p => ({ s: p.s, l: p.l || 0 }));

  let alarm = 'none';
  if (list.length) {
    // 하루에 근무가 여러 개면 가장 먼저 출근하는 근무 기준으로 알람 하나만 만듭니다.
    const first = list.reduce((a, b) => (b.s < a.s ? b : a));
    const fire = first.s - first.l;
    const t = new Date(day.getTime() + fire * 60000);
    alarm = t.toISOString().slice(0, 19) + '+09:00';
  }
  if (q.format === 'json') return res.status(200).json({ date: ds, alarm });
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.status(200).send(alarm === 'none' ? '' : alarm);
};
