# 출근부 웹앱 (Vercel 배포용)

## 배포 (Mac 불필요)
1. GitHub에서 새 저장소를 만들고 이 폴더의 파일을 모두 업로드 (Add file → Upload files)
2. vercel.com → Add New → Project → 그 저장소 Import → Deploy (설정 변경 없이)
3. 나온 주소를 아이폰 Safari로 열고 공유 버튼 → "홈 화면에 추가"

## 알람 자동화
앱의 "알람" 탭 → "매일 밤 자동 알람" 안내대로 단축어 자동화를 1회 만들면 됩니다.
`/api/tomorrow` 가 내일 기상 시각(예: 2026-12-21T08:00:00+09:00, 없으면 none)을 돌려주고,
단축어가 매일 21:00에 그 값으로 시계 앱 알람을 만듭니다.

구조: index.html(앱 전체, 데이터는 기기 localStorage) / api/tomorrow.js(서버리스 함수, 데이터 저장 안 함) / sw.js, manifest(PWA)

## 완전 자동 모드 (서버 저장소)
1. Vercel 프로젝트 → Storage → Create Database → **Upstash Redis(KV)** → 프로젝트에 Connect (환경변수 `KV_REST_API_URL`, `KV_REST_API_TOKEN` 자동 추가)
2. Deployments → 최신 배포 ⋯ → **Redeploy** (환경변수는 새 배포부터 적용)
3. 출근부 앱 → 알람 탭에서 "✅ 서버에 일정 저장됨" 확인 → **주소 복사**(`/api/tomorrow?id=…`)를 단축어 URL 칸에 한 번만 붙여 넣기

`api/sync.js` 가 일정(알람 계산용 설정)을 저장하고, `api/tomorrow.js` 가 저장된 일정으로 내일 알람 시각을 돌려줍니다.
