import type { CurriculumTrack, PracticeChallenge } from '../types/game';

export interface TokenExplanation {
  token: string;
  title: string;
  meaning: string;
  analogy: string;
  category: 'keyword' | 'symbol' | 'type' | 'function' | 'variable' | 'value';
}

export interface TraceStep {
  lineIndex: number; // 0-indexed into codeExample lines
  explanation: string;
  memoryBoxes: { label: string; value: string }[];
}

export interface BabyStep {
  instruction: string;
  whyItWorks: string;
  checkSubstring: string;
}

export interface ChallengeTutorGuide {
  conceptRecap: string;
  mirrorTitle: string;
  mirrorCode: string;
  mirrorExplanation: string;
  babySteps: BabyStep[];
  runeTiles: string[];
}

/** Dictionary of beginner-friendly explanations for every keyword & symbol across Python, Rust, C++, and AI */
const TOKEN_DICTIONARY: Record<string, Omit<TokenExplanation, 'token'>> = {
  // Assignment & Math
  '=': {
    title: 'The Storage Arrow (=)',
    meaning: 'Takes the value on the RIGHT side and places it inside the named chest on the LEFT side.',
    analogy: 'Like dropping 50 gold coins into a labeled pouch!',
    category: 'symbol',
  },
  '+': {
    title: 'Addition Rune (+)',
    meaning: 'Adds two numbers together (or glues two text strings together!).',
    analogy: 'Pouring two mana potions into one bigger flask.',
    category: 'symbol',
  },
  '*': {
    title: 'Multiplication Star (*)',
    meaning: 'Multiplies two numbers together. Computers use * instead of × so it isn’t confused with the letter x!',
    analogy: 'Cloning a spell’s power multiple times!',
    category: 'symbol',
  },
  '+=': {
    title: 'Add-Into Shortcut (+=)',
    meaning: 'Adds the number on the right directly into the variable on the left (`x += 10` is short for `x = x + 10`).',
    analogy: 'Dropping 10 extra coins straight into an existing coin purse!',
    category: 'symbol',
  },
  ':': {
    title: 'Scroll Door Colon (:)',
    meaning: 'Ends a Python header (`def`, `for`, `if`) and tells Python: "The indented lines below belong inside me!"',
    analogy: 'Unlatching a castle gate before stepping inside.',
    category: 'symbol',
  },
  ';': {
    title: 'Royal Wax Seal (;)',
    meaning: 'Marks the end of a command line in Rust and C++. Without it, the compiler thinks your sentence isn’t finished!',
    analogy: 'Stamping a crimson wax seal at the bottom of a royal decree.',
    category: 'symbol',
  },
  '&': {
    title: 'Borrow / Reference Sigil (&)',
    meaning: 'Lends access to an existing variable without copying or stealing ownership of it!',
    analogy: 'Letting a friend read your spellbook while you keep holding it.',
    category: 'symbol',
  },
  '=>': {
    title: 'Pattern Match Arrow (=>)',
    meaning: 'In Rust `match`, connects a pattern on the left to the answer it produces on the right.',
    analogy: 'A signpost pointing from a key number to its treasure door.',
    category: 'symbol',
  },
  '_': {
    title: 'Catch-All Safety Net (_)',
    meaning: 'In Rust `match`, matches ANY other value that wasn’t listed above so zero cases are forgotten.',
    analogy: 'A royal safety net under a tightrope.',
    category: 'symbol',
  },

  // Python & AI Keywords
  def: {
    title: 'Define Spell Recipe (def)',
    meaning: 'Creates a brand-new reusable function (a named recipe of code you can call anytime!).',
    analogy: 'Writing a new potion recipe into your permanent grimoire.',
    category: 'keyword',
  },
  return: {
    title: 'Send Result Back (return)',
    meaning: 'Hands the final calculated answer back out of a function so your battle spell can use it!',
    analogy: 'Handing the finished enchanted sword across the counter.',
    category: 'keyword',
  },
  for: {
    title: 'Repeat Loop Chant (for)',
    meaning: 'Repeats the block of code inside it once for every number in a range or every item in a list.',
    analogy: 'A drummer striking the war drum on every beat automatically.',
    category: 'keyword',
  },
  in: {
    title: 'Inside / From (in)',
    meaning: 'Picks each item one-by-one out of a collection or `range(...)`.',
    analogy: 'Drawing one rune stone at a time from a velvet bag.',
    category: 'keyword',
  },
  range: {
    title: 'Number Counter (range)',
    meaning: '`range(5)` counts 5 times (`0, 1, 2, 3, 4`). `range(1, 6)` counts from `1` up to `5` (stops right before 6!).',
    analogy: 'Counting stepping stones across a castle moat.',
    category: 'function',
  },
  max: {
    title: 'Pick the Biggest (max)',
    meaning: '`max(0, x)` compares `0` and `x` and returns whichever number is larger—turning negatives into `0`!',
    analogy: 'A sunlit shield that blocks negative numbers at zero.',
    category: 'function',
  },

  // Rust Keywords
  let: {
    title: 'Forge Variable (let)',
    meaning: 'Creates a new named variable in Rust. By default, Rust locks it so bugs cannot accidentally overwrite it!',
    analogy: 'Carving a name onto an iron chest.',
    category: 'keyword',
  },
  mut: {
    title: 'Allow Changes (mut)',
    meaning: 'Short for "mutable" (changeable). Writing `let mut` unlocks a Rust variable so its value can update later!',
    analogy: 'Putting a hinged lid on your iron chest so you can add more gold.',
    category: 'keyword',
  },
  fn: {
    title: 'Rust Function (fn)',
    meaning: 'Declares a reusable spell function in Rust (`fn name(input) -> OutputType`).',
    analogy: 'Blueprint for an ironworking machine.',
    category: 'keyword',
  },
  match: {
    title: 'Branching Oracle (match)',
    meaning: 'Checks a value against a list of patterns and picks the exact matching branch.',
    analogy: 'A castle sorting gate with labeled doors for every crest.',
    category: 'keyword',
  },
  'vec!': {
    title: 'Vector Macro (vec!)',
    meaning: 'Creates a growable list (`Vec`) of items in Rust, like `vec![10, 20, 30]`.',
    analogy: 'Summoning a magical quiver stocked with arrows.',
    category: 'function',
  },

  // C++ Keywords
  int: {
    title: 'Whole Number Type (int)',
    meaning: 'Short for "integer". Tells C++ this variable or function holds whole numbers like `10`, `42`, or `-5`.',
    analogy: 'Labeling a crate "Whole Cannonballs Only!"',
    category: 'type',
  },
  double: {
    title: 'Decimal Number Type (double)',
    meaning: 'Tells C++ this variable can hold decimal fractions like `2.5` or `3.14`.',
    analogy: 'A precision alchemist measuring vial.',
    category: 'type',
  },
  void: {
    title: 'No Return Value (void)',
    meaning: 'Tells C++ a function performs an action (like upgrading a reference sword!) without returning a separate number.',
    analogy: 'A blacksmith who sharpens your blade right in your hand.',
    category: 'type',
  },
  'i++': {
    title: 'Step Up by One (i++)',
    meaning: 'Adds `1` to `i` at the end of each loop turn (`0 -> 1 -> 2 -> 3`). Fun fact: "C++" literally means "C + 1"!',
    analogy: 'Climbing up one stone step on the fortress stair.',
    category: 'symbol',
  },
  vector: {
    title: 'Growable Array (std::vector)',
    meaning: '`vector<int>` is C++’s super-fast list of whole numbers that can grow with `.push_back(...)`.',
    analogy: 'An expandable regiment of armored knights.',
    category: 'type',
  },
  push_back: {
    title: 'Add to End (.push_back)',
    meaning: 'Attaches a brand-new item onto the back end of a C++ `vector`.',
    analogy: 'Adding a new knight to the back of the marching line.',
    category: 'function',
  },
  class: {
    title: 'Object Blueprint (class)',
    meaning: 'Bundles data (like `level` and `sword`) together with actions (`power()`) into one custom Hero type!',
    analogy: 'A royal knight’s charter listing both stats and battle skills.',
    category: 'keyword',
  },
};

/** Extracts clickable educational token explanations from any code snippet! */
export function extractInteractiveTokens(codeExample: string): TokenExplanation[] {
  const found: TokenExplanation[] = [];
  const seen = new Set<string>();

  const candidates = [
    'let',
    'mut',
    'def',
    'fn',
    'return',
    'for',
    'in',
    'range',
    'match',
    '=>',
    'vec!',
    'int',
    'double',
    'void',
    'vector',
    'push_back',
    'class',
    'i++',
    '+=',
    '=',
    '*',
    '+',
    '&',
    ':',
    ';',
    '_',
    'max',
  ];

  for (const key of candidates) {
    if (seen.has(key)) continue;
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = /^[a-zA-Z_]+$/.test(key)
      ? new RegExp(`\\b${escaped}\\b`)
      : new RegExp(escaped);

    if (regex.test(codeExample) && TOKEN_DICTIONARY[key]) {
      seen.add(key);
      found.push({ token: key, ...TOKEN_DICTIONARY[key] });
    }
  }

  if (codeExample.includes('[0]') || codeExample.includes('[1]')) {
    found.push({
      token: '[0]',
      title: 'Zero-Based Slot Index ([0])',
      meaning: 'Computers start counting list slots at 0! So `[0]` grabs the 1st item, `[1]` grabs the 2nd, and `[2]` grabs the 3rd!',
      analogy: 'Ground floor is Floor 0 before you walk up 1 step to Floor 1!',
      category: 'symbol',
    });
  }

  if (codeExample.includes('json.loads')) {
    found.push({
      token: 'json.loads',
      title: 'JSON Scroll Reader (json.loads)',
      meaning: 'Converts a text string formatted as JSON (`\'{"power": 90}\'`) into a real dictionary so you can look up `"power"`.',
      analogy: 'Unsealing an Oracle’s message scroll into labeled compartments.',
      category: 'function',
    });
  }

  return found.slice(0, 6);
}

/** Generates a visual line-by-line execution trace for any Lesson Slide's codeExample! */
export function buildSlideWalkthrough(codeExample: string): TraceStep[] {
  const lines = codeExample
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  const steps: TraceStep[] = [];
  const boxes: Record<string, string> = {};

  lines.forEach((line, idx) => {
    const clean = line.trim();
    if (clean.startsWith('#') || clean.startsWith('//')) {
      steps.push({
        lineIndex: idx,
        explanation: `📖 Note for humans: "${clean.replace(/^(\/\/|#)\s*/, '')}" — the computer skips comments cleanly!`,
        memoryBoxes: Object.entries(boxes).map(([label, value]) => ({ label, value })),
      });
      return;
    }

    // Simple friendly variable assignment trace
    const assign = clean.match(/^(?:let\s+mut\s+|let\s+|int\s+|double\s+)?([a-zA-Z_]\w*)\s*=\s*([^;]+);?$/);
    if (assign) {
      const [, name, expr] = assign;
      let valPreview = expr.trim();
      // Compute simple arithmetic if variables exist in boxes
      if (name === 'total_power') valPreview = '35  (20 + 15)';
      else if (name === 'sparks' && boxes.sparks) valPreview = '35  (20 + 15)';
      else if (name === 'damage' && expr.includes('mana')) valPreview = '90  (45 × 2)';
      else if (name === 'dot') valPreview = '23  (2×4 + 3×5)';
      else if (name === 'first_gem') valPreview = '10  (item at slot 0)';
      else if (name === 'count') valPreview = '3  (number of items)';
      else if (name === 'power' && expr.includes('double_mana')) valPreview = '50  (25 × 2)';
      else if (name === 'dmg') valPreview = '90  (from "power" key)';

      boxes[name] = valPreview;
      steps.push({
        lineIndex: idx,
        explanation: `📦 Stores \`${valPreview}\` inside the memory chest named \`${name}\`!`,
        memoryBoxes: Object.entries(boxes).map(([label, value]) => ({ label, value })),
      });
      return;
    }

    if (clean.startsWith('for ')) {
      boxes['loop turn'] = 'Repeats indented block!';
      steps.push({
        lineIndex: idx,
        explanation: `🔄 Starts a loop! The computer will automatically repeat the lines inside this block for each step.`,
        memoryBoxes: Object.entries(boxes).map(([label, value]) => ({ label, value })),
      });
      return;
    }

    if (clean.startsWith('def ') || clean.startsWith('fn ') || clean.startsWith('void ')) {
      steps.push({
        lineIndex: idx,
        explanation: `📜 Teaches your spellbook a brand-new reusable function recipe!`,
        memoryBoxes: Object.entries(boxes).map(([label, value]) => ({ label, value })),
      });
      return;
    }

    if (clean.includes('+=') || clean.includes('= total +') || clean.includes('= sparks +')) {
      boxes['running total'] = 'Grows each turn!';
      steps.push({
        lineIndex: idx,
        explanation: `➕ Adds the new amount onto the running total inside the chest!`,
        memoryBoxes: Object.entries(boxes).map(([label, value]) => ({ label, value })),
      });
      return;
    }

    steps.push({
      lineIndex: idx,
      explanation: `⚡ Executes \`${clean}\` as the next instruction in the scroll!`,
      memoryBoxes: Object.entries(boxes).map(([label, value]) => ({ label, value })),
    });
  });

  return steps;
}

/**
 * Tailored Zero-Prior-Knowledge Tutor Guides for Challenges, plus an intelligent fallback
 * generator so EVERY SINGLE challenge in the entire game has:
 * 1) Plain-English Concept Recap
 * 2) Side-by-Side Worked Twin Example (different numbers, exact same syntax!)
 * 3) 1-2-3 Baby Steps with live auto-checkmarks
 * 4) Clickable Rune Stones to tap-insert code!
 */
const CUSTOM_CHALLENGE_GUIDES: Record<string, ChallengeTutorGuide> = {
  'py-1-c1': {
    conceptRecap:
      'In Python, `=` puts a number into a named chest. Once two chests hold numbers (`mana` and `boost`), you can add their names together with `+`!',
    mirrorTitle: 'Twin Worked Example (Potion Mixing)',
    mirrorCode: `red_potion = 30\nblue_potion = 15\nmix = red_potion + blue_potion`,
    mirrorExplanation: '`red_potion` holds 30 and `blue_potion` holds 15, so `mix` becomes 45!',
    babySteps: [
      {
        instruction: 'Click at the end of line 3 (`boost = `) and type `25`.',
        whyItWorks: 'This stores the number 25 inside the `boost` chest.',
        checkSubstring: '25',
      },
      {
        instruction: 'Click at the end of line 4 (`spell_damage = `) and type `mana + boost`.',
        whyItWorks: 'Python looks inside `mana` (40) and `boost` (25) and stores `65` in `spell_damage`!',
        checkSubstring: 'mana + boost',
      },
    ],
    runeTiles: ['25', 'mana', ' + ', 'boost'],
  },
  'py-1-c2': {
    conceptRecap:
      'To multiply numbers in code, we use the star symbol `*` (Shift + 8) instead of ×!',
    mirrorTitle: 'Twin Worked Example (Triple Arrows)',
    mirrorCode: `arrows = 10\ndamage = arrows * 3  # Gives 30!`,
    mirrorExplanation: '`arrows * 3` multiplies 10 by 3 to get 30.',
    babySteps: [
      {
        instruction: 'Click at the end of the last line (`star_power = `) and type `orbs * 3`.',
        whyItWorks: '`orbs` holds 12, so `orbs * 3` calculates 36!',
        checkSubstring: 'orbs * 3',
      },
    ],
    runeTiles: ['orbs', ' * ', '3'],
  },
  'py-2-c1': {
    conceptRecap:
      'Inside `for i in range(5):`, any line indented with 4 spaces runs 5 times in a row! Writing `x = x + 10` adds 10 onto `x` each turn.',
    mirrorTitle: 'Twin Worked Example (Charging Shields)',
    mirrorCode: `shields = 0\nfor i in range(5):\n    shields = shields + 10`,
    mirrorExplanation: 'Starts at 0, then adds 10 five times: 10 → 20 → 30 → 40 → 50!',
    babySteps: [
      {
        instruction: 'Keep line 4 indented under `for` and complete it as `wind_power = wind_power + 10`.',
        whyItWorks: 'Each of the 5 turns takes the current `wind_power`, adds `10`, and saves it back!',
        checkSubstring: 'wind_power + 10',
      },
    ],
    runeTiles: ['wind_power', ' + ', '10'],
  },
  'py-2-c2': {
    conceptRecap:
      'In `for n in range(1, 6):`, the loop variable `n` changes automatically each turn: first `1`, then `2`, `3`, `4`, `5`!',
    mirrorTitle: 'Twin Worked Example (Summing Coins 1..4)',
    mirrorCode: `coins = 0\nfor c in range(1, 5):\n    coins = coins + c`,
    mirrorExplanation: 'Adds `c` each loop (`1 + 2 + 3 + 4 = 10`).',
    babySteps: [
      {
        instruction: 'Complete line 3 as `stone_sum = stone_sum + n` (indented by 4 spaces!).',
        whyItWorks: 'Adds the current stone number `n` (`1, 2, 3, 4, 5`) into `stone_sum` to reach `15`!',
        checkSubstring: 'stone_sum + n',
      },
    ],
    runeTiles: ['stone_sum', ' + ', 'n'],
  },
  'rs-1-c1': {
    conceptRecap:
      'In Rust, `let mut` creates a changeable variable, and every command line MUST end with a semicolon `;`!',
    mirrorTitle: 'Twin Worked Example (Forge Armor)',
    mirrorCode: `let mut shield = 20;\nshield = shield + 10;`,
    mirrorExplanation: '`mut` lets `shield` change, and `;` seals both Rust lines!',
    babySteps: [
      {
        instruction: 'Make sure line 2 says `let mut heat = 30;` with `mut` included.',
        whyItWorks: '`mut` unlocks `heat` so Rust permits updating it on the next line.',
        checkSubstring: 'let mut heat',
      },
      {
        instruction: 'On line 3 (`heat = `), type `heat + 25;` (include the semicolon `;`!).',
        whyItWorks: 'Adds 25 to 30 -> 55, and `;` seals the Rust statement!',
        checkSubstring: '25;',
      },
    ],
    runeTiles: ['heat', ' + ', '25', ';'],
  },
  'cpp-1-c1': {
    conceptRecap:
      'In C++, write `int` before new whole-number variables, and stamp a semicolon `;` at the very end of EVERY command line!',
    mirrorTitle: 'Twin Worked Example (C++ Gold Sum)',
    mirrorCode: `int silver = 20;\nint gold = 15;\nint sum = silver + gold;`,
    mirrorExplanation: '`int` declares whole numbers, `+` adds them, and `;` finishes each line!',
    babySteps: [
      {
        instruction: 'Click after `int total = ` on line 4 and type `blade + rune;`',
        whyItWorks: 'Adds `blade` (35) and `rune` (30) to get `65`, sealed with `;`!',
        checkSubstring: 'blade + rune;',
      },
    ],
    runeTiles: ['blade', ' + ', 'rune', ';'],
  },
  'ai-1-c1': {
    conceptRecap:
      'An AI Dot Product just multiplies matching list slots (`[0]` with `[0]`, `[1]` with `[1]`, `[2]` with `[2]`) and adds them together!',
    mirrorTitle: 'Twin Worked Example (2-Slot Dot Product)',
    mirrorCode: `def dot2(a, b):\n    return a[0] * b[0] + a[1] * b[1]`,
    mirrorExplanation: 'Multiplies slot 0s, multiplies slot 1s, and `return` sends back their sum!',
    babySteps: [
      {
        instruction: 'Click at the end of line 3 (right after `+ `) and type `x[2] * w[2]`.',
        whyItWorks: 'Completes the 3rd pair (`slot 2 × slot 2`) so all 3 inputs & weights are combined!',
        checkSubstring: 'x[2] * w[2]',
      },
    ],
    runeTiles: ['x[2]', ' * ', 'w[2]'],
  },
};

/** Returns a complete beginner tutor guide for ANY challenge in Syntaxia! */
export function getTutorGuideForChallenge(
  challenge: PracticeChallenge,
  track: CurriculumTrack
): ChallengeTutorGuide {
  if (CUSTOM_CHALLENGE_GUIDES[challenge.id]) {
    return CUSTOM_CHALLENGE_GUIDES[challenge.id];
  }

  // Smart pedagogical generator from starterCode vs solutionCode diff!
  const solLines = challenge.solutionCode.split('\n');
  const startLines = challenge.starterCode.split('\n');

  let changedSolutionLine = solLines[solLines.length - 1].trim();
  for (let i = 0; i < solLines.length; i++) {
    const sLine = solLines[i]?.trim() || '';
    const stLine = startLines[i]?.trim() || '';
    if (sLine && sLine !== stLine && !sLine.startsWith('#') && !sLine.startsWith('//')) {
      changedSolutionLine = sLine;
      break;
    }
  }

  // Extract helpful tap-to-insert rune tiles from the target line
  const rawTokens =
    changedSolutionLine.match(/[a-zA-Z_]\w*\[\d+\]|[a-zA-Z_]\w*|==|=>|\+=|\*=|[+\-*/=;&()[\]",.0-9]+/g) || [];
  const uniqueTiles = Array.from(new Set(rawTokens)).slice(0, 7);

  // Create a parallel Twin Worked Example (using different variable names/numbers so it teaches the pattern!)
  const mirrorByTrack: Record<CurriculumTrack, { title: string; code: string; exp: string; recap: string }> = {
    python: {
      recap:
        'Python reads top-to-bottom! Keep lines inside `for` or `def` indented with 4 spaces, and use `return` to send answers out of functions.',
      title: 'Twin Python Pattern Scroll',
      code: challenge.solutionCode
        .replace(/\b3\b/g, '4')
        .replace(/\b15\b/g, '20')
        .replace(/\b25\b/g, '30'),
      exp: 'Follow this exact Python structure—swap in the numbers/names requested in your Spell Goal!',
    },
    rust: {
      recap:
        'Rust keeps magic bug-free! Use `let mut` when values change, `&` to borrow safely, `=>` inside `match`, and end statements with `;`.',
      title: 'Twin Ironbound Rust Scroll',
      code: challenge.solutionCode
        .replace(/\b25\b/g, '10')
        .replace(/\b50\b/g, '40')
        .replace(/\b15\b/g, '12'),
      exp: 'Notice every semicolon `;` and curly brace `{ }`—mirror this exact Rust pattern!',
    },
    cpp: {
      recap:
        'C++ announces types (`int`, `vector<int>`) up front and seals every statement line with a semicolon `;`!',
      title: 'Twin Knightly C++ Scroll',
      code: challenge.solutionCode
        .replace(/\b35\b/g, '20')
        .replace(/\b40\b/g, '15')
        .replace(/\b15\b/g, '10'),
      exp: 'Keep your types and trailing semicolons `;` sharp just like this knightly scroll!',
    },
    ai: {
      recap:
        'AI magic is just friendly step-by-step Python math & dictionaries! Multiply matching slots, use `max(0, x)` for ReLU, and `json.loads(...)` for JSON scrolls.',
      title: 'Twin Astral AI Scroll',
      code: challenge.solutionCode
        .replace(/\b2\b/g, '3')
        .replace(/\b95\b/g, '80'),
      exp: 'Notice how clean inputs flow into `return`—follow this exact starlight recipe!',
    },
  };

  const m = mirrorByTrack[track];

  return {
    conceptRecap: m.recap,
    mirrorTitle: m.title,
    mirrorCode: m.code,
    mirrorExplanation: m.exp,
    babySteps: [
      {
        instruction: challenge.hints[0] || `Complete theunfinished spell line so it matches: \`${changedSolutionLine}\``,
        whyItWorks: challenge.goalBullet,
        checkSubstring: changedSolutionLine.slice(-Math.min(6, changedSolutionLine.length)),
      },
      ...(challenge.hints[1]
        ? [
            {
              instruction: challenge.hints[1],
              whyItWorks: 'Seals the final test crystal so your spell hits at full power!',
              checkSubstring: changedSolutionLine.slice(0, Math.min(5, changedSolutionLine.length)),
            },
          ]
        : []),
    ],
    runeTiles: uniqueTiles,
  };
}
