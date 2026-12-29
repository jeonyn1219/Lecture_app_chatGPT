## v0.2.5
강의실에서 수업 변경 시 학교와 학기를 유지하고 과목 선택으로 이동합니다.

# 나의 강의실 v0.1.0
첫 공개용 패키지. 아래 파일이 모두 새로 추가되었습니다.

| 파일 | 내용 |
|---|---|
| index.html | 첫 화면, 공유 정보, 교수자 확인값 자리 |
| setup.html, js/key.js | 로컬 비밀번호 설정 및 PBKDF2-SHA256 확인 |
| js/config.js | 학교, 학기, 수업, 분반, 메뉴, 색, 보상 설정 |
| js/avatar.js | 학교별 과잠과 레벨 소품 SVG |
| js/app.js | 학생과 교수자 화면, 로컬 저장, XP, 뱃지 12개 |
| style.css, Jua.ttf, OFL.txt | 화면 스타일, 주아체 및 이용 조건 |
| img/G.webp, img/K.webp, img/N.webp, img/H.webp | 제공받은 대학 로고 |
| img/class.png, img/og.png | 교실 그림과 1200×630 공유 카드 |
| img/192.png, img/512.png, img/mask.png, img/apple.png | 기기별 설치 아이콘 |
| manifest.webmanifest, sw.js | 설치 설정 및 네트워크 우선 저장 버전 0.1.0 |
| QR.png, README.md, CHANGELOG.md | 학생용 QR, 배포 안내, 변경 이력 |

수업 도구는 메뉴 배치까지만 구현했습니다. 기록과 계산 기능을 추가할 때 실제 XP 지급과 연결합니다.
## v0.2.4 식약처 음식 19,669건 추가, g/mL별 계산 및 검색 더 보기 지원 (js/db.js, js/health.js, sw.js)
