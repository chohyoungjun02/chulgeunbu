// Upstash Redis REST 호출 (Vercel Storage에서 Upstash Redis를 연결하면 환경변수가 자동으로 들어옵니다)
const URL_ = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function cmd(args) {
  if (!URL_() || !TOKEN()) throw new Error('storage_not_configured');
  const r = await fetch(URL_(), {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  if (!r.ok) throw new Error('redis_' + r.status);
  return (await r.json()).result;
}
module.exports = { cmd };
