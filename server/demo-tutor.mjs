// Demo / fallback educational assistant used ONLY when no GEMINI_API_KEY is
// configured on the server. Every response from here is labelled "demo" by the
// /api/chat endpoint so the UI can show an honest badge.

const SUBJECT_NAMES = [
  'Mathematics',
  'Science',
  'English',
  'Computer Science',
  'General Knowledge',
];

function clean(text) {
  return String(text || '').trim();
}

/* ----------------------------- math helpers ----------------------------- */

// Safe arithmetic evaluator (recursive descent, no eval).
function evaluateExpression(expr) {
  const src = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/\^/g, '^');
  let pos = 0;

  function skip() {
    while (pos < src.length && /\s/.test(src[pos])) pos++;
  }
  function parseExpr() {
    let value = parseTerm();
    for (;;) {
      skip();
      const ch = src[pos];
      if (ch === '+') {
        pos++;
        value += parseTerm();
      } else if (ch === '-') {
        pos++;
        value -= parseTerm();
      } else return value;
    }
  }
  function parseTerm() {
    let value = parseFactor();
    for (;;) {
      skip();
      const ch = src[pos];
      if (ch === '*') {
        pos++;
        value *= parseFactor();
      } else if (ch === '/') {
        pos++;
        const d = parseFactor();
        if (d === 0) throw new Error('division by zero');
        value /= d;
      } else return value;
    }
  }
  function parseFactor() {
    skip();
    let value = parseUnary();
    skip();
    if (src[pos] === '^') {
      pos++;
      value = Math.pow(value, parseFactor());
    }
    return value;
  }
  function parseUnary() {
    skip();
    if (src[pos] === '-') {
      pos++;
      return -parseUnary();
    }
    if (src[pos] === '+') {
      pos++;
      return parseUnary();
    }
    if (src[pos] === '(') {
      pos++;
      const v = parseExpr();
      skip();
      if (src[pos] !== ')') throw new Error('missing )');
      pos++;
      return v;
    }
    const start = pos;
    while (pos < src.length && /[0-9.]/.test(src[pos])) pos++;
    if (start === pos) throw new Error('not a number');
    const num = Number(src.slice(start, pos));
    if (Number.isNaN(num)) throw new Error('bad number');
    return num;
  }

  const result = parseExpr();
  skip();
  if (pos !== src.length) throw new Error('trailing input');
  return result;
}

function fmt(n) {
  if (!Number.isFinite(n)) return String(n);
  const rounded = Math.round(n * 1e10) / 1e10;
  return String(rounded);
}

function tryMath(message) {
  const text = message.toLowerCase();

  // Percentage: "what is 15% of 200" / "15 percent of 200"
  const pct = text.match(/(-?\d+(?:\.\d+)?)\s*(?:%|percent(?:age)?(?:\s+of)?)\s*(?:of\s*)?(-?\d+(?:\.\d+)?)/);
  if (pct && /%|percent/.test(text)) {
    const p = parseFloat(pct[1]);
    const whole = parseFloat(pct[2]);
    const ans = (p / 100) * whole;
    return (
      `Let's work through it step by step:\n\n` +
      `**Step 1 — Understand the question:** We need ${p}% of ${whole}.\n` +
      `**Step 2 — Turn the percent into a decimal:** ${p}% = ${p} ÷ 100 = ${fmt(p / 100)}.\n` +
      `**Step 3 — Multiply:** ${fmt(p / 100)} × ${whole} = **${fmt(ans)}**.\n\n` +
      `**Example:** 50% of 200 is 100, because 50% is the same as one half.\n\n` +
      `**Your turn:** What is ${p}% of ${fmt(whole * 2)}? Try it before checking the pattern yourself.`
    );
  }

  // Simple linear equation: "2x + 3 = 11" or "3x = 12" or "x - 4 = 10"
  const eqStr = text
    .replace(/\s+/g, '')
    .replace(/^(solve|find|calculate|whatis)/, '')
    .replace(/forx:?/, '')
    .replace(/[:?]/g, '');
  const eq = eqStr.match(/^(-?\d*)x([+-]\d+)?=(-?\d+)$/);
  if (eq) {
    const aRaw = eq[1];
    const a = aRaw === '' || aRaw === '+' ? 1 : aRaw === '-' ? -1 : parseFloat(aRaw);
    const b = eq[2] ? parseFloat(eq[2]) : 0;
    const c = parseFloat(eq[3]);
    if (a !== 0) {
      const x = (c - b) / a;
      const step1 = b === 0 ? `The equation is already ${a}x = ${c}.` : `Subtract ${Math.abs(b)} from both sides: ${a}x = ${c} ${b > 0 ? '-' : '+'} ${Math.abs(b)} = ${c - b}.`;
      const step2 = a === 1 ? `So x = **${fmt(x)}**.` : `Divide both sides by ${a}: x = ${fmt(c - b)} ÷ ${a} = **${fmt(x)}**.`;
      return (
        `Let's solve the equation **${message.trim()}** step by step.\n\n` +
        `**Step 1 — Isolate the x term:** ${step1}\n` +
        `**Step 2 — Solve for x:** ${step2}\n\n` +
        `**Check:** Substitute x = ${fmt(x)} back in: ${a}(${fmt(x)}) ${b >= 0 ? '+' : '-'} ${Math.abs(b)} = ${fmt(c)}. It works!\n\n` +
        `**Tip:** Always substitute your answer back into the original equation — it catches mistakes quickly.`
      );
    }
  }

  // Plain arithmetic expression
  const arith = message
    .replace(/[×]/g, '*')
    .replace(/[÷]/g, '/')
    .replace(/\bwhat is\b|\bcalculate\b|\bevaluate\b|\bhow much is\b|\bsolve\b/gi, '')
    .replace(/[?=]/g, '')
    .trim();
  if (/^[\d\s+\-*/^().×÷]+$/.test(arith) && /[\d]/.test(arith) && /[+\-*/^×÷]/.test(arith)) {
    try {
      const value = evaluateExpression(arith);
      return (
        `Let's evaluate **${message.trim()}** using the order of operations (BODMAS):\n\n` +
        `**Step 1 — Brackets first**, then powers (exponents).\n` +
        `**Step 2 — Multiplication and division** from left to right.\n` +
        `**Step 3 — Addition and subtraction** from left to right.\n\n` +
        `Applying that order: ${arith.trim()} = **${fmt(value)}**.\n\n` +
        `**Tip:** Break the expression into smaller parts and write each intermediate result down.\n\n` +
        `**Your turn:** Try a similar expression, like ${arith.trim().replace(/\d+/, (m) => String(Number(m) + 1))}, and check it step by step.`
      );
    } catch {
      // fall through to knowledge base
    }
  }
  return null;
}

/* --------------------------- knowledge base --------------------------- */

const TOPICS = [
  {
    subject: 'Mathematics',
    keys: ['fraction', 'fractions', 'numerator', 'denominator'],
    title: 'Fractions',
    body:
      `**What it is:** A fraction shows equal parts of a whole. In a/b, **a** (numerator) is how many parts we have and **b** (denominator) is how many equal parts make the whole.\n\n` +
      `**Step 1 — Adding or subtracting:** Make the denominators the same, then add or subtract the numerators. Example: 1/2 + 1/3 = 3/6 + 2/6 = 5/6.\n` +
      `**Step 2 — Multiplying:** Multiply numerators together and denominators together. Example: 2/3 × 3/5 = 6/15 = 2/5.\n` +
      `**Step 3 — Dividing:** Multiply by the reciprocal. Example: 2/3 ÷ 4/5 = 2/3 × 5/4 = 10/12 = 5/6.\n` +
      `**Step 4 — Simplifying:** Divide top and bottom by their greatest common factor. 6/8 → 3/4.\n\n` +
      `**Practice:** What is 1/4 + 2/4? Try it before looking back at Step 1.`,
  },
  {
    subject: 'Mathematics',
    keys: ['algebra', 'variable', 'equation', 'simplify'],
    title: 'Algebra basics',
    body:
      `**What it is:** Algebra uses letters (variables) to stand for unknown numbers, and equations state that two expressions are equal.\n\n` +
      `**Step 1 — Understand the goal:** Get the variable alone on one side of the equals sign.\n` +
      `**Step 2 — Undo operations in reverse order:** First undo + and −, then × and ÷.\n` +
      `**Example:** Solve 2x + 5 = 13. Subtract 5 from both sides → 2x = 8. Divide both sides by 2 → x = 4.\n` +
      `**Step 3 — Check:** Put x = 4 back: 2(4) + 5 = 13 ✓.\n\n` +
      `**Practice:** Solve 3x − 4 = 11 on your own, then substitute your answer back to check.`,
  },
  {
    subject: 'Mathematics',
    keys: ['quadratic', 'parabola'],
    title: 'Quadratic equations',
    body:
      `**What it is:** A quadratic equation has the form ax² + bx + c = 0 (a ≠ 0).\n\n` +
      `**Step 1 — Try factoring first:** For x² − 5x + 6 = 0, find two numbers that multiply to 6 and add to −5: −2 and −3. So (x − 2)(x − 3) = 0, giving x = 2 or x = 3.\n` +
      `**Step 2 — Otherwise use the quadratic formula:** x = (−b ± √(b² − 4ac)) / 2a.\n` +
      `**Step 3 — Read the discriminant b² − 4ac:** positive → two real roots, zero → one repeated root, negative → no real roots.\n\n` +
      `**Example:** For x² − 5x + 6, the discriminant is 25 − 24 = 1, so roots are (5 ± 1)/2 = 3 and 2.\n\n` +
      `**Practice:** Try x² − 7x + 10 = 0 by factoring.`,
  },
  {
    subject: 'Mathematics',
    keys: ['pythagoras', 'pythagorean', 'hypotenuse', 'right triangle'],
    title: "Pythagoras' theorem",
    body:
      `**What it is:** In a right-angled triangle, the square of the hypotenuse (the side opposite the right angle) equals the sum of the squares of the other two sides: a² + b² = c².\n\n` +
      `**Step 1 — Label the sides:** c is the hypotenuse; a and b are the two legs.\n` +
      `**Example:** If a = 3 and b = 4, then c² = 9 + 16 = 25, so c = 5.\n` +
      `**Step 2 — Finding a leg:** Rearrange to a² = c² − b². If c = 13 and b = 5, a² = 169 − 25 = 144, so a = 12.\n\n` +
      `**Practice:** A ladder leans against a wall with its foot 6 m from the wall and reaches 8 m up. How long is the ladder? (Hint: 6² + 8² = ?)`,
  },
  {
    subject: 'Mathematics',
    keys: ['percentage', 'percent'],
    title: 'Percentages',
    body:
      `**What it is:** A percent means "out of 100". So 25% = 25/100 = 0.25.\n\n` +
      `**Step 1 — Percent of a number:** Convert the percent to a decimal and multiply. 20% of 150 = 0.20 × 150 = 30.\n` +
      `**Step 2 — Percent change:** (new − old) / old × 100%. From 40 to 50: (50 − 40)/40 × 100 = 25% increase.\n` +
      `**Step 3 — Finding the original:** If 30 is 20% of a number, the number is 30 ÷ 0.20 = 150.\n\n` +
      `**Practice:** A shirt costs 800 and is discounted by 15%. What is the sale price?`,
  },
  {
    subject: 'Science',
    keys: ['photosynthesis', 'chlorophyll', 'chloroplast'],
    title: 'Photosynthesis',
    body:
      `**What it is:** Photosynthesis is how green plants make their own food using sunlight.\n\n` +
      `**Step 1 — Take in reactants:** Leaves absorb carbon dioxide from the air and water from the roots; chlorophyll in chloroplasts captures light energy.\n` +
      `**Step 2 — Convert energy:** Light energy splits water and helps combine carbon dioxide and hydrogen into glucose (sugar).\n` +
      `**Step 3 — Release oxygen:** Oxygen is given off as a by-product.\n\n` +
      `**Word equation:** carbon dioxide + water →(light, chlorophyll)→ glucose + oxygen.\n` +
      `**Why it matters:** It feeds almost every food chain and produces the oxygen we breathe.\n\n` +
      `**Practice:** Explain in your own words why a plant kept in a dark cupboard turns pale and weak.`,
  },
  {
    subject: 'Science',
    keys: ['newton', 'law of motion', 'inertia', 'force', 'mass', 'acceleration'],
    title: "Newton's laws of motion",
    body:
      `**First law (inertia):** An object stays at rest or moves at constant speed in a straight line unless a net force acts on it. Example: you lurch forward when a bus brakes.\n\n` +
      `**Second law:** Force = mass × acceleration (F = ma). Example: pushing a 2 kg cart with 10 N gives a = 10/2 = 5 m/s².\n\n` +
      `**Third law:** For every action there is an equal and opposite reaction. Example: the ground pushes back on your foot as you walk.\n\n` +
      `**How to solve problems:** 1) Draw the object and mark all forces. 2) Add them to find the net force. 3) Use F = ma for the unknown. 4) Check the units (N, kg, m/s²).\n\n` +
      `**Practice:** What net force is needed to accelerate a 5 kg box at 3 m/s²?`,
  },
  {
    subject: 'Science',
    keys: ['cell', 'nucleus', 'mitochondria', 'organelle'],
    title: 'The cell and its organelles',
    body:
      `**What it is:** The cell is the basic unit of life. Cells contain smaller parts called organelles, each with a job.\n\n` +
      `**Key parts:**\n` +
      `- **Nucleus** — stores DNA and controls the cell's activities.\n` +
      `- **Mitochondria** — release energy from food (the "powerhouse").\n` +
      `- **Ribosomes** — build proteins.\n` +
      `- **Cell membrane** — controls what enters and leaves.\n` +
      `- **Chloroplasts** (plant cells only) — carry out photosynthesis.\n\n` +
      `**Plant vs animal:** Plant cells also have a cell wall and a large central vacuole.\n\n` +
      `**Practice:** Name two parts a plant cell has that an animal cell does not.`,
  },
  {
    subject: 'Science',
    keys: ['gravity', 'gravitation'],
    title: 'Gravity',
    body:
      `**What it is:** Gravity is the force of attraction between objects that have mass.\n\n` +
      `**Step 1 — Weight on Earth:** Weight = mass × gravitational acceleration (g ≈ 9.8 m/s²). A 10 kg object weighs about 98 N.\n` +
      `**Step 2 — Why things fall at the same rate:** Ignoring air resistance, all objects near Earth accelerate downward at about 9.8 m/s² regardless of mass.\n` +
      `**Step 3 — Gravity in orbit:** Satellites stay in orbit because they move forward fast enough that their fall curves around Earth.\n\n` +
      `**Practice:** What is the weight of a 5 kg backpack on Earth? (Answer: about 49 N.)`,
  },
  {
    subject: 'Science',
    keys: ['water cycle', 'evaporation', 'condensation', 'precipitation'],
    title: 'The water cycle',
    body:
      `**What it is:** The water cycle is the continuous movement of water through the Earth and atmosphere.\n\n` +
      `**Step 1 — Evaporation:** Sunlight heats liquid water in oceans, lakes and rivers, turning it into vapour that rises.\n` +
      `**Step 2 — Condensation:** Vapour cools high in the atmosphere and forms tiny droplets, which make clouds.\n` +
      `**Step 3 — Precipitation:** Droplets combine and fall as rain, snow or hail.\n` +
      `**Step 4 — Collection:** Water gathers in rivers, lakes and oceans, and soaks into the ground — and the cycle repeats.\n\n` +
      `**Practice:** Which step explains why a cold glass gets droplets on the outside? (Hint: condensation.)`,
  },
  {
    subject: 'English',
    keys: ['tense', 'tenses', 'grammar tense', 'past', 'present', 'future'],
    title: 'English tenses',
    body:
      `**What it is:** Tenses tell you *when* an action happens — past, present or future — and whether it is simple, continuous or perfect.\n\n` +
      `**Simple past:** Subject + verb-ed / irregular form. "She wrote a letter."\n` +
      `**Present continuous:** am/is/are + verb-ing, for actions happening now. "He is reading."\n` +
      `**Present perfect:** have/has + past participle, for past actions with present relevance. "I have finished my homework."\n` +
      `**Future simple:** will + base verb. "We will visit tomorrow."\n\n` +
      `**Example contrast:** "I did my homework" (finished at a past time) vs "I have done my homework" (done, and the result matters now).\n\n` +
      `**Practice:** Change "The class starts at 9" into future tense.`,
  },
  {
    subject: 'English',
    keys: ['active', 'passive', 'voice'],
    title: 'Active and passive voice',
    body:
      `**What it is:** In active voice the subject performs the action; in passive voice the action is done to the subject.\n\n` +
      `**Step 1 — Find subject, verb and object** in the active sentence: "She wrote a letter."\n` +
      `**Step 2 — Move the object to the front:** "A letter ..."\n` +
      `**Step 3 — Use be + past participle of the verb, matching the tense:** "was written".\n` +
      `**Step 4 — Add the agent with "by" if needed:** "A letter was written by her."\n\n` +
      `**When to use passive:** When the doer is unknown or less important ("The window was broken").\n\n` +
      `**Practice:** Turn "The teacher explains the lesson" into passive voice.`,
  },
  {
    subject: 'English',
    keys: ['essay', 'paragraph', 'writing', 'essay writing'],
    title: 'Writing a strong essay',
    body:
      `**Step 1 — Plan:** Write your thesis (your main point) in one sentence, then list 2–3 supporting ideas.\n` +
      `**Step 2 — Structure:**\n` +
      `- **Introduction** — hook + background + thesis.\n` +
      `- **Body paragraphs** — one idea each, with a topic sentence, explanation and example.\n` +
      `- **Conclusion** — restate the thesis in new words and sum up the main points.\n` +
      `**Step 3 — Connect ideas:** Use linking words (however, therefore, for example, in addition).\n` +
      `**Step 4 — Revise:** Check the argument, then grammar and spelling separately.\n\n` +
      `**Example topic sentence:** "Regular reading builds vocabulary." Then explain how and give evidence.\n\n` +
      `**Practice:** Write one topic sentence for the topic "Should schools teach coding?"`,
  },
  {
    subject: 'English',
    keys: ['synonym', 'antonym', 'vocabulary', 'meaning'],
    title: 'Synonyms, antonyms and vocabulary',
    body:
      `**What they are:** Synonyms are words with similar meaning (happy / joyful); antonyms are words with opposite meaning (ancient / modern).\n\n` +
      `**How to learn words faster:**\n` +
      `1. **Context** — read the sentence around the word for clues.\n` +
      `2. **Word parts** — prefixes and suffixes: un- means not, -ful means full of.\n` +
      `3. **Use it** — write your own sentence with the new word.\n` +
      `4. **Connect** — link it to a synonym or antonym you already know.\n\n` +
      `**Example:** "Careful" = care + -ful = full of care; its antonym is "careless".\n\n` +
      `**Practice:** Give an antonym and a synonym for "difficult".`,
  },
  {
    subject: 'Computer Science',
    keys: ['variable', 'variables', 'data type', 'constant'],
    title: 'Variables and data types',
    body:
      `**What it is:** A variable is a named box in memory that stores a value you can reuse and change.\n\n` +
      `**Step 1 — Declare it:** Give it a name and a value. In Python: \`age = 16\`. In JavaScript: \`let age = 16;\`\n` +
      `**Step 2 — Choose a data type:** number (16), string ("hello"), boolean (true/false), list/array.\n` +
      `**Step 3 — Use it:** \`print(age + 1)\` outputs 17.\n\n` +
      `**Good habits:** Use clear names (\`totalScore\`, not \`x\`), and pick \`const\`/constant when a value never changes.\n\n` +
      `**Practice:** Write two variables, one for your name and one for your marks, and add 5 to your marks.`,
  },
  {
    subject: 'Computer Science',
    keys: ['loop', 'loops', 'for loop', 'while loop', 'for', 'while'],
    title: 'Loops and iterations',
    body:
      `**What it is:** A loop repeats a block of code so you do not have to write it many times.\n\n` +
      `**A for loop — when you know how many times:**\n\`\`\`python\nfor i in range(1, 6):\n    print(i)  # prints 1 to 5\n\`\`\`\n` +
      `**A while loop — repeat while a condition is true:**\n\`\`\`python\ncount = 0\nwhile count < 3:\n    print(count)\n    count += 1\n\`\`\`\n` +
      `**Step 1 — Decide what repeats:** the body.\n**Step 2 — Decide when to stop:** the condition or range.\n**Step 3 — Make sure the condition changes**, otherwise the loop never ends.\n\n` +
      `**Practice:** Write a loop that prints the even numbers from 2 to 10.`,
  },
  {
    subject: 'Computer Science',
    keys: ['function', 'functions', 'method', 'return'],
    title: 'Functions',
    body:
      `**What it is:** A function is a reusable block of code with a name. It takes inputs (parameters) and can return a result.\n\n` +
      `**Step 1 — Define it:**\n\`\`\`python\ndef area(length, width):\n    return length * width\n\`\`\`\n` +
      `**Step 2 — Call it:** \`area(5, 3)\` returns 15.\n` +
      `**Step 3 — Understand return:** The function stops at \`return\` and hands back a value; without it, the function returns nothing (\`None\`).\n\n` +
      `**Why functions matter:** Less repeated code, easier testing, clearer structure.\n\n` +
      `**Practice:** Write \`is_even(n)\` that returns True when n is even.`,
  },
  {
    subject: 'Computer Science',
    keys: ['array', 'arrays', 'list', 'index'],
    title: 'Arrays and lists',
    body:
      `**What it is:** An array (list in Python) stores many values under one name, in order.\n\n` +
      `**Step 1 — Create it:** \`marks = [72, 85, 90]\`\n` +
      `**Step 2 — Access by index:** \`marks[0]\` is 72 — indexes start at 0.\n` +
      `**Step 3 — Loop through it:**\n\`\`\`python\nfor m in marks:\n    print(m)\n\`\`\`\n` +
      `**Step 4 — Common operations:** \`marks.append(88)\` adds an item; \`len(marks)\` gives the count; \`max(marks)\` finds the largest.\n\n` +
      `**Practice:** Given \`scores = [10, 20, 30]\`, write a loop that prints the total.`,
  },
  {
    subject: 'Computer Science',
    keys: ['recursion', 'recursive', 'factorial'],
    title: 'Recursion',
    body:
      `**What it is:** Recursion is when a function calls itself to solve a smaller version of the same problem.\n\n` +
      `**Two essential parts:**\n1. **Base case** — when to stop (e.g., \`factorial(0) = 1\`).\n2. **Recursive case** — call itself with a smaller input (e.g., \`n * factorial(n - 1)\`).\n\n` +
      `**Example — factorial:**\n\`\`\`python\ndef factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n\`\`\`\n` +
      `factorial(4) → 4 × factorial(3) → 4 × 3 × 2 × 1 = 24.\n\n` +
      `**Watch out:** Without a base case recursion runs forever (stack overflow).\n\n` +
      `**Practice:** Write the recursive sum of numbers 1..n.`,
  },
  {
    subject: 'Computer Science',
    keys: ['algorithm', 'algorithms', 'binary search', 'complexity', 'big o'],
    title: 'Algorithms and complexity',
    body:
      `**What it is:** An algorithm is a precise, step-by-step procedure to solve a problem.\n\n` +
      `**Example — binary search** on a sorted list:\n1. Look at the middle item.\n2. If it equals the target, done.\n3. If the target is smaller, search the left half; otherwise the right half.\n4. Repeat until found or the range is empty.\n\n` +
      `**Why it is fast:** Each step halves the list, so 1,000,000 items need at most ~20 comparisons — that is **O(log n)**.\n\n` +
      `**Complexity quick guide:**\n- O(1) constant — array access by index\n- O(n) linear — one pass through a list\n- O(log n) — binary search\n- O(n²) — nested loops over the same list\n\n` +
      `**Practice:** Why must the list be sorted before binary search?`,
  },
  {
    subject: 'General Knowledge',
    keys: ['sdg 4', 'sdg4', 'quality education', 'sustainable development goal 4', 'sdg'],
    title: 'SDG 4 — Quality Education',
    body:
      `**What it is:** Sustainable Development Goal 4, adopted by all UN member states in 2015 as part of the 2030 Agenda, calls for **inclusive and equitable quality education and lifelong learning opportunities for all**.\n\n` +
      `**Why it matters:** Education is the foundation for escaping poverty, improving health, achieving gender equality and building peaceful societies.\n\n` +
      `**The problems it targets:**\n` +
      `- **Limited personalized learning support** — large classes make one-to-one help rare.\n` +
      `- **Difficulty understanding subjects** — students need clear, step-by-step explanations.\n` +
      `- **Lack of affordable assistance** — private tutoring is out of reach for many families.\n` +
      `- **Limited self-paced learning** — learners need to study anytime, at their own speed.\n\n` +
      `**How this app helps:** An AI tutor gives 24/7 step-by-step explanations, quizzes personalize practice, and progress tracking encourages independent learning — free and accessible from any browser.`,
  },
  {
    subject: 'General Knowledge',
    keys: ['united nations', 'un ', 'unesco'],
    title: 'United Nations and UNESCO',
    body:
      `**The United Nations (UN)** was founded in 1945 to promote peace, cooperation and development. It has 193 member states.\n\n` +
      `**UNESCO** — the United Nations Educational, Scientific and Cultural Organization — leads global work on education, including monitoring progress on SDG 4 through the Global Education Monitoring Report.\n\n` +
      `**Key education milestone:** In 2015, all UN member states adopted the 17 Sustainable Development Goals, including SDG 4 on Quality Education, to be reached by 2030.\n\n` +
      `**Why it matters for students:** International goals like SDG 4 guide governments and projects (like this capstone app) toward equal access to learning.\n\n` +
      `**Practice:** Explain how a free tutoring app could support Target 4.4 (relevant skills for employment).`,
  },
  {
    subject: 'General Knowledge',
    keys: ['democracy', 'government', 'constitution'],
    title: 'Democracy and government',
    body:
      `**What it is:** Democracy is a system where power belongs to the people, who choose representatives through free and fair elections.\n\n` +
      `**Key features:**\n1. Free, fair and regular elections.\n2. Rule of law — everyone is equal before it.\n3. Protection of fundamental rights and freedoms.\n4. Separation of powers (legislature, executive, judiciary).\n\n` +
      `**Why it matters:** It gives citizens a voice and holds leaders accountable.\n\n` +
      `**Example:** The right to vote and the right to freedom of speech.\n\n` +
      `**Practice:** Name one way citizens can participate beyond voting.`,
  },
];

const GREETING = /^(hi|hello|hey|hiya|good (morning|afternoon|evening)|namaste|greetings)\b/i;
const THANKS = /^(thanks|thank you|thx|great|awesome|ok|okay|got it)\b/i;

function findTopic(message, subject) {
  const lower = message.toLowerCase();
  let best = null;
  let bestScore = 0;
  for (const t of TOPICS) {
    let score = 0;
    for (const k of t.keys) {
      if (lower.includes(k)) score += k.length;
    }
    if (t.subject === subject) score += 1;
    if (score > bestScore) {
      bestScore = score;
      best = t;
    }
  }
  return bestScore >= 3 ? best : null;
}

function extractTopic(message) {
  return message
    .replace(/^(what is|what are|explain|define|how do i|how to|tell me about|help me (understand|with)|teach me|describe)\s+/i, '')
    .replace(/[?.!]+$/, '')
    .trim();
}

export function demoTutor(subject, message) {
  const msg = clean(message);
  const activeSubject = SUBJECT_NAMES.includes(subject) ? subject : 'General Knowledge';

  if (!msg) {
    return 'Ask me any academic question and I will explain it step by step with an example. What topic would you like to start with?';
  }
  if (GREETING.test(msg) && msg.length < 40) {
    return (
      `Hello! I'm your Smart AI Tutor for **${activeSubject}**. I'm running in **Demo Mode** right now (no AI API key is configured), so my answers come from a built-in educational knowledge base.\n\n` +
      `Try asking:\n` +
      `- "Explain fractions step by step"\n` +
      `- "What is 15% of 200?"\n` +
      `- "Explain photosynthesis"\n` +
      `- "How do for loops work?"\n\n` +
      `What would you like to learn today?`
    );
  }
  if (THANKS.test(msg) && msg.length < 40) {
    return `You're welcome! Keep asking questions and testing yourself — that's how understanding grows. What topic shall we look at next?`;
  }

  const mathAnswer = tryMath(msg);
  if (mathAnswer) return mathAnswer;

  const topic = findTopic(msg, activeSubject);
  if (topic) {
    return (
      `${topic.body}\n\n` +
      `\n---\n*Would you like an example or a practice question on **${topic.title}**? Ask me and I'll walk you through it.*`
    );
  }

  const keyTerm = extractTopic(msg) || 'this topic';
  return (
    `Let's break **${keyTerm}** down together in ${activeSubject}. I'm running in **Demo Mode** (no AI API key configured), so I'll give you a study framework and one example; for a fully conversational explanation, add a Gemini API key on the server.\n\n` +
    `**Step 1 — Define it in your own words:** What is "${keyTerm}" about, and where have you seen it in your textbook or notes?\n` +
    `**Step 2 — Break it into parts:** List the 2–3 key terms or rules that make up the concept.\n` +
    `**Step 3 — Learn from an example:** Work through one solved example slowly, noting each step.\n` +
    `**Step 4 — Explain it back:** Try explaining "${keyTerm}" aloud in 2–3 sentences without looking at your notes — gaps in your explanation show what to review.\n` +
    `**Step 5 — Practice:** Solve one problem or write one paragraph on your own, then check your working.\n\n` +
    `**Try a more specific question**, for example: "What is 15% of 200?", "Explain fractions with examples", "What are Newton's laws?", "How do for loops work?", or "Explain SDG 4".\n\n` +
    `What is the part of **${keyTerm}** that confuses you most? Tell me, and we'll start there.`
  );
}
