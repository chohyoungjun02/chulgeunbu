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
