# Defenders 4 : 시공 수호전 (통합 에디션)

중세 · 현대 · 우주 3개 시대의 디펜스 게임을 하나의 웹앱(PWA)으로 통합한 컬렉션입니다.
메인 화면에서 플레이할 시대를 선택한 뒤 각 게임의 모든 기능을 그대로 플레이할 수 있으며, 게임 내 상단 **[🏠 메인]** 버튼으로 언제든 다른 시대로 전환할 수 있습니다.

## 바로 플레이하기 (GitHub Pages)
- **웹앱 실행 주소**: https://kiuza1004.github.io/defenders4/
- **GitHub 저장소**: https://github.com/kiuza1004/defenders4

## 통합 구성 (3대 시대 · 총 51종 캐릭터)
1. **🏰 중세 : 왕국 수호전** (`medieval/` — Defenders 1)
   - 5레인 성문 라인 디펜스 RPG, 영웅 4종(기사·전사·궁수·성직자) Lv.100 진화, 일반 적 8종 + 보스 5종, 10장 100웨이브, 연금술 물약 상점(`Q~Y`), 책갈피, 커스텀 도감
2. **🏙️ 현대 : 도시 수호전** (`modern/` — Defenders 3)
   - 좌·우 양면 고속도로 도시 방어전, 현대 병과 4종(기갑방패·대전차·특임저격·의무드론) Lv.100 진화, 적군 병기 8종 + 보스 5종, 10장 100웨이브, 전술 보급 상점(`Q~Y`), 책갈피, 아군/적군 커스텀 도감
3. **🪐 우주 : 성간 행성 수호전** (`space/` — Defenders 2)
   - 360° 행성 궤도 디펜스, 방어 함대 4종(이지스·강습·레일건·수리함) Lv.100 진화, 해적선 8종 + 보스 기함 5종, 10섹터 100웨이브, 궤도 보급 상점(`Q~Y`), 성간 책갈피, 커스텀 도감

## 고해상도 캐릭터 아트워크 & 명세
- 전체 51종 캐릭터 모두 이름과 디자인이 1:1로 일치하는 전용 투명 PNG 스프라이트(`medieval/sprites/`, `modern/sprites/`, `space/sprites/`) 및 동적 전투 이펙트 엔진(`art.js`)이 적용되어 있습니다.
- 상세 51종 캐릭터 목록·디자인 컨셉·제작 방식·교체 가이드는 [CHARACTERS.md](./CHARACTERS.md)를 참고하세요.

## 프로젝트 구조
```text
defenders4/
├── index.html          # 통합 메인 시대 선택 허브 (단축키 1/2/3)
├── style.css / hub.js  # 허브 UI, 책갈피 현황 미리보기, PWA 등록
├── era-bridge.js       # 하위 시대 ↔ 메인 허브 이동 브릿지
├── manifest.json       # 통합 PWA 매니페스트
├── sw.js               # 단일 통합 Service Worker (Network-First)
├── CHARACTERS.md       # 51종 캐릭터 아트워크 전체 명세서
├── medieval/           # 중세 모듈 (art.js + sprites/ 17종 + game.js)
├── modern/             # 현대 모듈 (js/art.js + sprites/ 17종 + js/*.js)
├── space/              # 우주 모듈 (art.js + sprites/ 17종 + game.js)
└── scripts/            # serve.js (로컬 서버), verify.js (통합 검증), gen-icons.js
```

## 로컬 실행 및 검증
```bash
npm run verify   # 통합 허브 + 51종 스프라이트 + 중세/현대/우주 3개 게임 무결성 검증
npm start        # http://localhost:8080 로컬 서버 실행
```
