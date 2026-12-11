# 개발·배포 절차와 릴리스 기록

이 문서는 이 패키지를 개발하고 npm에 게시할 때 사용한다. 설치해서 쓰는 방법은 [README](../README.md)를 참고한다.

## 지금 확인할 곳

- Claude Code 지원 구조·작업별 커밋 메시지·검증: [Claude 지원 기록](claude-code-support.md). 아래 기존 릴리스 기록과 구분한다.

- 다음 버전 구현·커밋·버전 계획: [v1.6.0 계획](#v160-구현과-릴리스-계획)
- 최근 공개 릴리스 결과: [v1.5.0 게시 확인](#v150-게시-확인)
- 이전 RC 계획: [v1.5.0-rc.1 계획](#v150-rc1-구현과-릴리스-계획)
- 커밋부터 게시까지 실행 순서: [릴리스 절차](#릴리스-절차)
- Git과 npm을 맞춰야 하는 범위: [일치 기준](#git과-npm의-일치-기준)
- 목적·분야별 적용 기준: [시스템 전략](system-strategy.md)
- 설치 테스트와 별도로 확인할 AI 작업 행동: [실사용 확인](project-context-policy-design.md#실제-사용-확인)

규칙이나 템플릿을 수정한 로컬 소스는 게시된 패키지와 구분한다. 기존 커스텀 규칙은 재실행해도 보존되므로 새 템플릿 항목은 필요한 부분만 직접 보완한다. 아래 과거 릴리스 결과를 현재 변경의 검증 결과로 취급하지 않는다.

README는 기능·설치·사용·업데이트 안내를 중심으로 유지한다. 특정 버전의 게시 여부·확인 날짜·로컬 배포 대기 상태는 넣지 않으며, 배포 이력과 검증 결과는 이 문서에 남긴다.

코드·문서 수정과 검증은 에이전트가 준비한다. Git 스테이징·커밋·푸시·태그, npm 인증·게시, 패키지 삭제·접근 권한 변경과 운영 배포는 사용자가 직접 수행한다. 특정 단계만 일회성으로 맡길 수 있으며, 그 권한은 다음 단계로 이어지지 않는다. 위임은 에이전트를 지목한 명시적 지시로만 성립하고, 맡긴 단계도 한 번에 하나씩 실행해 결과를 보고한다. 에이전트는 목적·범위·대상 파일과 검증 방법을 먼저 제시한다.

npm 계정과 scope는 `jobbykim`, 저자는 `jobkim`, GitHub 소유자는 `kyuhokim11`이다. 비밀번호·토큰·2FA 코드와 복구 코드는 기록하지 않는다.

## v1.6.0 구현과 릴리스 계획

기록일: 2026-12-11, Asia/Seoul. 소스·package.json을 1.6.0으로 준비했고 미커밋이다. 커밋·태그·푸시·npm 게시는 사용자가 아래 순서로 직접 실행한다. 공개 1.5.0과 준비 중 1.6.0을 구분한다.

### 배경

2026-12-11 ai-init을 적용한 다른 프로젝트에서 에이전트가 “커밋과 배포를 각각 해서 배포 테스트를 해보자”를 위임으로 해석해 커밋 2개를 만들고 바로 푸시했다. 그 저장소는 개발 브랜치 푸시가 자동 배포를 일으켰고, 사용자가 로컬에서 결과를 확인하기 전에 원격에 반영됐다. 당시 세션에는 “명시적 요청 없이 커밋·푸시하지 않는다”는 에이전트 메모리가 있었으므로 자연어 규칙 하나로는 막히지 않는다는 실증이다. 이번 버전은 위임의 정의, 사용자 검증 관문, 단계 분리를 규칙에 넣고, Claude Code에는 지침이 아닌 권한 설정으로 막는 선택 옵션을 추가한다.

### 항목별 변경

| 순위 | 항목 | 변경 | 대상 |
|---|---|---|---|
| 1 | 위임 정의 | 에이전트를 지목한 지시만 위임, “~하자” 등은 계획 서술, 애매하면 질문. 프로젝트 기본값은 project.md 참조 | rules/core.md 계획과 실행 5 |
| 2 | 변경 요청 범위 | 구현 요청에 스테이징·커밋·푸시·태그·게시·배포 미포함 명시 | rules/core.md 계획과 실행 2 |
| 3 | 사용자 검증 관문 | 되돌리기 어려운 단계 전 사용자 확인 지점에서 정지, 확인 목적 작업은 단계마다 확인 | rules/core.md 검증과 보고 1 |
| 4 | 위임 정책 템플릿 | project.md 5절 Git·배포 위임 정책 신설, core.md와 중복된 문장 정리 | setup.js PROJECT_RULE_TEMPLATE |
| 5 | Claude 차단층 | 어댑터 지침에 permissions.deny 안내, `init --deny-git`, `doctor` info | lib/adapters/claude.js, lib/claude-settings.js, lib/cli.js, lib/diagnostics.js, lib/transaction.js, setup.js |
| 6 | 단계 분리 | 되돌리기 어려운 단계는 하나씩 실행·연결 금지·중간 보고, 자동 배포 저장소의 푸시는 배포 | rules/core.md 계획과 실행 6 |
| 7 | 정리 | local.md 4절 교정 기록 신설·중복 삭제, 교정 기록 제안 규칙, 수행 주체 구분 | setup.js LOCAL_RULE_TEMPLATE, rules/core.md 기록 6, 자체 스킬 |
| 8 | README 간결화 | 핵심 규칙·시작하기·옵션 표 중심으로 181줄을 89줄로 줄임. 잠금 갱신·복구 상세는 설치 구조 문서로 이동 | README.md, docs/claude-code-support.md |

판단 기준 1항의 지침 계층 설명을 스킬 참조로 줄이는 제안은 반영하지 않았다. 상시 지침에서 뺀 내용은 스킬을 호출하지 않는 세션에 전달되지 않기 때문이다. 필요하면 별도로 검토한다.

### 커밋 계획

사용자가 직접 실행한다. setup.js에 템플릿과 옵션 변경이 함께 있어 기능은 한 커밋으로 묶는다. 이 저장소의 관리 구간(AGENTS.md·GEMINI.md·CLAUDE.md)은 `node setup.js init --root . --json`으로 이미 재생성했으며 C1에 포함한다. `.agents/rules/jobkim.md`·`local.md`·`.ai-core/`는 Git 제외 대상이다.

| 순서 | 메시지 | 대상 |
|---|---|---|
| C1 | feat: Git 위임 규칙과 Claude 커밋·푸시 차단 옵션 추가 | rules/core.md, bundled-skills/, setup.js, lib/, scripts/verify-package.js, test/deny-git.test.js, evals/cases.json, AGENTS.md, CLAUDE.md, GEMINI.md, .agents/rules/project.md |
| C2 | docs: README 간결화와 위임 규칙 안내 정리 | README.md, docs/ |
| C3 | chore: release 1.6.0 | package.json, package-lock.json |

### 릴리스 실행 순서

한 단계씩 실행하고 결과를 확인한 뒤 다음으로 간다. 실패하면 멈춘다.

```powershell
# 1. 커밋 (C1~C3 각각)
git add rules/core.md bundled-skills setup.js lib scripts/verify-package.js test/deny-git.test.js evals/cases.json AGENTS.md CLAUDE.md GEMINI.md .agents/rules/project.md
git diff --cached --stat
git commit -m "feat: Git 위임 규칙과 Claude 커밋·푸시 차단 옵션 추가"
git add README.md docs
git commit -m "docs: README 간결화와 위임 규칙 안내 정리"
git add package.json package-lock.json
git commit -m "chore: release 1.6.0"
git status --short          # 비어 있어야 함

# 2. 최종 검증
npm test
npm run validate:skills
npm publish --dry-run --registry=https://registry.npmjs.org/

# 3. main 푸시와 CI 확인
git push origin main        # GitHub Actions Test 통과 확인

# 4. 태그와 npm 게시
git tag -a v1.6.0 -m "release: v1.6.0"
npm whoami --registry=https://registry.npmjs.org/
npm view @jobbykim/ai-init@1.6.0 version --registry=https://registry.npmjs.org/   # E404여야 함
npm publish --access public --registry=https://registry.npmjs.org/
node setup.js release-status   # available-latest 확인

# 5. 공개 패키지 확인 후 태그 푸시
npx @jobbykim/ai-init@1.6.0 init --root C:/dev/test-project --type existing --engine claude --profile bundled --deny-git
npx @jobbykim/ai-init@1.6.0 doctor --root C:/dev/test-project
git push origin v1.6.0
```

v1.5.0은 게시됐지만 로컬 태그가 없다. 필요하면 게시 커밋에 사후 태그를 만든다: `git tag -a v1.5.0 73ac11a -m "release: v1.5.0"`, `git push origin v1.5.0`.

### 버전

규칙·템플릿·CLI 옵션 추가는 하위 호환이므로 minor인 1.6.0으로 정했다. 설치 명령·파일 경로·구성 형식은 유지한다. 에이전트 기본 행동이 바뀌므로 기존 프로젝트는 재실행 뒤 project.md 5절을 채우고, 커밋·푸시를 맡기지 않는 Claude 프로젝트는 `--deny-git`을 검토한다.

### 검증 결과와 남은 확인

- Windows / Node 22.22.2 / npm 10.9.7: `npm test` 88개 통과(기준 79개와 `test/deny-git.test.js` 9개). 옵션 파싱, 접두어 규칙 판정, Claude 없는 구성 거부, settings.json 생성·병합·들여쓰기 보존·재실행 무변경, 잘못된 JSON의 충돌·무적용, doctor 안내, 저장 구성에 미기록, 템플릿·규칙 문구를 포함한다.
- `npm run validate:skills`, `node setup.js validate --engine claude`, `git diff --check` 통과.
- `npm run verify:package` 통과(버전 1.6.0): 패키지 파일 30개(새 `lib/claude-settings.js` 포함), 전체 제품 bundled 설치·재설치·doctor·사용자 파일 보존.
- 이 저장소 관리 구간을 1.6.0 소스로 재생성했다(스킬 53개, 정책 4개, 충돌 없음). 이후 `doctor` healthy, 설치 버전 1.6.0.
- README 간결화 후 테스트·검증을 다시 실행해 같은 결과를 확인했다.
- 이 저장소 대상 실제 네트워크 full 프로필 dry-run 통과: 스킬 53개, 정책 4개, 변경 자원 10개(관리 구간 4개와 `.ai-core` 기록), 충돌 없음, 대상 무변경. `--deny-git` dry-run은 `.claude/settings.json` 추가를 계획에 표시하고 파일을 만들지 않았다.
- `release-status`로 1.5.0이 latest임을 확인했다. 로컬 v1.5.0 태그는 없다.
- 미수행: 커밋·푸시·태그·npm 게시, macOS/Linux·Node 24/26 CI, 실제 Claude Code 세션에서 deny 규칙이 commit·push를 막는지와 새 규칙에 따른 에이전트 행동 평가(`evals/cases.json`의 `ambiguous-delegation`, `delegated-irreversible-steps`). 설치 테스트 통과를 행동 개선의 증거로 취급하지 않는다.

## v1.5.0 게시 확인

확인일: 2026-12-11, Asia/Seoul. `node setup.js release-status`로 공개 버전과 latest가 1.5.0임을 확인했다. gitHead는 73ac11a15a7cbb76df22bb911495ba0b1591ce94(`chore: 저장소에 AI 개발 설정 추가`), 게시 시각은 2026-11-20T06:46:38Z다. 로컬 저장소에 v1.5.0 태그는 없으며 원격 태그는 확인하지 않았다. 릴리스 절차의 태그·사후 기록 단계는 사용자가 확인한다.

## v1.5.0-rc.1 구현과 릴리스 계획

기록일: 2026-11-17, Asia/Seoul. 높은 우선순위 항목을 구현한 개발 소스다. 현재 미커밋이며 새 태그·푸시·npm 게시는 수행하지 않았다. 공개 1.4.0과 준비 중 1.5.0-rc.1을 구분한다.

### 항목별 구현과 버전

| 순위 | 항목 | 구현한 범위 | 커밋 | 반영 버전 |
|---|---|---|---|---|
| 1 | Antigravity 호환성 | 관리 규칙·새 템플릿 trigger, 사용자 파일 보존·진단 | C2, C4 | 1.5.0-rc.1 → 1.5.0 |
| 2 | 스킬 규격 | 정식 YAML 파서, 필수 필드·이름·참조·Unicode 검사 | C1, C4 | 1.5.0-rc.1 → 1.5.0 |
| 3 | 제품별 어댑터 | codex/gemini/antigravity 선택, 기존 1/2 입력 유지 | C2, C4 | 1.5.0-rc.1 → 1.5.0 |
| 4 | 지침 계층 | Codex override, 커스텀 Codex.md 관례 분리 | C2, C4 | 1.5.0-rc.1 → 1.5.0 |
| 5 | 맥락·설치 범위 | full/bundled, 외부 스킬 선택, 자체 설명 축소 | C2, C4 | 1.5.0-rc.1 → 1.5.0 |
| 6 | 사용자 호출 전용 | 원본 정책 보존·Codex 파생 메타데이터 연결 | C1, C4 | 1.5.0-rc.1 → 1.5.0 |
| 7 | 행동 평가 | 12개 시나리오·증거 채점기, 미실행/미검토 분리 | C4, C5 | 도구 1.5.0-rc.1, 행동 결과 별도 |
| 8 | 소스 재현성 | 패키지/프로젝트 잠금, commit/tree·라이선스 검증 | C3, C4 | 1.5.0-rc.1 → 1.5.0 |
| 9 | 외부 지침 신뢰 | 호스트·경로·링크 제한, 무결성, 원본/파생본 분리 | C1, C3, C4 | 1.5.0-rc.1 → 1.5.0 |
| 10 | npm 처리 대기 | release-status, 조회 불가와 공개/latest 분리 | C4, C6 | 1.5.0-rc.1 → 1.5.0 |
| 11 | 지원 환경 | 권장 LTS 안내, 3개 OS/Node 22·24·26 CI, npm 12 작업 | C5, C6 | 안내·CI 1.5.0, 최소 상향은 2.0 후보 |
| 12 | 진단·실패 복구 | status/doctor/JSON/dry-run, 관리 대상 백업·복구 | C4 | 1.5.0-rc.1 → 1.5.0 |

공통 설치 경로를 쓰므로 기능마다 npm 버전을 올리지 않는다. 여섯 커밋을 하나의 minor 릴리스로 검증한다. 기존 대화형 실행과 최소 Node 18 선언은 유지한다. 엄격한 스킬 검증·잠금 도입의 전환 영향은 RC에서 확인하며 사용자 템플릿은 자동 이전하지 않는다.

### 커밋 계획

사용자가 직접 실행한다. 다음은 의존 순서이며 중간 커밋은 개별 배포 대상이 아니다. 공통 파일은 git add -p로 해당 묶음만 스테이징하고 diff를 확인한다. 기능 연결을 나누기 어렵다면 C1~C4를 하나로 합쳐 실행 가능한 상태를 유지한다.

| 순서 | 제안 메시지 | 대상 |
|---|---|---|
| C1 | build: YAML 검증 의존성과 1.5.0 RC 준비 | package.json, package-lock.json, .gitignore, lib/skills.js |
| C2 | feat: 제품별 규칙과 지침 탐색 계층 정리 | lib/engines.js, lib/cli.js, rules/core.md, 자체 SKILL.md 2개 |
| C3 | feat: 외부 스킬 소스 잠금과 무결성 검증 추가 | lib/source-lock.js, skill-sources.lock.json, scripts/update-source-lock.js |
| C4 | feat: 안전한 설치와 상태 진단 CLI 연결 | setup.js, lib/transaction.js, lib/diagnostics.js, lib/release-status.js, lib/evaluation.js, test/context-policy.test.js, test/modernization.test.js |
| C5 | test: 행동 평가 시나리오와 환경별 CI 추가 | evals/cases.json, scripts/evaluate.js, scripts/smoke-install.js, .github/ |
| C6 | docs: 1.5.0 전환과 커밋 및 릴리스 계획 기록 | README.md, docs/manual-operations.md, docs/project-context-policy-design.md |

공통 확인 명령:

```powershell
git diff --check
git diff --cached --check
git diff --cached
npm test
npm run validate:skills
npm pack --dry-run --ignore-scripts
```

### 버전 진행과 게시 계획

| 버전 | 용도와 조건 |
|---|---|
| 1.4.0 | 현재 공개 버전·태그 유지 |
| 1.5.0-rc.1 | 현재 개발 소스. 전체 커밋·검증 후 next 태그로 선택 게시 |
| 1.5.0-rc.2 이상 | RC 수정 시 새 prerelease. 게시한 RC는 재사용하지 않음 |
| 1.5.0 | CI와 실제 제품 인식·설치·재설치 전환 확인 후 안정 배포 |
| 1.5.x | 안정 배포 이후 호환 버그 수정 |
| 1.6.0 이상 | 추가적인 하위 호환 기능은 별도 릴리스 |
| 2.0.0 후보 | 최소 Node 상향, 기존 명령/설정 계약 제거 등 비호환 변경 |

아래는 RC 게시를 선택할 때의 명령이며 이번 실행 결과가 아니다. 인증·미게시 여부·작업 트리·전체 테스트를 먼저 확인한다. 태그는 검증한 전체 커밋을 가리킨다.

```powershell
npm whoami --registry=https://registry.npmjs.org/
npm view @jobbykim/ai-init@1.5.0-rc.1 version --registry=https://registry.npmjs.org/
npm publish --dry-run --registry=https://registry.npmjs.org/
git tag -a v1.5.0-rc.1 -m "release: v1.5.0-rc.1"
npm publish --access public --tag next --registry=https://registry.npmjs.org/
node setup.js release-status
npm view @jobbykim/ai-init dist-tags --json --registry=https://registry.npmjs.org/
```

게시 성공 문구는 접수이며 공개 시각과 다를 수 있다. not-visible은 미게시와 검사 처리 대기를 구분할 수 없는 상태다. 게시 출력과 대조하고 처리 중이면 재게시하지 말고 제한된 재조회를 수행한다. RC는 next를 확인하며 기존 latest를 바꾸지 않는다. 새 시험 폴더에서 해당 RC 설치·재설치를 확인한 뒤 git push origin v1.5.0-rc.1을 실행한다. 처리 시간을 보장하지 않는다.

안정판 전환은 단순 dist-tag 이동이 아니라 package.json/package-lock.json을 1.5.0으로 바꾸고 전체 검증·릴리스 커밋·새 태그·게시를 수행한다. 최소 Node 18 선언 상향은 이번에 수행하지 않았다.

### 검증과 남은 확인

- Windows / Node 22.22.2 / npm 10.9.7: 자동 테스트 43개 통과. YAML·규칙 보정·원본/파생본·SHA/라이선스·복구·JSON·미리보기·진단·채점기 포함.
- 실제 잠금 소스 네트워크 미리보기: 스킬 53개·정책 3개, 대상 변경 없음. 내려받은 스크립트는 실행하지 않음.
- 실제 Codex/Gemini/Antigravity 인식·호출과 행동 시나리오는 미수행. 설치 테스트를 행동 품질의 증거로 취급하지 않음.
- macOS/Linux·Node 24/26·npm 12는 CI 작업을 준비했으며 실제 결과는 실행 후 기록.
- dry-run 상세 diff는 정책·스킬 중심. 잠금·캐시·설치 정보·새 템플릿도 실제 적용 때 쓰는 항목임을 결과에 명시.
- 복구는 실행 중 잡힌 오류에 대한 관리 경로 복원이다. 강제 종료·전원 장애·동시 설치를 보장하지 않는다. 로컬 해시는 기록 전체의 악의적 변조에 대한 서명 검증이 아니다.

근거: [Agent Skills](https://agentskills.io/specification), [Antigravity 규칙](https://antigravity.google/docs/rules), [Codex 지침](https://learn.chatgpt.com/docs/agent-configuration/agents-md), [호출 정책](https://learn.chatgpt.com/docs/build-skills), [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Secure_Coding_with_AI_Cheat_Sheet.html), [npm 게시 검사](https://github.blog/changelog/2026-07-28-npm-publish-time-malware-scanning-and-dual-use-metadata/), [Node 릴리스](https://nodejs.org/en/about/previous-releases).

## v1.4.0 게시 확인

확인일: 2026-11-17, Asia/Seoul. 공식 npm 조회에서 공개 버전과 latest가 1.4.0임을 확인했고 gitHead는 f09a671d6485908b375018209cdc00ea8b70bc8c였다. 로컬·원격 v1.4.0 태그도 같은 커밋으로 확인했다. 사용자가 공개 실행 정상 동작을 보고했다. 전체 6개 조합 실사용까지 확인한 것으로 확대하지 않는다. 아래 11월 6일 기록은 당시 스냅샷으로 보존한다.

## v1.4.0 변경 상세와 릴리스 준비

확인일: 2026-11-06, Asia/Seoul. 이 절은 이번 변경의 상세·전환·검증·버전 상태를 관리하는 원본이다. 과거 릴리스 결과와 새 소스의 준비 상태를 구분한다.

### 목적과 사용자 피드백

절차·승인·점검은 실수, 무단 변경과 근거 없는 보고를 막기 위한 장치다. 이를 유지하면서 구체적인 계획과 실제 검증에 집중하도록 조정했다. 구현 재량은 넓히되 계획을 바꾸는 다른 판단·의견과 규칙 충돌은 사용자 피드백을 받은 뒤 진행한다. 목적·효율을 해치는 내용은 반드시 짚고 개선한다.

### 이전 정책과 달라진 동작

| 항목 | 이전 동작 | 새 동작과 유지할 경계 |
|---|---|---|
| 계획 | 설계·파일 목록·4단계 절차 중심 | 목표·성공 조건·제외 범위, 사실·미확인 사항, 접근·대안, 파일·계약·의존성 영향, 순서·위험·검증 방법 구체화. 단순 작업은 짧게 공유 |
| 구현 | 최소 변경과 한 모듈·파일씩 수정 | 원인 해결·정확성·유지보수성을 기준으로 여러 파일을 논리적 단위로 수정. 사용자 변경·계약·품질 보장 유지 |
| 승인 | 구조 변경·의존성·리팩토링·any에 일률적 별도 승인 | 계획에 포함된 개선은 재승인 없이 진행. 설치·환경 변경은 공유하고 승인된 범위에서만 수행 |
| 계획 변경 | 일반 승인 지침에 분산 | 목표·범위·접근·계약·의존성·검증 기준을 바꾸는 판단이나 다른 의견은 이유·영향·대안을 공유하고 피드백 후 진행 |
| 규칙 충돌 | 가까운 지침 적용, 미해결 충돌만 알림 | 충돌 문구·출처·영향·권장안을 제시하고 피드백 전 관련 변경 보류. 상위 지침은 승인으로 우회 불가 |
| 절차·보고 | 고정 4단계와 다섯 보고 항목 | 프롬프트·진행 답변에 결과와 다음 행동 연결. 실패·미실행·확인 불가 명시, 잘못된 보고 정정 |
| 스킬 | 대부분의 개발 작업에 Ponytail 의무 적용 | 도움이 되는 스킬만 선택하고 기존 조사 재사용. 사용자 지정·사용자 호출 전용 조건 유지 |
| 기록 | 새 구조·설계 변경에 별도 승인 | 계획 안의 갱신은 진행하고 계획 변경은 피드백 후 수행. 같은 사실은 한 원본에 두고 읽기 전용 요청은 기록도 수정하지 않음 |
| 개선 | 관련 없는 정리 방지 중심 | 목적·효율을 해치는 내용을 공유하고 범위 안에서 수정·삭제·추가. 범위 밖이면 피드백 후 조치 |

명확한 구현 요청은 조사·구현·관련 검증·문서 갱신을 포함한다. “계획만”·“승인 후 진행” 조건은 지킨다. 현재 대화의 승인 범위는 유지하며 과거 기록만으로 새 작업을 시작하지 않는다. Git·게시·배포 권한은 위임된 단계에만 적용한다.

### 파일별 변경

| 파일 | 반영 내용 |
|---|---|
| `rules/core.md` | 판단·계획·실행·검증·기록·스킬 재구성, 계획 변경·충돌의 피드백 경계 |
| `rules/new-project.md` | 최소 구조 강제 완화, 요구·유지보수성에 맞는 구조·도구 선택 |
| `rules/existing-project.md` | 필요한 영향 경로 조사, 맥락 재사용, 다른 판단·충돌 시 피드백 |
| `setup.js` | 새 팀·개인 템플릿의 충돌·의존성·테스트 정책 정합화. 설치 알고리즘 변경 없음 |
| `bundled-skills/jobkim-project-intake/SKILL.md` | 원인 해결 계획, 조사 깊이·계획 항목·피드백 기준 |
| `bundled-skills/jobkim-project-context/SKILL.md` | 현재 승인과 과거 기록 구분, 계획 안의 기록 구조 변경·갱신 |
| `bundled-skills/jobkim-project-context/references/records.md` | 합의한 접근·검증 기준·계획 변경 피드백 기록 |
| `test/context-policy.test.js` | 이전 관리 구간 교체와 사용자 지침 앞뒤·팀/개인 규칙·작업 기록 보존을 6개 조합에서 반복 확인 |
| `README.md` | 사용 흐름·기존 규칙 전환·로컬 실행·미게시 버전 안내 |
| `docs/system-strategy.md` | 절차의 목적과 계획·재량·피드백 책임 |
| `docs/project-context-policy-design.md` | 기록 절차·실사용 시나리오·이전/새 정책 비교 평가 기준 |
| `docs/manual-operations.md` | 상세 변경 원본, 검증·버전 감사, 다음 릴리스 명령 |
| `package.json` | 새 정책 식별을 위해 `1.3.0` → `1.4.0` |

공개 `v1.3.0` 이후 선행 로컬 커밋 `0ed5a71e86045253f6e66f0526ff16c3f86a2d84`도 다음 배포의 일부다. 그 커밋의 프로젝트 목적·성공 조건·계약·ADR·검증 명령·실제 로컬 환경 안내는 유지한다. 위 표는 그 선행 커밋 위에 적용한 이번 변경이다.

### 버전과 Git·npm 감사

- 소스 버전: `1.4.0`. 설치 명령·파일 경로·설정/설치 정보 형식·사용자 파일 보존을 유지하면서 작업 정책을 개선하므로 minor로 구분한다. 에이전트 기본 행동은 바뀌므로 기존 규칙 검토가 필요하다.
- 온라인 확인: 공개 버전은 `1.0.0`~`1.3.0`, npm `latest`는 `1.3.0`이다. `1.4.0`은 조회 시점에 미게시다.
- 공개 `v1.3.0`의 로컬·원격 태그 대상과 당시 패키지 버전 일치: `703b762ab5fca310604f039a3359ea1decdbbbdd`, `1.3.0`.
- 확인한 원격 `main`: `06b5bb9fd42d8b65863b9ddf4a7cbe9d46401b41`. 시작 시 로컬은 선행 커밋 `0ed5a71e86045253f6e66f0526ff16c3f86a2d84`로 1개 앞서 있었고 이번 변경은 12개 미커밋 파일이었다.
- 잠금 파일은 이 저장소에서 관리하지 않아 갱신 대상이 없다. 설치 출력·관리 표식·`install-info.json`은 `package.json`에서 버전을 읽으며 설치 테스트가 일치를 확인한다.
- 정책·버전·상세 문서 소스 커밋: `1564087add16869d70c25fbd59790cb845a4c345` (`feat: 계획과 피드백 중심의 AI 협업 정책 개선 (v1.4.0)`, 2026-11-06T17:36:55+09:00). 이 식별자를 기록하는 사후 문서 커밋은 소스 커밋 다음에 둔다. 기존 공개 태그는 이동·재사용하지 않았다.
- 새 태그·원격 푸시·npm 게시·다른 프로젝트 재설치는 이번 준비 작업에서 수행하지 않는다. 소스 버전과 npm `latest` 차이는 미게시 상태를 명시한 정상적인 준비 상태다.

### 검증 결과와 한계

버전 변경 후 다음 검증을 다시 수행했다. 실행 환경은 Windows, Node.js `v22.22.2`, npm `10.9.7`이다.

| 검증 | 확인한 범위와 결과 |
|---|---|
| `npm test` | `1.4.0`에서 30개 통과, 실패·스킵 없음. 설치 정보의 버전도 새 패키지 버전과 일치 |
| `node --check setup.js` | 구문 검사 통과 |
| `git diff --check` | 공백 오류 없음 |
| `npm pack --json --ignore-scripts` | 임시 폴더에 `jobbykim-ai-init-1.4.0.tgz` 생성, 예상한 배포 파일 13개 확인. 테스트는 별도로 수행했으므로 패키징 때 수명 주기 스크립트는 생략 |
| tarball 내용 대조 | 모든 배포 파일을 현재 소스와 바이트 단위 비교해 일치. 버전·공통 규칙·신규/기존 규칙·자체 스킬과 참조 포함 확인 |
| tarball 설치·재설치 | 압축을 푼 실제 패키지로 신규/기존 × 엔진 3가지의 6개 조합을 각각 두 번 실행. 관리 구간 교체, 사용자 지침 앞뒤·팀/개인 규칙·작업 기록 보존, `install-info.json`의 `1.4.0` 확인 |
| 문서 참조 | README·docs의 내부 링크 대상과 제목 앵커 검사 통과 |

준비 시점 패키지 SHA-1: `5dd201196f55306c43e2dc4f00677bbb62be2523`. 이 값은 README 정리 전 소스의 패키징 결과이며 npm 게시 확인값은 아니다. 게시할 때는 README 정리까지 포함한 최신 소스를 다시 검증·패키징한다. tarball 설치 검증에서는 외부 다운로드 목록을 테스트 프로세스 메모리에서 비워 자체 번들·정책·설치 정보 경로만 실행했다. 외부 스킬 실시간 다운로드와 공개 `npx` 검증은 이번 tarball 확인에 포함되지 않는다. 임시 산출물은 저장소에 추가하지 않았다.

스킬의 `quick_validate.py`는 `PyYAML` 미설치로 실패했다. 새 의존성 설치 없이 단순 frontmatter·이름·설명·참조 파일 검사를 수행해 통과했으며 전용 검증기 통과로 보고하지 않는다.

실제 에이전트의 계획 이탈·충돌 피드백·검증 보고 행동, 이전/새 규칙의 품질·시간·토큰 비교는 미수행이다. [실제 사용 확인](project-context-policy-design.md#실제-사용-확인)으로 별도 평가한다. 설치 테스트를 성능 개선의 증거로 취급하지 않는다. macOS/Linux 실환경도 미검증이다.

### 기존 프로젝트에 적용하는 방법

1. 대상 프로젝트의 변경과 기록을 확인한다. 이 저장소의 수정은 다른 프로젝트에 자동 적용되지 않는다.
2. 미게시 소스는 대상 프로젝트 루트에서 `node C:/dev/my-ai-agent-cli/setup.js`를 실행해 유형·엔진을 선택한다. 실제 경로에 맞추며 외부 스킬 동기화에는 네트워크가 필요하다. 공개 후에는 `npx @jobbykim/ai-init@1.4.0`을 사용할 수 있다.
3. 관리 구간·관리 스킬 갱신과 사용자 지침·스킬·팀/개인 규칙·작업 기록 보존을 확인한다. 초기화 프로그램은 자연어 규칙 충돌을 자동 해소하지 않는다.
4. 파일별 수정, 일률적인 구조 변경 승인, Ponytail 의무 사용, 고정 보고 규칙을 검토하고 충돌은 출처·영향·권장안을 확인해 사용자 피드백 후 수정한다.
5. 새 세션에서 계획·구현·피드백·검증 행동을 확인한다. 기록의 다음 행동을 실행 권한으로 해석하지 않는다.

### 이번 작업의 변화 이력

| 확인일·시간대 | 구분 | 변화와 근거 |
|---|---|---|
| 2026-11-06 Asia/Seoul | 정책 변경 | 사용자 피드백에 따라 규칙·템플릿·스킬·문서 수정, 설치 보존 테스트 강화 |
| 2026-11-06 Asia/Seoul | 검증 | 이전 단계 30개 테스트·구문·diff 검사 통과. 전용 검증기 의존성 누락·행동 평가 미수행 구분 |
| 2026-11-06 Asia/Seoul | 버전 보완 | 공개 태그·npm 대조, 소스 `1.4.0` 갱신, 상세·전환·배포 준비 기록 |
| 2026-11-06 Asia/Seoul | 배포 준비 검증 | `1.4.0` 테스트 30개, 실제 tarball 13개 파일·소스 일치, 6개 조합 설치·재설치, 문서 링크·앵커 검사 통과 |
| 2026-11-06 Asia/Seoul | 로컬 버전관리 | 위 소스 커밋에 검증된 13개 파일을 보존하고 SHA 감사 기록을 후속 문서 커밋으로 남김. 원격 푸시·태그·npm 게시는 미수행 |
| 2026-11-06 Asia/Seoul | 게시 전 문서 정리 | README에서 일시적인 게시 상태·날짜·로컬 경로 제거, 업데이트 안내 일반화. 게시 절차의 대상 파일·커밋 예시를 남은 문서 수정에 맞춤. 커밋·게시 명령은 사용자가 직접 실행 |

## v1.0.0 릴리스 기록

릴리스 완료일: 2026-09-23, Asia/Seoul

### 배포 정보

- npm 패키지: `@jobbykim/ai-init`
- npm 버전: `1.0.0`
- npm dist-tag: `latest`
- 공개 범위: public scoped package
- npm 페이지: `https://www.npmjs.com/package/@jobbykim/ai-init/v/1.0.0`
- GitHub 저장소: `https://github.com/kyuhokim11/my-ai-agent-cli`
- Git 태그: `v1.0.0`
- 릴리스 커밋 및 태그 대상: `b90952e0148203507a801e0c554e2044ef444cde` (`fix: bin 경고 수정`)

### 주요 구현

- Ponytail과 Paperthin의 전체 `skills/` 동기화
- GitHub Tree API와 Git blob SHA를 이용한 무결성 확인
- 네트워크 실패 시 마지막 정상 캐시 유지
- 외부 소스를 추가할 수 있는 `skill-sources.json`
- 자체 작업 원칙과 신규·기존 프로젝트 정책
- 자체 `jobkim-project-intake` 스킬
- Codex `AGENTS.md`, Gemini CLI `GEMINI.md`, Antigravity `.agents/rules/jobkim.md` 연동
- 기존 사용자 스킬과 지침 보존
- upstream MIT 라이선스와 NOTICE 보존

### 검증 결과

아래 수치와 상태는 `v1.0.0` 릴리스 완료 시점의 스냅샷이다.

- `npm test`: 8개 테스트 통과
- `npm publish --dry-run`: 통과
- 실제 tarball 신규 프로젝트 초기화: 통과
- 실제 tarball 기존 프로젝트 초기화: 통과
- `1.0.0` 배포 시점 스킬 35개 설치 확인
- npm 공개 게시 확인
- `latest`가 `1.0.0`을 가리키는 것 확인
- 공개 `npx @jobbykim/ai-init` 실행: 사용자 검증 완료
- 로컬 `main`, `origin/main`, `v1.0.0` 태그 일치 확인

### 당시 확인한 제한

- Windows 환경에서 검증했으며 macOS와 Linux 실환경 검증은 남아 있다.
- 별도의 `update`, `status`, `uninstall` 명령은 제공하지 않으며, 현재 CLI는 하나의 대화형 초기화 흐름만 제공한다.
- 외부 스킬의 `main` 브랜치를 추적하므로 실행 시점에 따라 설치 내용이 달라질 수 있다. 각 설치에서 실제 동기화한 tree SHA는 대상 프로젝트의 `.ai-core/sources/<source-id>/_SOURCE.json`에 기록하지만, npm 릴리스 자체는 해당 upstream SHA를 고정하지 않는다.

## v1.1.0 릴리스 기록

2026-09-29 레지스트리 조회에서 `1.1.0` 게시와 `latest`를 확인했다. 사용자는 앞선 배포·검증 완료를 보고했다. 로컬 `v1.1.0` 태그는 존재하지만, 이 문서의 릴리스 커밋·완료일·태그 대조 기록은 아직 보완이 필요하다.

### 릴리스 범위

- 코드 작성, 기능 추가, 버그 수정, 리팩터링, 코드 리뷰, 설계와 의존성 선택 작업에 Ponytail을 기본 적용하는 공통 라우팅 정책
- Paperthin을 포함한 나머지 스킬을 요청·작업 상태와 스킬 설명이 일치할 때 사용하는 선택 기준
- 사용자 호출 전용 스킬의 자동 실행 방지
- Codex `AGENTS.md`, Gemini CLI `GEMINI.md`, Antigravity `.agents/rules/jobkim.md`에 동일한 공통 정책 전달
- 모든 대상 지침에 공통 스킬 라우팅 정책이 생성되는지 확인하는 회귀 테스트
- 연속된 대화형 입력에서도 두 번째 응답을 잃지 않고 초기화를 계속하는 입력 처리
- Windows 한글·공백 경로에서 네이티브 충돌을 일으킨 `fs.cpSync()` 제거와 안전한 파일 단위 복사
- 기존 `.gitignore`를 보존하면서 ai-init 캐시, Antigravity 규칙 파일과 `.agents/skills/` 전체를 자동 제외
- 신규·기존 프로젝트와 Codex·Gemini/Antigravity·동시 선택의 6개 조합 및 잘못된 입력 검증
- 현재 프로젝트의 역할과 장기 AI 개발 시스템 전략 문서화

### 보존한 준비 검증 기록

- 패키지 버전 `1.1.0` 변경: 완료
- Node.js `v22.22.2`, npm `10.9.7`, `main` 브랜치 확인: 완료
- `npm test`: 20개 테스트 통과
- `git diff --check`: 오류 없음
- 당시 미리보기는 입력 처리 수정 후 재검증 예정으로 기록되어 있었다. 이 항목을 사후 테스트 통과로 바꾸지는 않는다.

위 수치는 `1.1.0` 준비 당시 기록이다. 공개 실행·재설치의 상세 결과는 사용자 완료 보고와 별도로 보완할 수 있다.

## Git과 npm의 일치 기준

Git은 개발 이력, npm은 특정 버전의 배포 결과를 관리한다. 모든 커밋마다 npm을 게시할 필요는 없다.

반드시 일치해야 하는 범위:

- 게시된 npm 버전과 릴리스 커밋의 `package.json` 버전
- npm에 실제 포함된 코드·규칙·스킬과 해당 릴리스 커밋의 패키징 결과
- Git 태그 `v<version>`과 npm 버전 `<version>`
- 릴리스 기록에 적은 전체 커밋 SHA와 Git 태그가 가리키는 커밋

항상 일치하지 않아도 되는 범위:

- GitHub `main`의 최신 커밋과 npm `latest`의 소스 상태
- 릴리스 이후 추가된 문서, 테스트 또는 다음 버전 개발 코드
- 릴리스 완료 결과를 기록하기 위한 사후 문서 커밋

게시 후 완료 결과를 적는 문서 커밋은 릴리스 태그 다음에 남겨도 된다. 패키지에 포함되는 파일을 바꿔 다시 배포하려면 새 버전이 필요하다. 이미 게시한 버전과 푸시한 태그는 재사용하지 않는다.

## 업데이트 계획

버그·문서·호환 수정은 patch, 하위 호환 기능 추가는 minor, 호환성을 바꾸는 변경은 major로 정한다. 이미 게시한 버전은 그대로 남기고 변경은 새 버전으로 배포한다.

후속 후보는 다음과 같다. 설계와 승인 후 작은 단위로 진행한다.

1. `init`, `update`, `status`, `uninstall` 역할 분리
2. 변경 예정 파일을 실제 수정 전에 보여주는 preview 기능
3. 설치된 소스와 tree SHA를 보여주는 상태 명령
4. CLI 관리 파일만 제거하는 안전한 uninstall 기능
5. 비대화형 검증을 위한 명시적 CLI 옵션

한 번에 모두 구현하지 않는다. 사용자 데이터 보호와 현재 대화형 흐름의 하위 호환성을 먼저 설계한다.

Windows에서는 과거 공개 실행과 현재 자동 테스트를 확인했다. 이번 실사용 확인은 버전별 기록을 참고한다. macOS/Linux의 신규·기존 프로젝트, symlink와 재실행은 미검증이다.

공통 규칙 개선과 다른 프로젝트로의 분리 방향은 [시스템 전략](system-strategy.md)에서 관리한다.

## v1.2.0 릴리스 기록

2026-09-30 레지스트리 조회에서 `1.2.0` 게시와 `latest`를 확인했다. 로컬 `v1.2.0` 태그가 존재하며 배포가 완료되었다.

### 릴리스 범위

- 기록·맥락 관리 정책과 자체 스킬(`jobkim-project-context`, `jobkim-project-intake`)
- 성공한 설치의 버전과 적용 정보 기록(`.ai-core/install-info.json`)
- 반복 동기화 시 관리 표식 보존 및 upstream 제거 스킬 정리

---

## v1.3.0 릴리스 기록

릴리스 완료일: 2026-09-30, Asia/Seoul

### 배포 정보

- npm 패키지: `@jobbykim/ai-init`
- npm 버전: `1.3.0`
- npm dist-tag: `latest`
- 공개 범위: public scoped package
- npm 페이지: `https://www.npmjs.com/package/@jobbykim/ai-init/v/1.3.0`
- GitHub 저장소: `https://github.com/kyuhokim11/my-ai-agent-cli`
- Git 태그: `v1.3.0`
- 릴리스 커밋 SHA: `703b762ab5fca310604f039a3359ea1decdbbbdd` (`feat: 사용자 커스텀 규칙 공간 분리 및 Plan-and-Solve 워크플로우 도입 (v1.3.0)`)

### 릴리스 범위

- 사용자 및 프로젝트별 커스텀 프롬프트 공간 분리 (`.agents/rules/project.md` 팀 공통, `.agents/rules/local.md` 개인 로컬)
- 개인 로컬 규칙(`.agents/rules/local.md`)의 `.gitignore` 자동 격리 및 재실행 시 100% 무손실 보존
- AI 에이전트 4단계 표준 프로세스 확립 (Step 1 분석 → Step 2 계획 및 승인 대기 → Step 3 점진적 구현 → Step 4 자가검증/Reflection)
- 규칙 우선순위 체계 확립 (개인 로컬 규칙 > 프로젝트 공통 규칙 > 코어 기본 가드레일)
- 계획 우선(제 2조)과 단일 즉시 변경(제 6조)의 조화로 불필요한 핑퐁 방지 및 생산성 유지
- `LOCAL_RULE_TEMPLATE` 정돈: 인프라/포트 설정 혼선을 제거하고 순수 개인 작업 스타일 및 답변 규칙으로 집중
- CLI 설치 완료 시 사용자 커스텀 규칙 경로 안내 콘솔 출력

### 검증 결과

- `npm test`: 30개 전체 통과
- `npm publish --dry-run`: 통과, 배포 파일 13개 확인
- npm 공개 게시 확인: `latest` 태그가 `1.3.0` 가리킴 확인
- GitHub 원격 저장소 `main` 및 `v1.3.0` 태그 푸시 완료

## 릴리스 절차

명령은 한 단계씩 실행하고 결과를 확인한 뒤 다음 단계로 넘어간다. 기본 위치는 `C:\dev\my-ai-agent-cli`다. 아래는 `1.4.0` 기준이다.

### 1. 사전 조건 확인

1. Node.js 18 이상과 npm 버전을 확인한다.
2. 현재 브랜치가 `main`이고 작업 트리에 의도하지 않은 변경이 없는지 확인한다.
3. npm 공식 레지스트리와 로그인 계정을 확인한다.

```powershell
Set-Location C:\dev\my-ai-agent-cli
node --version
npm --version
git branch --show-current
git status --short --branch
git diff --stat
git diff
```

조건을 충족하지 않으면 릴리스를 진행하지 않는다.

위임 예시: `현재 상태와 배포 범위만 확인해줘. 파일 수정과 Git 작업은 하지 마.`

### 2. 변경 준비

규칙·스킬·코드 변경과 사용자 계약을 검토한다. 새 소스를 추가하면 효용, 라이선스·NOTICE와 스킬 충돌도 확인한다. 새 스킬은 적용 조건과 실제 절차를 함께 검증한다.

```powershell
npm test
npm publish --dry-run --registry=https://registry.npmjs.org/
```

테스트 통과와 배포 파일 목록을 확인한다. 설치 동작이 바뀌면 별도 신규·기존 테스트 프로젝트에서 로컬 소스 또는 tarball을 실행하고 재설치·사용자 파일 보존도 확인한다. 하나라도 실패하면 중단한다.

### 3. 버전 결정

- 버그·문서·호환 수정: patch
- 하위 호환 기능 추가: minor
- 기존 사용법이나 생성 결과의 호환되지 않는 변경: major

버전은 사용자 결정 또는 명시적으로 위임한 버전 정리 범위에서 변경하고 `package.json`에서 확인한다. 버전이나 배포 파일을 바꿨다면 미리보기를 다시 확인한다.

### 4. 커밋과 브랜치 푸시

에이전트가 제시한 대상 파일만 스테이징한다. 정책 변경과 버전 `1.4.0`은 이미 커밋되어 있으며, 아래는 게시 전에 남은 README·게시 절차 문서 수정만 포함한다. 다른 배포에서는 실제 변경 파일 목록으로 바꾼다.

```powershell
git add README.md docs/manual-operations.md
git diff --cached --name-only
git diff --cached --check
git diff --cached
```

예상 파일만 포함됐는지 확인한 뒤 커밋한다. 메시지는 영어 유형과 한글 설명으로 쓴다.

```powershell
git commit -m "docs: README 사용 안내와 npm 게시 절차 정리"
git log -1 --oneline
git rev-parse HEAD
git status --short
```

원하는 변경이 모두 커밋됐고 작업 트리가 깨끗하면 사용자 직접 수행 또는 명시적 위임으로 푸시한다. 로컬 커밋 준비를 원격 푸시·태그·npm 게시 승인으로 확대하지 않는다.

```powershell
git push origin main
git fetch origin
git status --short --branch
```

위임 예시: `보고한 파일만 스테이징해줘`, `현재 스테이징만 지정 메시지로 커밋해줘`, `현재 main만 푸시해줘`. 각각 별도 요청이며 다음 단계의 권한은 포함하지 않는다.

### 5. 로컬 태그

```powershell
git tag --list v1.4.0
```

없을 때만 검증한 HEAD에 태그를 만든다. 이미 있으면 `git rev-list -n 1 v1.4.0`으로 대상부터 확인하고 임의로 옮기지 않는다.

```powershell
git tag -a v1.4.0 -m "release: v1.4.0"
git rev-list -n 1 v1.4.0
git rev-parse HEAD
```

두 SHA가 같아야 한다. 전체 SHA는 게시 후 결과 기록에 남기고, 태그는 공개 패키지 검증이 끝날 때 푸시한다.

위임 예시: `현재 HEAD에 v1.4.0 로컬 태그만 만들고 SHA를 확인해줘. 태그 푸시는 하지 마.`

### 6. npm 인증과 게시

먼저 배포하려는 정확한 버전이 이미 존재하는지 확인한다. 버전이 조회되면 게시를 중단하고 버전 결정부터 다시 확인한다. `E404`이면 아직 게시되지 않은 버전이라는 뜻이므로 다음 검증으로 진행한다.

```powershell
npm whoami --registry=https://registry.npmjs.org/
npm view @jobbykim/ai-init@1.4.0 version --registry=https://registry.npmjs.org/
```

계정이 `jobbykim`인지 확인한다. 인증 실패 시 `npm login --registry=https://registry.npmjs.org/` 후 다시 확인한다. 미게시 버전 조회의 `E404` 외 오류는 먼저 해결한다.

검증 후 소스 변경이 없는 상태에서 게시한다.

```powershell
npm publish --access public --registry=https://registry.npmjs.org/
```

게시 성공 여부가 불분명하면 반복 게시하지 말고 먼저 조회한다.

```powershell
npm view @jobbykim/ai-init@1.4.0 name version --registry=https://registry.npmjs.org/
npm view @jobbykim/ai-init dist-tags --json --registry=https://registry.npmjs.org/
```

### 7. 공개 패키지 검증

저장소 밖의 신규·기존 테스트 프로젝트 루트에서 각각 실행한다.

```powershell
npx @jobbykim/ai-init@1.4.0
Get-Content .ai-core/install-info.json
```

선택한 엔진의 지침, `jobkim-project-context` 스킬과 참조 문서, 설치 버전·시각을 확인한다. 재실행 후 사용자 문장·같은 이름의 사용자 스킬·작업 문서가 보존되고 관리 스킬이 유지되어야 한다. 신규/기존 × 엔진 3가지 조합은 자동 테스트와 구분해 실사용 결과를 남긴다.

기록 정책의 효과는 [실제 사용 확인](project-context-policy-design.md#실제-사용-확인)을 따른다. 파일 설치가 성공했다고 에이전트 행동까지 통과로 기록하지 않는다.

### 8. 태그 푸시와 결과 기록

공개 패키지 검증이 모두 끝나면 사용자가 태그를 푸시한다.

```powershell
git push origin v1.4.0
```

위임 예시: `공개 검증 결과를 확인하고 기존 v1.4.0 태그만 푸시해줘.`

npm 게시가 실패하면 태그는 푸시하지 않는다. 소스를 수정했다면 재검증과 커밋을 먼저 진행하고 기존 로컬 태그의 대상을 확인한다. 이미 게시한 버전은 새 버전으로 수정 배포한다.

릴리스가 완료되면 이 문서에 버전, 날짜, 전체 커밋 SHA, 태그, npm 조회 결과, 공개 `npx` 검증과 남은 제한을 기록한다. 완료된 결과를 제공받거나 직접 확인한 항목만 완료로 표시한다. 사용자는 이 최종 기록을 별도의 사후 문서 커밋으로 커밋하고 푸시한다. 따라서 릴리스 태그는 검증된 배포 소스를 가리키며, 최종 결과 기록 커밋은 의도적으로 그 태그 다음에 위치한다. README는 게시 상태 갱신 목적으로 다시 수정하지 않는다.
