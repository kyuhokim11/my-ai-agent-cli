const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { Readable, Writable } = require('node:stream');
const test = require('node:test');
const { synchronizeSkills, runCli, ensureCustomRuleTemplates } = require('../setup');
const { parseArguments, HELP } = require('../lib/cli');
const { status } = require('../lib/diagnostics');
const { ENGINES } = require('../lib/engines');
const { snapshotFiles } = require('../lib/source-lock');
const { GIT_DENY_RULES, covers, gitDenyCoverage, ensureGitDenyRules } = require('../lib/claude-settings');
const packageInfo = require('../package.json');

const options = { profile: 'bundled', log: () => {} };
const rules = GIT_DENY_RULES.map((item) => item.rule);
async function temporary(run) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-init-deny-git-'));
    try { return await run(root); }
    finally {
        assert.equal(path.dirname(root), path.resolve(os.tmpdir()));
        fs.rmSync(root, { recursive: true, force: true });
    }
}
function write(root, relative, text) {
    const file = path.join(root, relative);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
    return file;
}
function read(root, relative) { return fs.readFileSync(path.join(root, relative), 'utf8'); }
async function cli(root, args, answers = '') {
    let output = '';
    const stream = new Writable({ write(chunk, encoding, callback) { output += chunk; callback(); } });
    const result = await runCli({ projectRoot: root, args, input: Readable.from([answers]), output: stream });
    if (args.includes('--json')) assert.equal(JSON.parse(output).error, undefined, output);
    return { result, output };
}

test('--deny-git 옵션은 init에서만 허용하고 도움말에 표시한다', () => {
    assert.equal(parseArguments(['init', '--deny-git']).denyGit, true);
    assert.equal(parseArguments(['init']).denyGit, false);
    assert.throws(() => parseArguments(['doctor', '--deny-git']), /init/);
    assert.match(HELP, /--deny-git/);
});

test('Bash 접두어 규칙 판정은 문서화된 형태만 차단으로 본다', () => {
    assert.equal(covers('Bash(git push *)', 'git push'), true);
    assert.equal(covers('Bash(git push:*)', 'git push'), true);
    assert.equal(covers('Bash(git *)', 'git push'), true);
    assert.equal(covers('Bash', 'git commit'), true);
    assert.equal(covers('Bash(git push)', 'git push'), false);
    assert.equal(covers('Bash(gi *)', 'git push'), false);
    assert.equal(covers('Bash(git push origin *)', 'git push'), false);
    assert.equal(covers('Read(.env)', 'git push'), false);
});

test('Claude 없는 구성의 --deny-git은 파일 생성 전에 거부한다', () => temporary(async (root) => {
    await assert.rejects(synchronizeSkills(root, ['1'], 'new', { ...options, denyGit: true }), /Claude Code/);
    assert.deepEqual(fs.readdirSync(root), []);
}));

test('--deny-git은 settings.json을 만들거나 기존 설정을 보존하며 병합한다', () => temporary(async (root) => {
    const preview = await synchronizeSkills(root, ['3'], 'new', { ...options, denyGit: true, dryRun: true });
    assert.ok(preview.changes.some((change) => change.path === '.claude/settings.json' && change.action === 'add'));
    assert.equal(fs.existsSync(path.join(root, '.claude')), false);
    const result = await synchronizeSkills(root, ['3'], 'new', { ...options, denyGit: true });
    assert.deepEqual(result.permissions, { path: '.claude/settings.json', added: rules });
    assert.deepEqual(JSON.parse(read(root, '.claude/settings.json')), { permissions: { deny: rules } });
    const again = await synchronizeSkills(root, ['3'], 'new', { ...options, denyGit: true, dryRun: true });
    assert.ok(!again.changes.some((change) => change.path === '.claude/settings.json'));
    write(root, '.claude/settings.json', '{\n    "model": "opus",\n    "permissions": {\n        "allow": ["Read"],\n        "deny": ["Read(.env)", "Bash(git push:*)"]\n    }\n}\n');
    const merged = await synchronizeSkills(root, ['3'], 'new', { ...options, denyGit: true });
    assert.deepEqual(merged.permissions.added, ['Bash(git commit *)']);
    const text = read(root, '.claude/settings.json');
    assert.deepEqual(JSON.parse(text), { model: 'opus', permissions: { allow: ['Read'], deny: ['Read(.env)', 'Bash(git push:*)', 'Bash(git commit *)'] } });
    assert.match(text, /^ {4}"model"/m);
}));

test('해석할 수 없는 settings.json은 충돌로 보고하고 아무것도 적용하지 않는다', () => temporary(async (root) => {
    write(root, '.claude/settings.json', '{ not json');
    const before = snapshotFiles(root);
    const preview = await synchronizeSkills(root, ['3'], 'new', { ...options, denyGit: true, dryRun: true });
    assert.equal(preview.ready, false);
    assert.equal(preview.conflicts[0].path, '.claude/settings.json');
    await assert.rejects(synchronizeSkills(root, ['3'], 'new', { ...options, denyGit: true }), /설치 충돌/);
    assert.deepEqual(snapshotFiles(root), before);
    assert.equal(fs.existsSync(path.join(root, 'CLAUDE.md')), false);
}));

test('permissions가 객체가 아니면 규칙을 추가하지 않고 진단에 오류로 남긴다', () => temporary((root) => {
    write(root, '.claude/settings.json', '{"permissions": []}');
    assert.throws(() => ensureGitDenyRules(root), /permissions는 객체/);
    assert.equal(read(root, '.claude/settings.json'), '{"permissions": []}');
    assert.deepEqual(gitDenyCoverage(root).errors.map((item) => item.path), ['.claude/settings.json']);
}));

test('옵션 없는 설치는 settings.json을 만들지 않고 doctor가 차단 규칙 유무를 안내한다', () => temporary(async (root) => {
    await synchronizeSkills(root, ['3'], 'existing', options);
    assert.equal(fs.existsSync(path.join(root, '.claude/settings.json')), false);
    const missing = status(root, packageInfo, []);
    assert.ok(missing.issues.some((issue) => issue.severity === 'info' && /git commit, git push/.test(issue.message) && /--deny-git/.test(issue.message)));
    write(root, '.claude/settings.local.json', JSON.stringify({ permissions: { deny: rules } }));
    const covered = status(root, packageInfo, []);
    assert.ok(covered.issues.some((issue) => issue.severity === 'info' && /차단 규칙이 있습니다: \.claude\/settings\.local\.json/.test(issue.message)));
    assert.ok(!covered.issues.some((issue) => /차단 규칙이 없는 명령/.test(issue.message)));
    write(root, '.claude/settings.json', '{');
    const broken = status(root, packageInfo, []);
    assert.ok(broken.issues.some((issue) => issue.severity === 'warning' && issue.path === '.claude/settings.json'));
    assert.equal(broken.healthy, true);
}));

test('CLI의 --deny-git은 JSON 결과에 추가 규칙을 보고하고 저장 구성에는 남지 않는다', () => temporary(async (root) => {
    const first = await cli(root, ['init', '--type', 'existing', '--engine', 'claude', '--profile', 'bundled', '--deny-git', '--json']);
    const result = JSON.parse(first.output);
    assert.deepEqual(result.permissions.added, rules);
    assert.ok(result.changes.some((change) => change.path === '.claude/settings.json'));
    const again = await cli(root, ['init', '--json']);
    assert.equal(JSON.parse(again.output).permissions, undefined);
    assert.deepEqual(JSON.parse(read(root, '.claude/settings.json')).permissions.deny, rules);
    assert.equal(read(root, 'ai-init.json').includes('deny'), false);
}));

test('템플릿·공통 규칙·Claude 지침에 위임 정책과 권한 안내가 있다', () => temporary((root) => {
    ensureCustomRuleTemplates(root);
    assert.match(read(root, '.agents/rules/project.md'), /## 5\. Git·배포 위임 정책/);
    assert.doesNotMatch(read(root, '.agents/rules/project.md'), /자가 검토로 대체하지 않는다/);
    assert.match(read(root, '.agents/rules/local.md'), /## 4\. 교정 기록/);
    assert.match(ENGINES.claude.instructions, /permissions\.deny/);
    const core = fs.readFileSync(path.join(__dirname, '..', 'rules', 'core.md'), 'utf8');
    assert.match(core, /위임은 에이전트를 행위자로 지목한 명시적 지시/);
    assert.match(core, /한 번에 하나만 실행/);
    assert.match(core, /사용자가 직접 결과를 확인할 수 있는 지점에서 멈춘다/);
}));
