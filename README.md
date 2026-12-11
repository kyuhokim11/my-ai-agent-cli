# ai-init

AI 코딩 에이전트에게 같은 작업 규칙과 스킬을 설치하는 CLI입니다. Codex, Gemini CLI, Antigravity, Claude Code를 지원합니다.

## 핵심 규칙

설치된 지침은 에이전트에게 다음을 요구합니다.

- **계획 후 구현**: 복잡한 작업은 목표·영향·검증 방법을 먼저 공유합니다. 계획을 바꿔야 하면 피드백을 받고 진행합니다.
- **실제 검증과 정직한 보고**: 테스트 결과와 미확인 사항을 구분해 보고합니다.
- **Git·배포는 사용자가 직접**: “커밋해줘”처럼 에이전트를 지목한 지시만 위임으로 봅니다. “~하자”는 위임이 아닙니다.
- **한 단계씩**: 커밋·푸시·배포는 하나씩 실행하고, 그 전에 사용자가 결과를 확인할 지점에서 멈춥니다.
- **기록은 프로젝트에**: 여러 단계의 작업은 기존 문서에 상태와 다음 할 일을 남깁니다.

자체 스킬 2개와 [Ponytail](https://github.com/DietrichGebert/ponytail)·[Paperthin](https://github.com/LilMGenius/paperthin) 스킬도 설치합니다.

## 시작하기

Node.js 18 이상이 필요합니다(22 이상 권장). 프로젝트 루트에서 실행합니다.

```bash
npx @jobbykim/ai-init
```

1. 프로젝트 유형을 고릅니다: 신규 / 기존.
2. 사용할 AI를 고릅니다: `1` Codex, `2` Gemini CLI·Antigravity, `3` Claude Code, `4` 전체. 복수 선택은 `1,3`.
3. 에이전트의 새 세션을 시작합니다.

다시 실행하면 저장된 선택(`ai-init.json`)을 재사용하고 규칙을 최신으로 갱신합니다. 최신 버전은 `npx @jobbykim/ai-init@latest`입니다.

## 주요 옵션

| 옵션 | 용도 |
|---|---|
| `--type new\|existing` | 프로젝트 유형 |
| `--engine codex,claude` | 사용할 AI 지정 (`all` 가능) |
| `--add-engine claude` | 기존 구성에 AI 추가 |
| `--profile bundled` | 자체 스킬만 설치 (기본 `full`) |
| `--deny-git` | Claude Code에서 `git commit`·`git push` 차단 |
| `--dry-run` | 변경 없이 미리보기 |
| `status`, `doctor` | 설치 상태 진단 |

```powershell
npx @jobbykim/ai-init init --type existing --engine codex,claude --dry-run
npx @jobbykim/ai-init doctor
```

전체 옵션은 `--help`로 확인합니다.

## 커밋·푸시 차단 (Claude Code)

지침만으로는 에이전트의 커밋·푸시를 확실히 막을 수 없습니다. `--deny-git`은 `.claude/settings.json`에 다음 규칙을 추가합니다. 직접 넣어도 됩니다.

```json
{ "permissions": { "deny": ["Bash(git commit *)", "Bash(git push *)"] } }
```

`git -C . push`처럼 다른 형태의 호출은 막지 못합니다. 더 강한 보장은 Claude Code의 hooks·sandbox를 사용합니다. [권한 문서](https://code.claude.com/docs/en/permissions)

## 프로젝트에 추가되는 파일

| 파일 | 용도 |
|---|---|
| `AGENTS.md` / `GEMINI.md` / `CLAUDE.md` | 제품별 지침 (관리 구간만 갱신) |
| `.agents/rules/project.md` | 팀 규칙. Git·배포 위임 정책을 여기에 적습니다 (커밋) |
| `.agents/rules/local.md` | 개인 규칙과 교정 기록 (Git 제외) |
| `.agents/skills/`, `.claude/skills/` | 스킬 설치본 |
| `ai-init.json`, `ai-init.lock.json` | 설치 구성과 외부 스킬 고정 정보 (커밋) |
| `.ai-core/` | 원본 캐시와 설치 정보 (Git 제외) |

`project.md`·`local.md`와 지침 파일의 사용자 내용은 재실행해도 보존합니다. 관리 구간이나 관리 스킬을 직접 수정했다면 충돌로 보고하고 적용하지 않습니다.

## 한계

- 에이전트가 지침을 항상 지킨다는 보장은 없습니다.
- Claude Code 실행 프로그램은 설치하지 않습니다. [설치 안내](https://code.claude.com/docs/en/setup)
- 외부 스킬 설치에는 GitHub 네트워크가 필요합니다.
- 전체 제거 명령은 없습니다.

## 더 알아보기

- [설치 구조와 갱신 동작](https://github.com/kyuhokim11/my-ai-agent-cli/blob/main/docs/claude-code-support.md)
- [개발·배포 절차와 릴리스 기록](https://github.com/kyuhokim11/my-ai-agent-cli/blob/main/docs/manual-operations.md)
- [프로젝트 기록과 작업 인계](https://github.com/kyuhokim11/my-ai-agent-cli/blob/main/docs/project-context-policy-design.md)
- [시스템 전략](https://github.com/kyuhokim11/my-ai-agent-cli/blob/main/docs/system-strategy.md)

## 라이선스

MIT. 작성자 jobkim. 외부 스킬의 라이선스와 출처는 [NOTICE](https://github.com/kyuhokim11/my-ai-agent-cli/blob/main/NOTICE)를 참고하세요.
