# Defenders 4 — 등록 캐릭터 & 아트워크 전체 명세서

총 **3개 시대 · 51종 캐릭터**(아군 12종 + 일반 적 24종 + 보스 15종)의 등록 현황, 디자인 컨셉, 스프라이트 파일 경로 및 유지보수 기준을 정리한 문서입니다.

## 1. 아트워크 요약
- **총 스프라이트 수:** 51종 (`medieval` 17종 / `modern` 17종 / `space` 17종)
- **총 에셋 용량:** 약 3.83 MB (`medieval` 1,411.7 KB · `modern` 1,168.9 KB · `space` 1,345.3 KB)
- **파일 포맷:** 투명 알파 PNG (`256×256`, 주요 보스 `320×320`)
- **제작 구성:**
  - **AI 고해상도 일러스트 추출 (33종):** 순백 배경 시트 생성 → BFS 배경 투명화 + 2-Pass 디프린지(외곽 잔여광 제거) + 방향 정렬
  - **512px 슈퍼샘플링 SVG 베이킹 (18종):** 다층 그라데이션·메탈/회화 노이즈·스페큘러 하이라이트·전용 파츠 설계 후 512px→256/320px 다운샘플링
- **동적 렌더링 엔진:** 각 시대의 `art.js`가 스프라이트를 프리로드하여 호흡·보행·공격 반동/참격·총구 화염·추진기 플룸·진화 티어(Lv.50+/Lv.75+) 오라·커스텀 색상 틴트를 실시간 합성하며, 사용자가 도감에서 업로드한 커스텀 투명 PNG가 있으면 항상 최우선 적용됩니다.

---

## 2. 🏰 중세 : 왕국 수호전 (`medieval/` — 17종)
- **렌더링 엔진:** `medieval/art.js` → `medieval/game.js`
- **데이터 저장 키:** `defenders1_bookmarks_v1`, `defenders1_custom_enemies_v1`, `defenders1_custom_images_db`, `defenders1_muted`

| 분류 | ID | 캐릭터명 | 기본 방향 | 핵심 디자인 컨셉 | 제작 방식 | 스프라이트 경로 |
|---|---|---|---|---|---|---|
| 영웅 | `knight` | 기사 | 우측 (`+X`) | 풀플레이트 팔라딘 아머, 푸른 깃털 투구·망토, 롱소드, 황금 십자 카이트 실드 | AI 일러스트 | `medieval/sprites/knight.png` |
| 영웅 | `warrior` | 전사 | 우측 (`+X`) | 늑대 모피 숄더, 진홍 스카프·가죽 갑주, 룬 각인 양손 클레이모어 대검 | AI 일러스트 | `medieval/sprites/warrior.png` |
| 영웅 | `archer` | 궁수 | 우측 (`+X`) | 엘프 레인저, 금발·뾰족 귀, 에메랄드 후드 망토·화살통, 리커브 장궁 | AI 일러스트 | `medieval/sprites/archer.png` |
| 영웅 | `cleric` | 성직자 | 우측 (`+X`) | 순백·금자수 사제 로브, 사파이어 서클릿, 황금 헤일로, 천사익 태양 지팡이 | AI 일러스트 | `medieval/sprites/cleric.png` |
| 일반 적 | `goblin` | 고블린 척후병 | 좌측 (`-X`) | 구부정한 녹색 체형, 찢어진 긴 귀·귀걸이, 누더기 가죽 조끼, 톱날 단검·나무 버클러 | SVG 512px 베이킹 | `medieval/sprites/goblin.png` |
| 일반 적 | `orc` | 오크 전사 | 좌측 (`-X`) | 근육질 올리브 피부, 하악 어금니·상투, 스파이크 강철 견갑·해골 벨트, 전쟁 도끼 | SVG 512px 베이킹 | `medieval/sprites/orc.png` |
| 일반 적 | `skeleton` | 해골 저격수 | 좌측 (`-X`) | 해부학적 두개골·갈비뼈·뼈 관절, 남색 찢어진 후드 망토, 뼈 장궁·보라 저주 화살 | SVG 512px 베이킹 | `medieval/sprites/skeleton.png` |
| 일반 적 | `bat` | 그림자 박쥐 | 좌측 (`-X`) | 지골 뼈대가 드러난 대형 흡혈 박쥐 날개, 붉은 안광·송곳니·그림자 잔상 | SVG 512px 베이킹 | `medieval/sprites/bat.png` |
| 일반 적 | `golem` | 암흑 골렘 | 좌측 (`-X`) | 보라 마력 균열이 흐르는 흑요석 거석 인체, 부유 룬 석판 견갑, 흉부 마력 코어 | AI 일러스트 | `medieval/sprites/golem.png` |
| 일반 적 | `darkmage` | 암흑 마도사 | 좌측 (`-X`) | 챙 넓은 고딕 뾰족 모자, 자줏빛 룬 로브, 초승달 흑요석 지팡이·암흑 구슬 | AI 일러스트 | `medieval/sprites/darkmage.png` |
| 일반 적 | `berserker` | 혈투 광전사 | 좌측 (`-X`) | 붉은 문신 근육 거구, 거대 황소 뿔 투구, 쇠사슬 팔뚝, 양날 피빛 배틀액스 | AI 일러스트 | `medieval/sprites/berserker.png` |
| 일반 적 | `ironknight` | 흑철 중갑병 | 좌측 (`-X`) | 밀폐형 흑철 고딕 풀플레이트, 붉은 안광 슬릿 투구, 타워 실드·가시 철퇴 | AI 일러스트 | `medieval/sprites/ironknight.png` |
| 보스 | `boss_troll` | 트롤 군주 크로그 | 좌측 (`-X`) | 이끼·상처 덮인 거대 청녹 트롤, 해골 견갑·목걸이, 철띠·쇠못 거목 곤봉 | AI 일러스트 | `medieval/sprites/boss_troll.png` |
| 보스 | `boss_lich` | 사령왕 리치 로드 | 좌측 (`-X`) | 영혼 화염 위 공중 부유 언데드 왕, 흑금 왕관·뼈 옷깃, 사령 대지팡이·도깨비불 | AI 일러스트 | `medieval/sprites/boss_lich.png` |
| 보스 | `boss_ifrit` | 화염 거신 이프리트 | 좌측 (`-X`) | 현무암 균열 속 용암이 맥동하는 화염 정령 거신, 화염 뿔, 백열 용암 대검 | AI 일러스트 | `medieval/sprites/boss_ifrit.png` |
| 보스 | `boss_dragon` | 심연 고룡 드레드윙 | 좌측 (`-X`) | 4족/비룡형 청록 비늘 고대 드래곤, 거대 비막 날개, 가시 꼬리, 심연 냉기 브레스 | AI 일러스트 | `medieval/sprites/boss_dragon.png` |
| 보스 | `boss_balrog` | 심연의 마왕 발록 | 좌측 (`-X`) | 거대 흑요석 악마 뿔, 용암 맥관 마왕 날개, 해골 벨트, 지옥 화염 대검·화염 채찍 | AI 일러스트 | `medieval/sprites/boss_balrog.png` |

---

## 3. 🏙️ 현대 : 도시 수호전 (`modern/` — 17종)
- **렌더링 엔진:** `modern/js/art.js` → `modern/js/renderer.js` (좌·우 양면 도로에 따라 자동 좌우 반전)
- **데이터 저장 키:** `defenders3_bookmarks_v1`, `defenders3_custom_heroes_v1`, `defenders3_custom_enemies_v1`, `defenders3_custom_images_db`

| 분류 | ID | 캐릭터명 | 기본 방향 | 핵심 디자인 컨셉 | 제작 방식 | 스프라이트 경로 |
|---|---|---|---|---|---|---|
| 아군 병과 | `vanguard` | 기갑방패병 | 우측 (`+X`) | SWAT 중장갑 전술복, 시안 바이저 헬멧, 방탄 유리·스트로브 대형 방패, 산탄총 | AI 일러스트 | `modern/sprites/vanguard.png` |
| 아군 병과 | `antitank` | 대전차병 | 우측 (`+X`) | 올리브/차콜 전투복, 주황 HUD 고글, FGM-148 재블린 ATGM·CLU 조준기 | AI 일러스트 | `modern/sprites/antitank.png` |
| 아군 병과 | `sniper` | 특임저격수 | 우측 (`+X`) | 위장 길리슈트 후드·망토, 4안 야간투시경(GPNVG-18), 바렛 .50 대물 저격총 | AI 일러스트 | `modern/sprites/sniper.png` |
| 아군 병과 | `medic` | 의무드론병 | 우측 (`+X`) | 백색 적십자 의무 헬멧·패치, 전술 카빈, 상공 부유 4로터 의무 나노 쿼드콥터 | AI 일러스트 | `modern/sprites/medic.png` |
| 일반 적 | `militia` | 무장 돌격병 | 우측 (`+X`) | 올리브 위장 전투복, 적색 고글 헬멧, 탄창 조끼, AK 계열 돌격소총 | AI 일러스트 | `modern/sprites/militia.png` |
| 일반 적 | `humvee` | 경장갑 전술차 | 우측 (`+X`) | 사막 위장 HMMWV(험비), 경사 보닛·방탄창, 루프 .50 중기관총·방탄 방패 | AI 일러스트 | `modern/sprites/humvee.png` |
| 일반 적 | `rpg_trooper` | 적 저격·RPG 분대 | 우측 (`+X`) | 슬레이트 전술복, 방독면·황색 고글 헬멧, PG-7 원뿔 탄두 장착 RPG-7 로켓포 | AI 일러스트 | `modern/sprites/rpg_trooper.png` |
| 일반 적 | `drone` | 자폭 FPV 드론 | 우측 (`+X`) | 카본 X프레임 4로터 드론, 전면 광각 카메라·적색 무장 LED, 하부 부착 RPG 탄두 | AI 일러스트 | `modern/sprites/drone.png` |
| 일반 적 | `apc` | 장갑 보병수송차 (IFV) | 우측 (`+X`) | 8륜 스트라이커/브래들리형 도심 위장 장갑차, 30mm 원격 기관포탑·슬랫 아머 | AI 일러스트 | `modern/sprites/apc.png` |
| 일반 적 | `artillery` | 자주 다연장 로켓 (MLRS) | 우측 (`+X`) | 6×6 HIMARS형 장갑 트럭 섀시, 유압 승강 경사 다연장 로켓 발사 포드 | AI 일러스트 | `modern/sprites/artillery.png` |
| 일반 적 | `specops` | 특수 강습 기동대 | 우측 (`+X`) | 올블랙 나이트옵스 특수부대, 해골 마스크·적색 3안 야시경, 소음기 부착 SMG | AI 일러스트 | `modern/sprites/specops.png` |
| 일반 적 | `mbt` | 주력 중전차 (MBT) | 우측 (`+X`) | 에이브람스/흑표형 6보기륜 무한궤도, 각진 ERA 복합장갑 포탑, 120mm 활강포 | AI 일러스트 | `modern/sprites/mbt.png` |
| 보스 | `boss_juggernaut` | 중무장 기갑차 타이탄 | 우측 (`+X`) | 초대형 장갑 공성 요새 트럭, 전면 불도저 공성 램 범퍼, 상부 쌍열 중기관포 포탑 | AI 일러스트 | `modern/sprites/boss_juggernaut.png` |
| 보스 | `boss_carrier` | 무인 드론 모함 하이브 | 우측 (`+X`) | 이동식 궤도 드론 항모, 시안 유도등 사출 갑판·대기 드론 2기, 후방 레이더 돔 함교 | AI 일러스트 | `modern/sprites/boss_carrier.png` |
| 보스 | `boss_thermobaric` | 열압력 화염전차 인페르노 | 우측 (`+X`) | TOS-1A형 방열 궤도 화염전차, 전면 도저 블레이드, 벌집형 열압력 로켓 발사 포드 | AI 일러스트 | `modern/sprites/boss_thermobaric.png` |
| 보스 | `boss_gunship` | 스텔스 공격헬기 아파치-X | 우측 (`+X`) | 스텔스 각면 공격헬기, 계단식 탠덤 캐노피, 30mm 체인건·헬파이어·덕트 테일 로터 | AI 일러스트 | `modern/sprites/boss_gunship.png` |
| 보스 | `boss_railmech` | 전략 레일건 전차 오메가 | 우측 (`+X`) | 분리형 4중 무한궤도, 후방 VLS 미사일 베이, 핵융합 코어, 초장신 이중 전자기 레일건 | SVG 512px 베이킹 | `modern/sprites/boss_railmech.png` |

---

## 4. 🪐 우주 : 성간 행성 수호전 (`space/` — 17종)
- **렌더링 엔진:** `space/art.js` → `space/game.js` (90° 수직 탑다운, 선수 `+X` 기준 360° 회전)
- **데이터 저장 키:** `defenders2_bookmarks_v1`, `defenders2_custom_enemies_v1`, `defenders2_custom_images_db`, `defenders2_muted`

| 분류 | ID | 캐릭터명 | 기본 방향 | 핵심 디자인 컨셉 | 제작 방식 | 스프라이트 경로 |
|---|---|---|---|---|---|---|
| 아군 함선 | `aegis` | 이지스함 | 탑다운 `+X` | 티타늄 쌍동선 궤도 방벽 순양함, 중앙 블루 아크 코어, 4포탑, 전방 위상 방벽 | AI 일러스트 | `space/sprites/aegis.png` |
| 아군 함선 | `striker` | 강습함 | 탑다운 `+X` | 진홍·건메탈 전진익 스텔스 강습함, 3연장 노즐, 양익 고열 플라즈마 블레이드 | AI 일러스트 | `space/sprites/striker.png` |
| 아군 함선 | `railgun` | 레일건함 | 탑다운 `+X` | 에메랄드·스틸 구축함, 후방 방열핀, 초장신 쌍열 전자기 가속 코일 레일 포신 | AI 일러스트 | `space/sprites/railgun.png` |
| 아군 함선 | `repair` | 수리함 | 탑다운 `+X` | 백금·황금 팔각 나노 모선, 에메랄드 십자 코어, 회전 자이로 링·4개 수리 암 | AI 일러스트 | `space/sprites/repair.png` |
| 일반 해적 | `raider` | 스카웃 약탈정 | 탑다운 `+X` | 에메랄드 도장 단좌 고속 약탈정, 톱니 후퇴익, 전방 트윈 기관포 | SVG 512px 베이킹 | `space/sprites/raider.png` |
| 일반 해적 | `corsair` | 커세어 강습함 | 탑다운 `+X` | 주황·건메탈 쌍동선 집게형 선수 포드, 내측 레이저 포대·중앙 코어 | SVG 512px 베이킹 | `space/sprites/corsair.png` |
| 일반 해적 | `sniper_drone` | 스나이퍼 해적정 | 탑다운 `+X` | 상·하 대형 태양전지판 무인 저격 위성, 적색 광학 렌즈·초장거리 빔 포신 | SVG 512px 베이킹 | `space/sprites/sniper_drone.png` |
| 일반 해적 | `interceptor` | 팬텀 요격기 | 탑다운 `+X` | 흑청 다면체 스텔스 델타익 요격기, 시안 에너지 엣지·트윈 벡터 추진기 | SVG 512px 베이킹 | `space/sprites/interceptor.png` |
| 일반 해적 | `dread_hulk` | 중장갑 해적 순양함 | 탑다운 `+X` | 보라·강철 용접 중장갑 순양함, 4연장 현측 포탑·중앙 장갑 함교·3연장 추진기 | SVG 512px 베이킹 | `space/sprites/dread_hulk.png` |
| 일반 해적 | `jammer_ship` | 네뷸라 포격함 | 탑다운 `+X` | 전면 포물면 접시형(Dish) 플라즈마 포격 에미터·집속 에너지 구·축전기 포드 | SVG 512px 베이킹 | `space/sprites/jammer_ship.png` |
| 일반 해적 | `rammer` | 버서커 충각함 | 탑다운 `+X` | 전면 백열 톱니 스파이크 충각(Ram), 측면 스파이크 장갑, 4연장 화염 부스터 | SVG 512px 베이킹 | `space/sprites/rammer.png` |
| 일반 해적 | `iron_frigate` | 아이언클라드 전함 | 탑다운 `+X` | 리벳 박힌 2단 강철 판금 해적 중전함, 전·후 대형 쌍열 주포탑 2기 | SVG 512px 베이킹 | `space/sprites/iron_frigate.png` |
| 보스 기함 | `boss_krag` | 아이언 크러셔 (크라그 선장) | 탑다운 `+X` | 전방 거대 톱니 기계식 분쇄 집게 암, 에메랄드 리액터, 현측 주포·4연장 엔진 | SVG 512px 베이킹 | `space/sprites/boss_krag.png` |
| 보스 기함 | `boss_wraith` | 레이스 캐리어 (유령 제독) | 탑다운 `+X` | 쌍동선 유령 우주 항모, 시안 유도등 2중 비행갑판, 반투명 보라 망령 날개 | SVG 512px 베이킹 | `space/sprites/boss_wraith.png` |
| 보스 기함 | `boss_nova` | 솔라 노바 (초신성 전함) | 탑다운 `+X` | 중앙 인공 초신성 태양 코어, 4방향 황금-흑요석 열방출 꽃잎 장갑·코로나 링 | SVG 512px 베이킹 | `space/sprites/boss_nova.png` |
| 보스 기함 | `boss_leviathan` | 아비스 레비아탄 (심우주 거신함) | 탑다운 `+X` | 생체기계 갈비뼈 외골격 선체, 중력 빔 집속 턱(Mandibles), 3갈래 에너지 촉수 핀 | SVG 512px 베이킹 | `space/sprites/boss_leviathan.png` |
| 보스 기함 | `boss_emperor` | 블랙홀 디스트로이어 (해적 황제) | 탑다운 `+X` | 중앙 사건의 지평선(블랙홀+강착원반), 3첨 흑금 왕관 선수, 4대 궤도 포탑·5엔진 | SVG 512px 베이킹 | `space/sprites/boss_emperor.png` |

---

## 5. 스프라이트 개별 교체 및 검증 가이드
1. 개별 캐릭터 디자인을 교체할 때는 해당 시대의 `sprites/<id>.png` 파일을 투명 배경 정사각형 PNG(`256×256` 또는 `320×320`)로 덮어씁니다.
2. 방향 기준 준수:
   - **중세 영웅:** 우측(`+X`) / **중세 적·보스:** 좌측(`-X`)
   - **현대 전원:** 우측(`+X`)
   - **우주 전원:** 수직 90° 탑다운, 선수 우측(`+X`)
3. 교체 후 `sw.js`의 `CACHE_NAME` 버전을 올리고 아래 명령으로 무결성을 검증한 뒤 푸시합니다.
   ```bash
   npm run verify
   ```
