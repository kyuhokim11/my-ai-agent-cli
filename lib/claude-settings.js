const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const SETTINGS_PATH = '.claude/settings.json';
const LOCAL_SETTINGS_PATH = '.claude/settings.local.json';
// Documented Claude Code prefix rules: `Bash(git push *)` matches `git push` and every command that starts with it.
const GIT_DENY_RULES = [
    { command: 'git commit', rule: 'Bash(git commit *)' },
    { command: 'git push', rule: 'Bash(git push *)' },
];

function readSettings(root, relative = SETTINGS_PATH) {
    const file = path.join(root, relative);
    if (!fs.existsSync(file)) return null;
    const text = fs.readFileSync(file, 'utf8');
    let value;
    try { value = JSON.parse(text.replace(/^\uFEFF/, '')); } catch (error) { throw new Error(`${relative}: JSON을 해석하지 못했습니다 (${error.message}).`); }
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${relative}: JSON 객체가 필요합니다.`);
    return { value, text };
}

function denyRules(settings, relative = SETTINGS_PATH) {
    const permissions = settings.permissions;
    if (permissions === undefined) return [];
    if (!permissions || typeof permissions !== 'object' || Array.isArray(permissions)) throw new Error(`${relative}: permissions는 객체여야 합니다.`);
    if (permissions.deny === undefined) return [];
    if (!Array.isArray(permissions.deny) || permissions.deny.some((rule) => typeof rule !== 'string')) throw new Error(`${relative}: permissions.deny는 문자열 배열이어야 합니다.`);
    return permissions.deny;
}

// Mirrors the documented Bash rule matching closely enough for a diagnosis: an exact rule blocks only that
// exact text, `prefix *` and `prefix:*` block the prefix and everything after it, and a bare `Bash` blocks all.
function covers(rule, command) {
    const trimmed = rule.trim();
    if (trimmed === 'Bash') return true;
    const match = trimmed.match(/^Bash\(([\s\S]*)\)$/);
    if (!match) return false;
    const pattern = match[1].trim();
    if (!pattern.endsWith('*')) return false;
    if (pattern.endsWith(' *') || pattern.endsWith(':*')) {
        const prefix = pattern.slice(0, -2);
        return prefix === '' || command === prefix || command.startsWith(`${prefix} `);
    }
    return command.startsWith(pattern.slice(0, -1));
}

function gitDenyCoverage(root) {
    const covered = [], errors = [];
    const rulesByFile = [];
    for (const relative of [SETTINGS_PATH, LOCAL_SETTINGS_PATH]) {
        try {
            const settings = readSettings(root, relative);
            if (settings) rulesByFile.push({ path: relative, rules: denyRules(settings.value, relative) });
        } catch (error) { errors.push({ path: relative, message: error.message }); }
    }
    for (const { command } of GIT_DENY_RULES) {
        const source = rulesByFile.find(({ rules }) => rules.some((rule) => covers(rule, command)));
        if (source) covered.push({ command, path: source.path });
    }
    const missing = GIT_DENY_RULES.map(({ command }) => command).filter((command) => !covered.some((item) => item.command === command));
    return { covered, missing, errors };
}

function detectIndent(text) {
    const match = text.match(/^( +|\t+)\S/m);
    return match ? match[1] : 2;
}

function ensureGitDenyRules(root) {
    const current = readSettings(root);
    const settings = current ? current.value : {};
    const existing = denyRules(settings);
    const added = GIT_DENY_RULES.filter(({ command }) => !existing.some((rule) => covers(rule, command))).map(({ rule }) => rule);
    if (!added.length) return { path: SETTINGS_PATH, added };
    settings.permissions = { ...(settings.permissions || {}), deny: [...existing, ...added] };
    const eol = current?.text.includes('\r\n') ? '\r\n' : '\n';
    const text = `${JSON.stringify(settings, null, current ? detectIndent(current.text) : 2)}\n`.replace(/\n/g, eol);
    const file = path.join(root, SETTINGS_PATH);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const temporary = `${file}.${crypto.randomUUID()}.tmp`;
    try { fs.writeFileSync(temporary, text, 'utf8'); fs.renameSync(temporary, file); }
    finally { fs.rmSync(temporary, { force: true }); }
    return { path: SETTINGS_PATH, added };
}

module.exports = { SETTINGS_PATH, LOCAL_SETTINGS_PATH, GIT_DENY_RULES, readSettings, denyRules, covers, gitDenyCoverage, ensureGitDenyRules };
