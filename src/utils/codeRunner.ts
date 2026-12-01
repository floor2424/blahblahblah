import type { CurriculumTrack, PracticeChallenge, ValidationResult } from '../types/game';

/**
 * Translates clean beginner Python / AI snippets (variables, arithmetic, lists,
 * `for x in range(...)`, `for x in list:`, `if/elif/else`, `def`, `math`, `json`)
 * into isolated pure JavaScript so every spell executes in <1ms in the browser!
 */
function transpilePythonToJS(pyCode: string): { js: string; friendlyError?: string } {
  const rawLines = pyCode.replace(/\r\n/g, '\n').split('\n');
  const outLines: string[] = [];
  const indentStack: number[] = [0];
  const declaredVars = new Set<string>(['math', 'json', 'max', 'min', 'sum', 'len', 'round', 'range', 'zip', 'abs']);

  for (let idx = 0; idx < rawLines.length; idx++) {
    const lineNum = idx + 1;
    const raw = rawLines[idx];
    // Strip trailing # comments outside strings (simple safe pass)
    const commentIdx = findPythonCommentIndex(raw);
    const noComment = (commentIdx >= 0 ? raw.slice(0, commentIdx) : raw).replace(/\s+$/, '');

    if (!noComment.trim()) continue;

    const leadingSpaces = noComment.match(/^ */)?.[0].length ?? 0;
    let trimmed = noComment.trim();

    // Skip import lines (we inject math & json helpers automatically)
    if (trimmed.startsWith('import ') || trimmed.startsWith('from ')) {
      continue;
    }

    // Friendly check: missing colon on block headers
    if (/^(def |for |if |elif |else\b|while )/.test(trimmed) && !trimmed.endsWith(':')) {
      return {
        js: '',
        friendlyError: `Oops! Line ${lineNum} starts with \`${trimmed.split(' ')[0]}\`, so it needs a colon \`:\` right at the end to open the magic block!`,
      };
    }

    // Close indented blocks when indentation decreases
    while (indentStack.length > 1 && leadingSpaces < indentStack[indentStack.length - 1]) {
      indentStack.pop();
      outLines.push('}');
    }

    // Check incomplete trailing operator (like starter code `boost = `)
    if (/[=+\-*/,(]$/.test(trimmed) && !trimmed.endsWith('):') && !trimmed.endsWith('()')) {
      return {
        js: '',
        friendlyError: `Almost there! Line ${lineNum} (\`${trimmed}\`) looks unfinished—fill in the missing magic value at the end!`,
      };
    }

    // Convert Python power `**` to `**` (valid in JS too!)
    if (trimmed.startsWith('def ')) {
      const m = trimmed.match(/^def\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*:$/);
      if (!m) {
        return {
          js: '',
          friendlyError: `Hmm! Check your function header on line ${lineNum}. Try \`def spell_name(param):\`.`,
        };
      }
      const [, fnName, params] = m;
      declaredVars.add(fnName);
      params
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean)
        .forEach((p) => declaredVars.add(p));
      outLines.push(`function ${fnName}(${params}) {`);
      indentStack.push(leadingSpaces + 4);
      continue;
    }

    if (trimmed.startsWith('for ')) {
      const m = trimmed.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+(.+):$/);
      if (!m) {
        return {
          js: '',
          friendlyError: `Check your \`for\` loop on line ${lineNum}! Example: \`for i in range(5):\` or \`for item in chest:\`.`,
        };
      }
      const [, iterVar, iterExpr] = m;
      declaredVars.add(iterVar);
      outLines.push(`for (const ${iterVar} of (${iterExpr})) {`);
      indentStack.push(leadingSpaces + 4);
      continue;
    }

    if (trimmed.startsWith('if ')) {
      const cond = convertPyBooleans(trimmed.slice(3, -1));
      outLines.push(`if (${cond}) {`);
      indentStack.push(leadingSpaces + 4);
      continue;
    }

    if (trimmed.startsWith('elif ')) {
      const cond = convertPyBooleans(trimmed.slice(5, -1));
      outLines.push(`else if (${cond}) {`);
      indentStack.push(leadingSpaces + 4);
      continue;
    }

    if (/^else\s*:$/.test(trimmed)) {
      outLines.push(`else {`);
      indentStack.push(leadingSpaces + 4);
      continue;
    }

    // Assignment handling: declare `let` on first assignment at module/function scope
    const assignMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);
    if (assignMatch && !trimmed.includes('==')) {
      const [, varName, rhs] = assignMatch;
      if (!declaredVars.has(varName)) {
        declaredVars.add(varName);
        outLines.push(`let ${varName} = ${convertPyBooleans(rhs)};`);
      } else {
        outLines.push(`${varName} = ${convertPyBooleans(rhs)};`);
      }
      continue;
    }

    outLines.push(`${convertPyBooleans(trimmed).replace(/;+$/, '')};`);
  }

  while (indentStack.length > 1) {
    indentStack.pop();
    outLines.push('}');
  }

  return { js: outLines.join('\n') };
}

function findPythonCommentIndex(line: string): number {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === '#' && !inSingle && !inDouble) return i;
  }
  return -1;
}

function convertPyBooleans(expr: string): string {
  return expr
    .replace(/\bTrue\b/g, 'true')
    .replace(/\bFalse\b/g, 'false')
    .replace(/\bNone\b/g, 'null')
    .replace(/\band\b/g, '&&')
    .replace(/\bor\b/g, '||');
}

/**
 * Checks C++ / Rust lines for missing semicolons, missing `mut`, or incomplete starter blanks
 * and converts them into safe pure JavaScript for real execution!
 */
function transpileBraceLangToJS(
  code: string,
  lang: 'rust' | 'cpp'
): { js: string; friendlyError?: string } {
  const lines = code.replace(/\r\n/g, '\n').split('\n');

  // Check Rust immutability pitfall (`let x = ...` followed by `x = ...` without `mut`)
  if (lang === 'rust') {
    const immutableVars = new Set<string>();
    for (let i = 0; i < lines.length; i++) {
      const clean = lines[i].replace(/\/\/.*$/, '').trim();
      const immMatch = clean.match(/^let\s+([a-zA-Z_]\w*)\s*=/);
      if (immMatch && !clean.startsWith('let mut ')) {
        immutableVars.add(immMatch[1]);
      }
      const mutateMatch = clean.match(/^([a-zA-Z_]\w*)\s*(\+=|-=|\*=|=)[^=]/);
      if (mutateMatch && immutableVars.has(mutateMatch[1])) {
        return {
          js: '',
          friendlyError: `Heads up, Ironsmith! On line ${i + 1}, you tried to change \`${mutateMatch[1]}\`, but it was locked! Add \`mut\` (\`let mut ${mutateMatch[1]} = ...\`) so Rust lets it grow!`,
        };
      }
    }
  }

  // Line-by-line friendly semicolon & incomplete blank check
  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1;
    const clean = lines[i].replace(/\/\/.*$/, '').trim();
    if (!clean) continue;

    // Incomplete blank check
    if (/(\+=|-=|\*=|=|\+|return)$/.test(clean) || /\(\s*\)\s*;?$/.test(clean) && clean.includes('count_runes( )')) {
      return {
        js: '',
        friendlyError: `Almost there! Line ${lineNum} (\`${clean}\`) still has an empty blank—fill in your spell logic!`,
      };
    }

    // Semicolon check for C++ (and standard Rust let/assignment statements)
    const isBraceOrHeader =
      clean.endsWith('{') ||
      clean.endsWith('}') ||
      clean.endsWith('};') ||
      clean.endsWith(',') ||
      clean.startsWith('for ') ||
      clean.startsWith('fn ') ||
      clean.startsWith('class ') ||
      clean === 'public:' ||
      clean === 'private:';

    if (!isBraceOrHeader) {
      if (lang === 'cpp' && !clean.endsWith(';')) {
        return {
          js: '',
          friendlyError: `Oops! Your C++ spell needs a \`;\` at the end of line ${lineNum} (\`${clean}\`) to seal the magic!`,
        };
      }
      if (
        lang === 'rust' &&
        !clean.endsWith(';') &&
        (clean.startsWith('let ') || clean.includes('+=') || clean.includes('.push(') || /^[a-zA-Z_]\w*\s*=/.test(clean))
      ) {
        return {
          js: '',
          friendlyError: `Clang! Your Rust statement on line ${lineNum} (\`${clean}\`) needs a semicolon \`;\` at the end!`,
        };
      }
    }
  }

  if (lang === 'rust') {
    let js = code
      .replace(/\/\/.*$/gm, '')
      .replace(/String::from\(([^)]+)\)/g, '$1')
      .replace(/vec!\[([^\]]*)\]/g, '[$1]')
      .replace(/\blet\s+mut\s+/g, 'let ')
      // Rust match block conversion: `match expr { pat => val, _ => def }`
      .replace(/match\s+([a-zA-Z_]\w*)\s*\{([\s\S]*?)\}/g, (_all, exprName, armsRaw) => {
        const arms = String(armsRaw)
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean);
        const parts: string[] = [];
        let fallback = '0';
        for (const arm of arms) {
          const m = arm.match(/^(.+?)\s*=>\s*(.+)$/);
          if (!m) continue;
          const pat = m[1].trim();
          const val = m[2].trim();
          if (pat === '_') fallback = val;
          else parts.push(`(${exprName} === ${pat} ? ${val} : `);
        }
        return parts.join('') + fallback + ')'.repeat(parts.length);
      })
      // Rust fn header: `fn boost_shield(val: &i32) -> i32 { expr }`
      .replace(/fn\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*(?:->\s*[a-zA-Z0-9_<>]+)?\s*\{([\s\S]*?)\}/g, (_all, fnName, paramsRaw, bodyRaw) => {
        const cleanParams = String(paramsRaw)
          .split(',')
          .map((p) => p.split(':')[0].trim())
          .filter(Boolean)
          .join(', ');
        let body = String(bodyRaw).trim().replace(/\*([a-zA-Z_]\w*)/g, '$1');
        if (!body.includes('return ')) {
          const bLines = body.split('\n').map((l) => l.trim()).filter(Boolean);
          if (bLines.length > 0) {
            const last = bLines[bLines.length - 1].replace(/;$/, '');
            bLines[bLines.length - 1] = `return ${last};`;
            body = bLines.join('\n');
          }
        }
        return `function ${fnName}(${cleanParams}) {\n${body}\n}`;
      })
      // Rust for loop: `for b in &bolts {`
      .replace(/for\s+([a-zA-Z_]\w*)\s+in\s+&?([a-zA-Z_]\w*)\s*\{/g, 'for (const $1 of $2) {')
      .replace(/count_runes\(&([a-zA-Z_]\w*)\)/g, 'count_runes($1)');

    return { js };
  }

  // C++ conversion
  // Handle class Hero specially if present
  let js = code.replace(/\/\/.*$/gm, '');
  if (js.includes('class Hero')) {
    js = js
      .replace(/public\s*:/g, '')
      .replace(/class\s+Hero\s*\{([\s\S]*)\}\s*;/g, (_m, inner) => {
        const cleanInner = String(inner)
          .replace(/\bint\s+([a-zA-Z_]\w*)\s*\(\s*\)\s*\{([\s\S]*?)\}/g, (_m2, mName, mBody) => {
            const fixedBody = String(mBody)
              .replace(/\blevel\b/g, 'this.level')
              .replace(/\bsword\b/g, 'this.sword')
              .replace(/this\.this\./g, 'this.');
            return `${mName}() {${fixedBody}}`;
          })
          .replace(/\bint\s+([a-zA-Z_]\w*)\s*=\s*([^;]+);/g, '$1 = $2;');
        return `class Hero {\n${cleanInner}\n}`;
      });
    return { js };
  }

  // C++ pass-by-reference `void enchant(int& power) { ... }`
  const refFnMatch = js.match(/void\s+([a-zA-Z_]\w*)\s*\(\s*int\s*&\s*([a-zA-Z_]\w*)\s*\)\s*\{([\s\S]*?)\}/);
  if (refFnMatch) {
    const [, fnName, paramName, body] = refFnMatch;
    js = `function ${fnName}(${paramName}) {\n${body}\nreturn ${paramName};\n}`;
    return { js };
  }

  js = js
    .replace(/vector\s*<\s*int\s*>\s+([a-zA-Z_]\w*)\s*=\s*\{([^}]*)\}\s*;/g, 'let $1 = [$2];')
    .replace(/\.push_back\(/g, '.push(')
    .replace(/for\s*\(\s*int\s+([a-zA-Z_]\w*)\s*:\s*([a-zA-Z_]\w*)\s*\)/g, 'for (const $1 of $2)')
    .replace(/for\s*\(\s*int\s+/g, 'for (let ')
    .replace(/\b(int|double|float|bool|auto)\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*\{/g, (_m, _ret, fnName, params) => {
      const cleanParams = String(params)
        .split(',')
        .map((p) => p.trim().replace(/^(int|double|float|string)\s*&?\s*/, ''))
        .filter(Boolean)
        .join(', ');
      return `function ${fnName}(${cleanParams}) {`;
    })
    .replace(/\b(int|double|float|bool)\s+/g, 'let ');

  return { js };
}

/** Built-in sandbox helpers exposed inside `new Function` */
function createSandboxHelpers() {
  const math = {
    sqrt: Math.sqrt,
    exp: Math.exp,
    pow: Math.pow,
    abs: Math.abs,
    round: Math.round,
    max: Math.max,
    min: Math.min,
  };
  const json = {
    loads: (s: string) => JSON.parse(s),
    dumps: (o: unknown) => JSON.stringify(o),
  };
  const max = (...args: any[]) => (Array.isArray(args[0]) ? Math.max(...args[0]) : Math.max(...args));
  const min = (...args: any[]) => (Array.isArray(args[0]) ? Math.min(...args[0]) : Math.min(...args));
  const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0);
  const len = (arr: { length: number }) => arr.length;
  const round = (val: number, digits = 0) => {
    const f = Math.pow(10, digits);
    return Math.round(val * f) / f;
  };
  const range = (startOrStop: number, stop?: number, step = 1) => {
    const out: number[] = [];
    const s = stop === undefined ? 0 : startOrStop;
    const e = stop === undefined ? startOrStop : stop;
    for (let i = s; step > 0 ? i < e : i > e; i += step) out.push(i);
    return out;
  };
  const zip = <A, B>(a: A[], b: B[]): [A, B][] => a.map((k, i) => [k, b[i]]);
  const count_runes = (s: string) => s.length;

  return { math, json, max, min, sum, len, round, range, zip, abs: Math.abs, count_runes };
}

export function runChallengeValidation(
  code: string,
  track: CurriculumTrack,
  challenge: PracticeChallenge,
  isSideQuest = false
): ValidationResult {
  const trimmedCode = code.trim();
  if (!trimmedCode) {
    return {
      passed: false,
      friendlyMessage: 'Your spell scroll is blank! Type your spell lines in the editor first.',
      testResults: [],
    };
  }

  // Check required language tokens (e.g. `for`, `&rune`, `int&`, `vec!`) with friendly hints!
  if (challenge.requiredTokens && !isSideQuest) {
    for (const token of challenge.requiredTokens) {
      if (!code.includes(token)) {
        return {
          passed: false,
          friendlyMessage: getMissingTokenMessage(token, track),
          compilerTip: `Make sure your spell includes \`${token}\`!`,
          testResults: [],
        };
      }
    }
  }

  // Side quests accept Python, Rust, or C++ style (`pies = 30` or `let pies = 30;` or `int pies = 30;`)
  let transpiled: { js: string; friendlyError?: string };
  if (isSideQuest) {
    const normalized = code
      .replace(/\/\/.*$/gm, '')
      .replace(/#.*$/gm, '')
      .replace(/\b(let\s+mut|let|int|double|auto)\s+/g, '')
      .replace(/;/g, '');
    transpiled = transpilePythonToJS(normalized);
  } else if (track === 'python' || track === 'ai') {
    transpiled = transpilePythonToJS(code);
  } else {
    transpiled = transpileBraceLangToJS(code, track);
  }

  if (transpiled.friendlyError) {
    return {
      passed: false,
      friendlyMessage: transpiled.friendlyError,
      compilerTip: challenge.hints[0],
      testResults: [],
    };
  }

  const helpers = createSandboxHelpers();
  const testResults: ValidationResult['testResults'] = [];

  for (const tc of challenge.testCases) {
    try {
      const actualVal = executeValidatorKey(transpiled.js, tc.validatorKey, helpers);
      const actualStr = formatValue(actualVal);
      const passed = valuesMatch(actualStr, tc.expectedOutput);
      testResults.push({
        description: tc.description,
        inputPreview: tc.inputPreview,
        expected: tc.expectedOutput,
        actual: actualStr,
        passed,
      });
    } catch (err: any) {
      return {
        passed: false,
        friendlyMessage: translateRuntimeError(err?.message || String(err), track),
        compilerTip: challenge.hints[0],
        testResults: [],
      };
    }
  }

  const allPassed = testResults.length > 0 && testResults.every((t) => t.passed);
  if (allPassed) {
    return {
      passed: true,
      friendlyMessage: 'BOOM! Pure arcane perfection—every test crystal lit up gold!',
      testResults,
    };
  }

  const firstFail = testResults.find((t) => !t.passed);
  return {
    passed: false,
    friendlyMessage: firstFail
      ? `So close! For ${firstFail.inputPreview}, your spell produced \`${firstFail.actual}\`, and the target rune needs \`${firstFail.expected}\`!`
      : 'Almost there! Check the test crystals below and try casting again!',
    compilerTip: challenge.hints[0],
    testResults,
  };
}

function executeValidatorKey(
  jsBody: string,
  key: string,
  helpers: ReturnType<typeof createSandboxHelpers>
): unknown {
  const runnerExprByKey: Record<string, string> = {
    // Python
    py_var_sum_65: 'return typeof spell_damage !== "undefined" ? spell_damage : undefined;',
    py_var_mul_36: 'return typeof star_power !== "undefined" ? star_power : undefined;',
    py_loop_50: 'return typeof wind_power !== "undefined" ? wind_power : undefined;',
    py_loop_sum_15: 'return typeof stone_sum !== "undefined" ? stone_sum : undefined;',
    py_list_combo_55: 'return typeof combo !== "undefined" ? combo : undefined;',
    py_list_sum_75: 'return typeof chest_total !== "undefined" ? chest_total : undefined;',
    py_fn_triple_10: 'return triple_strike(10);',
    py_fn_triple_7: 'return triple_strike(7);',
    py_fn_slayer_55: 'return dragon_slayer(20, 15);',
    py_fn_slayer_25: 'return dragon_slayer(10, 5);',

    // Rust
    rs_mut_heat_55: 'return typeof heat !== "undefined" ? heat : undefined;',
    rs_let_strike_62: 'return typeof strike !== "undefined" ? strike : undefined;',
    rs_borrow_len_6: 'return typeof power !== "undefined" ? power : undefined;',
    rs_borrow_fn_65: 'return boost_shield(40);',
    rs_match_beam_60: 'return typeof beam !== "undefined" ? beam : undefined;',
    rs_match_crit_100: 'return typeof hit !== "undefined" ? hit : undefined;',
    rs_vec_sum_90: 'return typeof total !== "undefined" ? total : undefined;',
    rs_vec_push_100: 'return typeof sum !== "undefined" ? sum : undefined;',

    // C++
    cpp_int_total_65: 'return typeof total !== "undefined" ? total : undefined;',
    cpp_int_charge_80: 'return typeof charge !== "undefined" ? charge : undefined;',
    cpp_loop_volley_60: 'return typeof volley !== "undefined" ? volley : undefined;',
    cpp_loop_steps_21: 'return typeof steps !== "undefined" ? steps : undefined;',
    cpp_ref_enchant_75: 'return enchant(35);',
    cpp_fn_combo_70: 'return combo_strike(25, 20);',
    cpp_vec_75: 'return typeof total !== "undefined" ? total : undefined;',
    cpp_class_hero_105: 'return (new Hero()).power();',

    // AI Development
    ai_dot_20: 'return dot_product([2, 3, 4], [5, 2, 1]);',
    ai_dot_37: 'return dot_product([1, 0, 10], [7, 9, 3]);',
    ai_neuron_57: 'return neuron([3, 4], [10, 5], 7);',
    ai_relu_neg: 'return relu(-9);',
    ai_relu_pos: 'return relu(18);',
    ai_sigmoid_zero: 'return sigmoid(0);',
    ai_sigmoid_two: 'return sigmoid(2);',
    ai_mag_5: 'return magnitude([3, 4]);',
    ai_cos_same_1: 'return cosine_sim([1, 2], [2, 4]);',
    ai_cos_perp_0: 'return cosine_sim([1, 0], [0, 5]);',
    ai_prompt_json: 'return build_prompt("Loops");',
    ai_json_power_95: 'return extract_power(\'{"spell":"Nova","power":95}\');',

    // Final Boss
    boss_py_80: 'return purify_code(4);',
    boss_py_130: 'return typeof royal_beam !== "undefined" ? royal_beam : undefined;',
    boss_rs_130: 'return typeof beam !== "undefined" ? beam : undefined;',
    boss_cpp_130: 'return typeof beam !== "undefined" ? beam : undefined;',
    boss_ai_130: 'return supernova_neuron([10, 8], [5, 10], 0);',

    // Side Quests
    sq_pies_30: 'return typeof pies !== "undefined" ? pies : undefined;',
    sq_lumens_60: 'return typeof lumens !== "undefined" ? lumens : undefined;',
    sq_scrolls_50: 'return typeof scrolls !== "undefined" ? scrolls : undefined;',
    sq_alloy_90: 'return typeof alloy !== "undefined" ? alloy : undefined;',
    sq_bridge_84: 'return typeof bridge_power !== "undefined" ? bridge_power : undefined;',
  };

  const tail = runnerExprByKey[key] || 'return undefined;';
  const fn = new Function(
    'helpers',
    `"use strict";
    const { math, json, max, min, sum, len, round, range, zip, abs, count_runes } = helpers;
    {
      ${jsBody}
      ${tail}
    }`
  );
  return fn(helpers);
}

function formatValue(val: unknown): string {
  if (val === undefined || val === null) return 'nothing yet';
  if (typeof val === 'number') {
    if (Number.isInteger(val)) return String(val);
    return String(Math.round(val * 100) / 100);
  }
  return String(val);
}

function valuesMatch(actual: string, expected: string): boolean {
  if (actual === expected) return true;
  const numA = Number(actual);
  const numE = Number(expected);
  if (!Number.isNaN(numA) && !Number.isNaN(numE)) {
    return Math.abs(numA - numE) < 0.015;
  }
  return false;
}

function getMissingTokenMessage(token: string, track: CurriculumTrack): string {
  if (token === ';') {
    return `Oops! Your ${track === 'cpp' ? 'C++' : 'Rust'} spell needs a semicolon \`;\` to seal the magic!`;
  }
  if (token === 'mut') {
    return 'Heads up, Ironsmith! Add `mut` (`let mut ...`) so Rust knows that variable is allowed to change!';
  }
  if (token === '&rune' || token === '&i32') {
    return 'Remember the Law of Borrowing! Add `&` so your spell lends a safe reference without losing ownership!';
  }
  if (token === 'int&') {
    return 'Knight’s tip: keep `int&` in the parameter so your C++ function upgrades the real sword by reference!';
  }
  if (token === 'for') {
    return 'Use a `for` loop for this trial so the magic repeats automatically!';
  }
  if (token === 'return') {
    return 'Don’t forget `return` inside your function so the magic answer flies out to hit the monster!';
  }
  return `Friendly tip: try using \`${token}\` in your spell to unlock full power!`;
}

function translateRuntimeError(rawMsg: string, track: CurriculumTrack): string {
  const notDefined = rawMsg.match(/([a-zA-Z_]\w*) is not defined/);
  if (notDefined) {
    return `Hmm! The name \`${notDefined[1]}\` hasn’t been created yet—check your spelling or quotes around words!`;
  }
  if (rawMsg.includes('Unexpected token')) {
    if (track === 'cpp' || track === 'rust') {
      return 'Looks like a bracket `{ }`, parenthesis `( )`, or semicolon `;` is out of place—give your lines a quick peek!';
    }
    return 'A symbol or parenthesis looks slightly crooked! Check that every `(` has a matching `)` and quotes match up.';
  }
  return `Your spell sparked, but fizzled slightly (${rawMsg}). Tap "Ask Pet for a Hint" for a friendly clue!`;
}
