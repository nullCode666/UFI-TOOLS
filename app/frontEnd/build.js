const fs = require('fs');
const path = require('path');
const JavaScriptObfuscator = require('javascript-obfuscator');

const isDebug = process.argv.includes('--debug');
const inputDir = path.resolve(__dirname, 'public');
const outputDir = path.resolve(__dirname, '../src/main/assets/');
// main.js / requests.js ship as the obfuscated artifacts recovered from the device
// build (upstream source was never published for custom.2+). Re-obfuscating them
// doubles their size for no gain, so nothing is obfuscated at build time.
const obfuscateJsFiles = []

const obfuscateOptions = {
    compact: true,
    controlFlowFlattening: !isDebug,
    controlFlowFlatteningThreshold: 1.0,
    deadCodeInjection: !isDebug,
    deadCodeInjectionThreshold: 1.0,
    // disableConsoleOutput: !isDebug,
    stringArray: true,
    stringArrayThreshold: 1.0,
    transformObjectKeys: true,
    unicodeEscapeSequence: true,
    renameGlobals: false,
};

if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

// ---------------------------------------------------------------------------
// Legacy re-skin: one source, two targets.
//   public/style/legacy-rules.src.css uses `:scope` for "the container being re-skinned".
//   → assets/style/legacy-page.css   :scope = html[data-ufi-ui="apple"] #ufiLegacyMount   (light DOM page)
//   → assets/style/legacy-sheet.css  :scope = .ua-legacy-sheet                             (shadow sheet)
// ---------------------------------------------------------------------------
function compileLegacyRules() {
    const src = path.join(inputDir, 'style', 'legacy-rules.src.css');
    if (!fs.existsSync(src)) return;
    const css = fs.readFileSync(src, 'utf8');
    // Every comma-separated selector gets its own prefix. Comments are pulled out first
    // (they may contain commas) and re-emitted on their own line before the rule they preceded.
    const comments = []
    const stripped = css.replace(/\/\*[\s\S]*?\*\//g, m => { comments.push(m.trim()); return '\n\u0000' + (comments.length - 1) + '\u0000\n' })
    const expanded = stripped.replace(/([^{}]+)\{/g, (m, sel) => {
        const head = sel.match(/\s*@[\w-]+[^{}]*$/)
        const body = head ? sel.slice(0, sel.length - head[0].length) : sel
        const leading = []
        const parts = body.split(',').map(p => p.replace(/\u0000(\d+)\u0000/g, (_, n) => { leading.push(comments[+n]); return '' }).trim()).filter(Boolean)
            .map(p => /:scope|^@|^from|^to|^\d+%$/.test(p) ? p : ':scope ' + p)
        const pre = leading.length ? leading.join('\n') + '\n' : ''
        return pre + (head ? head[0].replace(/\s+$/, ' ') : '') + parts.join(', ') + ' {'
    })
    const expand = (scopeSel, darkSel, lightSel) => expanded
        .replace(/:scope\[data-theme=dark\]/g, darkSel)
        .replace(/:scope:not\(\[data-theme=dark\]\)/g, lightSel)
        .replace(/:scope/g, scopeSel);
    const banner = '/* generated from public/style/legacy-rules.src.css — do not edit */\n';
    fs.writeFileSync(path.join(outputDir, 'style', 'legacy-page.css'), banner + expand(
        'html[data-ufi-ui="apple"] #ufiLegacyMount',
        'html[data-ufi-ui="apple"][data-ufi-theme="dark"] #ufiLegacyMount',
        'html[data-ufi-ui="apple"]:not([data-ufi-theme="dark"]) #ufiLegacyMount'));
    fs.writeFileSync(path.join(outputDir, 'style', 'legacy-sheet.css'), banner + expand(
        '.ua-legacy-sheet',
        ':host([data-theme="dark"]) .ua-legacy-sheet',
        ':host(:not([data-theme="dark"])) .ua-legacy-sheet'));
    console.log('✔️ Compiled legacy-rules.src.css → legacy-page.css + legacy-sheet.css');
}
compileLegacyRules();

function copyOrObfuscateFile(entryPath, outPath) {
    const sourceCode = fs.readFileSync(entryPath, 'utf8');
    if (isDebug) {
        fs.writeFileSync(outPath, sourceCode, 'utf8');
        console.log(`🔄 Copied (debug): ${entryPath} -> ${outPath}`);
    } else {
        const obfuscatedCode = JavaScriptObfuscator.obfuscate(sourceCode, obfuscateOptions).getObfuscatedCode();
        fs.writeFileSync(outPath, obfuscatedCode, 'utf8');
        console.log(`✔️ Obfuscated: ${entryPath} -> ${outPath}`);
    }
}

// 递归处理目录
function processDirectory(dir, outDir) {
    const entries = fs.readdirSync(dir);

    entries.forEach((entry) => {
        const entryPath = path.join(dir, entry);
        const outPath = path.join(outDir, entry);
        const stat = fs.statSync(entryPath);

        if (stat.isDirectory()) {
            fs.mkdirSync(outPath, { recursive: true });
            processDirectory(entryPath, outPath);
        } else if (stat.isFile()) {
            if (entry.endsWith('.src.css')) return; // compiled by compileLegacyRules()
            if (entry.endsWith('.js') && obfuscateJsFiles.includes(entry)) {
                copyOrObfuscateFile(entryPath, outPath);
            } else {
                // 非 JS 文件直接复制
                fs.copyFileSync(entryPath, outPath);
                console.log(`📄 Copied (无需混淆): ${entryPath} -> ${outPath}`);
            }
        }
    });
}

if (isDebug) {
    console.log('[DEBUG] Debug 模式已启用，文件将原样复制，无混淆。');
}

processDirectory(inputDir, outputDir);
console.log('\n✅ 所有文件处理完毕！');