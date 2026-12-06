import { db } from "@/db";
import {
  lessons,
  modules,
  programs,
  questionGroups,
  questions,
} from "@/db/schema";
import { eq } from "drizzle-orm";

export async function seedSampleMockSet() {
  const existingSample = await db
    .select({ id: programs.id })
    .from(programs)
    .where(eq(programs.slug, "sample-program"))
    .limit(1);

  if (existingSample.length > 0) {
    return { created: false, message: "Sample mock set already exists." };
  }

  // Ensure the two V1 accelerator programs exist in draft if not already present
  const existingPrograms = await db
    .select({ slug: programs.slug })
    .from(programs);
  const existingSlugs = new Set(existingPrograms.map((p) => p.slug));

  if (!existingSlugs.has("english-matric-accelerator")) {
    const [engProgram] = await db
      .insert(programs)
      .values({
        slug: "english-matric-accelerator",
        title: "English Matric Accelerator",
        description:
          "Structured preparation for the English UEE paper across 2015–2018.",
        status: "draft",
        isSample: false,
        order: 0,
      })
      .returning();

    await db.insert(modules).values(
      [2015, 2016, 2017, 2018].map((year, idx) => ({
        programId: engProgram.id,
        year,
        title: `${year} UEE English`,
        order: idx + 1,
        status: "draft" as const,
      })),
    );
  }

  if (!existingSlugs.has("aptitude-sat-matric-accelerator")) {
    const [satProgram] = await db
      .insert(programs)
      .values({
        slug: "aptitude-sat-matric-accelerator",
        title: "Aptitude (SAT) Matric Accelerator",
        description:
          "Verbal and quantitative reasoning practice from 2015–2018 UEE Aptitude papers.",
        status: "draft",
        isSample: false,
        order: 1,
      })
      .returning();

    await db.insert(modules).values(
      [2015, 2016, 2017, 2018].map((year, idx) => ({
        programId: satProgram.id,
        year,
        title: `${year} UEE Aptitude`,
        order: idx + 1,
        status: "draft" as const,
      })),
    );
  }

  // Create Sample program with 2 test modules (Section 5.1)
  const [sampleProgram] = await db
    .insert(programs)
    .values({
      slug: "sample-program",
      title: "Sample program",
      description:
        "Internal mock question set proving passages, tables, LaTeX maths, analogies, and module locking.",
      status: "draft",
      isSample: true,
      order: 2,
    })
    .returning();

  const [mod1, mod2] = await db
    .insert(modules)
    .values([
      {
        programId: sampleProgram.id,
        year: 2015,
        title: "Module 1 · English",
        order: 1,
        status: "draft",
      },
      {
        programId: sampleProgram.id,
        year: 2016,
        title: "Module 2 · Aptitude",
        order: 2,
        status: "draft",
      },
    ])
    .returning();

  // Module 1 lessons (2 practice + 1 quiz)
  const [m1Lesson1, m1Lesson2, m1Quiz] = await db
    .insert(lessons)
    .values([
      {
        moduleId: mod1.id,
        title: "Grammar & usage",
        topic: "Grammar",
        type: "practice",
        order: 1,
      },
      {
        moduleId: mod1.id,
        title: "Reading comprehension",
        topic: "Reading",
        type: "practice",
        order: 2,
      },
      {
        moduleId: mod1.id,
        title: "English module quiz",
        topic: "Mixed English",
        type: "quiz",
        order: 3,
      },
    ])
    .returning();

  // Module 2 lessons (2 practice + 1 quiz)
  const [m2Lesson1, m2Lesson2, m2Quiz] = await db
    .insert(lessons)
    .values([
      {
        moduleId: mod2.id,
        title: "Quantitative reasoning",
        topic: "Maths",
        type: "practice",
        order: 1,
      },
      {
        moduleId: mod2.id,
        title: "Data tables & analogies",
        topic: "Data & Verbal",
        type: "practice",
        order: 2,
      },
      {
        moduleId: mod2.id,
        title: "Aptitude module quiz",
        topic: "Mixed Aptitude",
        type: "quiz",
        order: 3,
      },
    ])
    .returning();

  // Shared reading passage group (3 numbered paragraphs)
  const [readingGroup] = await db
    .insert(questionGroups)
    .values({
      moduleId: mod1.id,
      lessonId: m1Lesson2.id,
      stimulusMd: `:::passage{numbered}
Urban trees do far more than decorate city streets. Their broad canopies intercept sunlight before it reaches dark asphalt, lowering afternoon street temperatures by several degrees and cutting the electricity homes need for cooling.

When heavy rain arrives, tree roots and the porous soil around them act like a sponge. Rather than rushing straight into overwhelmed storm drains, rainwater sinks slowly into the ground, which reduces flash flooding and keeps ++sediment++ out of nearby rivers.

Yet planting a sapling is only the first step. Without regular watering during its first three dry seasons and protection from compacted soil, a young street tree rarely survives long enough to deliver these benefits to its neighborhood.
:::`,
    })
    .returning();

  // Shared table group (GFM table + short paragraph)
  const [tableGroup] = await db
    .insert(questionGroups)
    .values({
      moduleId: mod2.id,
      lessonId: m2Lesson2.id,
      stimulusMd: `A community library tracked book loans across four subjects during one semester.

| Subject | Grade 11 Loans | Grade 12 Loans | Total |
| :--- | ---: | ---: | ---: |
| Mathematics | 140 | 220 | 360 |
| English | 180 | 170 | 350 |
| Physics | 95 | 145 | 240 |
| History | 110 | 90 | 200 |`,
    })
    .returning();

  await db.insert(questions).values([
    // Module 1 - Lesson 1: Grammar & usage (includes Sample 05 from README & screenshots)
    {
      moduleId: mod1.id,
      lessonId: m1Lesson1.id,
      sourceLabel: "Sample",
      sourceNumber: 5,
      topic: "Grammar",
      difficulty: "foundational",
      bodyMd: "Neither of the boys _____ ready.",
      options: [
        { id: "a", text_md: "are" },
        { id: "b", text_md: "is" },
        { id: "c", text_md: "were" },
        { id: "d", text_md: "be" },
      ],
      correctOptionId: "b",
      explanationMd: `**Answer:** B. *is*

**Step by step**

Start by finding the real subject of the sentence. It is "Neither of the boys", and the word that matters is *neither*, not "boys". The phrase "of the boys" only tells us which group we are talking about; it does not change the subject.

Next, decide whether *neither* is singular or plural. *Neither* means "not one and not the other", so it points to one person at a time. That makes it singular.

A singular subject needs a singular verb. The singular present form of *to be* is *is*, so the sentence reads "Neither of the boys is ready."

**Concept**

Subject–verb agreement means the verb must match its subject in number. Words such as *each, either, neither, one,* and *everyone* are singular even when a plural noun follows them. The common trap is matching the verb to the nearest noun ("boys") instead of the true subject ("neither").

**Why the other choices are wrong**

- **A. are** is a plural verb, so it would only fit a plural subject. It is tempting because "boys" sits right before the blank.
- **C. were** is a past-tense form that normally goes with plural subjects, and nothing in the sentence points to the past.
- **D. be** is not a correct verb form here; "Neither of the boys be ready" is not standard English.`,
      status: "needs_review",
      order: 1,
    },
    {
      moduleId: mod1.id,
      lessonId: m1Lesson1.id,
      sourceLabel: "Sample",
      sourceNumber: 1,
      topic: "Grammar",
      difficulty: "foundational",
      bodyMd: `Read the two sentences carefully before choosing the best connector.

She studied every past paper from 2015 to 2018. _____ she felt calm on exam morning.`,
      options: [
        { id: "a", text_md: "However," },
        { id: "b", text_md: "Consequently," },
        { id: "c", text_md: "Otherwise," },
        { id: "d", text_md: "Meanwhile," },
      ],
      correctOptionId: "b",
      explanationMd: `**Answer:** B. *Consequently,*

**Step by step**

First, check how the two sentences are related. The first sentence describes hard preparation, and the second describes feeling calm as a result of that preparation.

Next, look for a transition word that signals cause and effect. *Consequently* means "as a result", which fits the connection between steady practice and exam confidence cleanly.

**Concept**

Transition words show the logical relationship between sentences. Cause-and-effect connectors (*therefore, consequently, as a result*) link an action to its outcome, while contrast connectors (*however, although*) introduce an unexpected turn.

**Why the other choices are wrong**

- **A. However,** signals contrast, which would suggest she felt calm despite not preparing.
- **C. Otherwise,** introduces a negative consequence if something does not happen.
- **D. Meanwhile,** shows two events happening at the same time rather than one causing the other.`,
      status: "draft",
      order: 2,
    },

    // Module 1 - Lesson 2: Reading comprehension (4 questions sharing passage)
    {
      moduleId: mod1.id,
      lessonId: m1Lesson2.id,
      groupId: readingGroup.id,
      sourceLabel: "Sample",
      sourceNumber: 2,
      topic: "Reading",
      difficulty: "foundational",
      bodyMd: "According to paragraph 1, how do urban trees reduce cooling costs?",
      options: [
        { id: "a", text_md: "They block sunlight before it warms dark street surfaces." },
        { id: "b", text_md: "They reflect indoor heat back into the sky." },
        { id: "c", text_md: "They replace electricity cables near houses." },
        { id: "d", text_md: "They absorb cold air during winter nights." },
      ],
      correctOptionId: "a",
      explanationMd: `**Answer:** A. *They block sunlight before it warms dark street surfaces.*

**Step by step**

Go directly to paragraph 1 as the question asks. The second sentence states that tree canopies "intercept sunlight before it reaches dark asphalt, lowering afternoon street temperatures by several degrees".

That cooler air directly lowers the electricity homes use for cooling. Matching those exact words leads straight to choice A.

**Concept**

Detail questions ask about facts stated directly in a named paragraph. Always verify the answer against the specific paragraph mentioned instead of relying on outside background knowledge.

**Why the other choices are wrong**

- **B.** The passage mentions shading outdoor asphalt, not reflecting indoor heat.
- **C.** Trees do not replace electricity cables; they reduce cooling demand.
- **D.** Paragraph 1 discusses afternoon heat and cooling, not winter air.`,
      status: "draft",
      order: 1,
    },
    {
      moduleId: mod1.id,
      lessonId: m1Lesson2.id,
      groupId: readingGroup.id,
      sourceLabel: "Sample",
      sourceNumber: 3,
      topic: "Reading",
      difficulty: "intermediate",
      bodyMd: "What is the main focus of paragraph 2?",
      options: [
        { id: "a", text_md: "How street trees help manage heavy rainfall and runoff" },
        { id: "b", text_md: "Why city drains are built from concrete" },
        { id: "c", text_md: "Which tree species grow fastest near rivers" },
        { id: "d", text_md: "How much money cities spend on repairing pipes" },
      ],
      correctOptionId: "a",
      explanationMd: `**Answer:** A. *How street trees help manage heavy rainfall and runoff*

**Step by step**

Read paragraph 2 from start to finish. It opens with "When heavy rain arrives" and explains that roots and porous soil absorb water like a sponge instead of letting it flood storm drains.

Because every sentence in paragraph 2 explains rainfall absorption and flood reduction, choice A captures the central idea accurately.

**Concept**

Main-idea questions for a single paragraph ask you to summarize what every sentence in that paragraph supports, rather than picking a narrow detail or an unstated topic.

**Why the other choices are wrong**

- **B.** Concrete drains are not discussed in the passage.
- **C.** No specific tree species or growth speeds are named in paragraph 2.
- **D.** Repair costs are never mentioned anywhere in the text.`,
      status: "draft",
      order: 2,
    },
    {
      moduleId: mod1.id,
      lessonId: m1Lesson2.id,
      groupId: readingGroup.id,
      sourceLabel: "Sample",
      sourceNumber: 4,
      topic: "Reading",
      difficulty: "intermediate",
      bodyMd:
        "In paragraph 2, the word ++sediment++ is closest in meaning to:",
      options: [
        { id: "a", text_md: "soil and small solid particles carried by water" },
        { id: "b", text_md: "clean drinking water stored underground" },
        { id: "c", text_md: "wooden branches fallen from tall trees" },
        { id: "d", text_md: "electricity generated near a river" },
      ],
      correctOptionId: "a",
      explanationMd: `**Answer:** A. *soil and small solid particles carried by water*

**Step by step**

Look at the sentence around ++sediment++ in paragraph 2: rainwater "sinks slowly into the ground, which reduces flash flooding and keeps sediment out of nearby rivers."

When rainwater rushes over bare ground into rivers, it carries loose dirt and small particles with it. Slowing the water down keeps that loose material out of the river, matching choice A.

**Concept**

Vocabulary-in-context questions test how a word functions inside its sentence. Even if a word feels unfamiliar, the surrounding cause-and-effect clues usually point directly to its meaning.

**Why the other choices are wrong**

- **B.** Keeping "clean drinking water" out of rivers would be a harm, whereas the paragraph lists benefits.
- **C.** Branches are not absorbed into soil like rainwater runoff.
- **D.** Electricity is mentioned in paragraph 1 for home cooling, not in paragraph 2.`,
      status: "draft",
      order: 3,
    },
    {
      moduleId: mod1.id,
      lessonId: m1Lesson2.id,
      groupId: readingGroup.id,
      sourceLabel: "Sample",
      sourceNumber: 6,
      topic: "Reading",
      difficulty: "intermediate",
      bodyMd:
        "Why does the author say planting a sapling is 'only the first step' in paragraph 3?",
      options: [
        { id: "a", text_md: "Young trees need ongoing care to survive and grow." },
        { id: "b", text_md: "Mature trees must be cut down after three seasons." },
        { id: "c", text_md: "Saplings provide full shade immediately after planting." },
        { id: "d", text_md: "Neighborhoods prefer paved streets over green spaces." },
      ],
      correctOptionId: "a",
      explanationMd: `**Answer:** A. *Young trees need ongoing care to survive and grow.*

**Step by step**

Check the sentence right after "only the first step" in paragraph 3. It explains that without regular watering and soil protection during the first three dry seasons, a young tree rarely survives long enough to help the neighborhood.

So the phrase emphasizes that follow-up care is essential after planting.

**Concept**

Author-purpose questions ask why a writer includes a specific phrase. Look immediately after the quoted phrase for the explanation or example the author uses to justify it.

**Why the other choices are wrong**

- **B.** Three dry seasons is the period requiring watering, not when trees are cut down.
- **C.** Paragraph 3 states saplings need years to grow before delivering benefits.
- **D.** The passage never claims residents prefer pavement over trees.`,
      status: "draft",
      order: 4,
    },

    // Module 1 - Quiz (Analogy + Multi-paragraph statement)
    {
      moduleId: mod1.id,
      lessonId: m1Quiz.id,
      sourceLabel: "Sample",
      sourceNumber: 12,
      topic: "Analogies",
      difficulty: "foundational",
      bodyMd: `Choose the pair that best expresses a relationship similar to the given pair.

:::analogy
Seed : Plant :: Egg : ?
:::`,
      options: [
        { id: "a", text_md: "Bird" },
        { id: "b", text_md: "Nest" },
        { id: "c", text_md: "Feather" },
        { id: "d", text_md: "Shell" },
      ],
      correctOptionId: "a",
      explanationMd: `**Answer:** A. *Bird*

**Step by step**

First, state the relationship between the first pair in a clear sentence: a **seed** grows into a **plant**.

Next, apply the exact same bridge to the second pair: an **egg** develops into a **bird**.

**Concept**

In analogies, always name the exact relationship ("X develops into Y") before looking at the choices. Checking direction and part-of-speech keeps you from picking an object merely associated with the word.

**Why the other choices are wrong**

- **B. Nest** is where an egg is kept, not what an egg grows into.
- **C. Feather** is a covering on a bird, not the adult organism itself.
- **D. Shell** is the outer layer of the egg, not what develops from it.`,
      status: "draft",
      order: 1,
    },
    {
      moduleId: mod1.id,
      lessonId: m1Quiz.id,
      sourceLabel: "Sample",
      sourceNumber: 7,
      topic: "Vocabulary",
      difficulty: "intermediate",
      bodyMd: `Read the short dialogue carefully.

"Did you finish the whole essay before midnight?"
"Barely—I turned in the final draft with only two minutes to spare."

What does the second speaker mean?`,
      options: [
        { id: "a", text_md: "The essay was submitted just before the deadline." },
        { id: "b", text_md: "The essay was handed in two days early." },
        { id: "c", text_md: "The speaker decided not to write the essay." },
        { id: "d", text_md: "The speaker had plenty of extra time left over." },
      ],
      correctOptionId: "a",
      explanationMd: `**Answer:** A. *The essay was submitted just before the deadline.*

**Step by step**

Focus on the key phrases "Barely" and "with only two minutes to spare". Together they mean the speaker finished right before time ran out.

Matching that meaning to the options points directly to choice A.

**Concept**

Idiomatic expressions such as "with minutes to spare" show how close an action came to missing a limit. Reading the surrounding clue ("Barely") confirms the narrow margin.

**Why the other choices are wrong**

- **B.** "Two minutes" is far shorter than two days.
- **C.** "Turned in the final draft" proves the essay was completed and submitted.
- **D.** Having "plenty of extra time" contradicts the word "Barely".`,
      status: "draft",
      order: 2,
    },

    // Module 2 - Lesson 1: Quantitative reasoning (4 LaTeX maths questions including I / II / III)
    {
      moduleId: mod2.id,
      lessonId: m2Lesson1.id,
      sourceLabel: "Sample",
      sourceNumber: 8,
      topic: "Algebra",
      difficulty: "foundational",
      bodyMd: "If $3x - 7 = 14$, what is the value of $2x + 5$?",
      options: [
        { id: "a", text_md: "$14$" },
        { id: "b", text_md: "$19$" },
        { id: "c", text_md: "$21$" },
        { id: "d", text_md: "$12$" },
      ],
      correctOptionId: "b",
      explanationMd: `**Answer:** B. $19$

**Step by step**

1. Start with the given equation and add $7$ to both sides to isolate the $3x$ term:
$$3x - 7 + 7 = 14 + 7 \\implies 3x = 21$$

2. Divide both sides by $3$ to find $x$:
$$x = \\frac{21}{3} = 7$$

3. Substitute $x = 7$ into the target expression $2x + 5$:
$$2(7) + 5 = 14 + 5 = 19$$

**Concept**

Many Aptitude questions ask for an expression like $2x + 5$ rather than $x$ alone. Solve cleanly for $x$ first, then substitute carefully into the requested expression.

**Why the other choices are wrong**

- **A. $14$** comes from computing $2x = 14$ and forgetting to add $5$.
- **C. $21$** is the value of $3x$, not $2x + 5$.
- **D. $12$** comes from adding $7$ and $5$ without multiplying $x$ by $2$.`,
      status: "draft",
      order: 1,
    },
    {
      moduleId: mod2.id,
      lessonId: m2Lesson1.id,
      sourceLabel: "Sample",
      sourceNumber: 9,
      topic: "Algebra",
      difficulty: "intermediate",
      bodyMd: `Solve the quadratic equation below for its positive root:

$$x^2 - 5x - 14 = 0$$`,
      options: [
        { id: "a", text_md: "$x = 2$" },
        { id: "b", text_md: "$x = 5$" },
        { id: "c", text_md: "$x = 7$" },
        { id: "d", text_md: "$x = 14$" },
      ],
      correctOptionId: "c",
      explanationMd: `**Answer:** C. $x = 7$

**Step by step**

1. Factor $x^2 - 5x - 14$ by finding two numbers whose product is $-14$ and whose sum is $-5$. Those numbers are $-7$ and $+2$:
$$(x - 7)(x + 2) = 0$$

2. Set each factor equal to $0$:
$$x = 7 \\quad \\text{or} \\quad x = -2$$

3. Because the question asks for the positive root, choose $x = 7$.

**Concept**

For a monic quadratic $x^2 + bx + c = 0$, look for two integers multiplying to $c$ and adding to $b$. Always re-read whether the question asks for the positive root, negative root, or sum of roots.

**Why the other choices are wrong**

- **A. $x = 2$** flips the sign on $-2$; substituting $2$ gives $4 - 10 - 14 = -20 \\neq 0$.
- **B. $x = 5$** comes from misreading the middle coefficient $-5$.
- **D. $x = 14$** mistakes the constant term for a root.`,
      status: "draft",
      order: 2,
    },
    {
      moduleId: mod2.id,
      lessonId: m2Lesson1.id,
      sourceLabel: "Sample",
      sourceNumber: 10,
      topic: "Number sense",
      difficulty: "advanced",
      bodyMd: `Suppose $n$ is an even integer greater than $2$. Which of the following statements must be true?

I. $n^2$ is divisible by $4$
II. $n + 3$ is odd
III. $\\frac{n}{2}$ is always even`,
      options: [
        { id: "a", text_md: "I only" },
        { id: "b", text_md: "I and II only" },
        { id: "c", text_md: "II and III only" },
        { id: "d", text_md: "I, II, and III" },
      ],
      correctOptionId: "b",
      explanationMd: `**Answer:** B. *I and II only*

**Step by step**

1. Since $n$ is even, write $n = 2k$ for some integer $k$. Test statement I:
$$n^2 = (2k)^2 = 4k^2$$
Because $4k^2$ has a factor of $4$, statement I is always true.

2. Test statement II: adding an odd number ($3$) to an even number ($2k$) gives $2k + 3 = 2(k + 1) + 1$, which is always odd. Statement II is always true.

3. Test statement III with a counterexample: pick $n = 6$ (even and greater than $2$). Then $\\frac{6}{2} = 3$, which is odd, so statement III is not always true.

**Concept**

For "must be true" Roman-numeral problems, one counterexample is enough to eliminate a statement, while writing an even integer as $2k$ proves statements that hold for every case.

**Why the other choices are wrong**

- **A. I only** misses statement II, which also holds for every even integer.
- **C. II and III only** fails because III breaks for $n = 6$ and $n = 10$, while I is always true.
- **D. I, II, and III** incorrectly accepts III without testing a counterexample like $n = 6$.`,
      status: "draft",
      order: 3,
    },
    {
      moduleId: mod2.id,
      lessonId: m2Lesson1.id,
      sourceLabel: "Sample",
      sourceNumber: 11,
      topic: "Fractions & ratios",
      difficulty: "foundational",
      bodyMd: "Simplify the fraction expression $\\frac{3}{4} + \\frac{5}{6}$.",
      options: [
        { id: "a", text_md: "$\\frac{8}{10}$" },
        { id: "b", text_md: "$\\frac{19}{12}$" },
        { id: "c", text_md: "$\\frac{15}{24}$" },
        { id: "d", text_md: "$\\frac{17}{12}$" },
      ],
      correctOptionId: "b",
      explanationMd: `**Answer:** B. $\\frac{19}{12}$

**Step by step**

1. Find the least common denominator of $4$ and $6$, which is $12$.

2. Rewrite each fraction with denominator $12$:
$$\\frac{3}{4} = \\frac{3 \\times 3}{4 \\times 3} = \\frac{9}{12}, \\qquad \\frac{5}{6} = \\frac{5 \\times 2}{6 \\times 2} = \\frac{10}{12}$$

3. Add the numerators while keeping the common denominator:
$$\\frac{9}{12} + \\frac{10}{12} = \\frac{19}{12}$$

**Concept**

Before adding fractions with different denominators, convert both to equivalent fractions sharing the least common denominator, then add only the numerators.

**Why the other choices are wrong**

- **A. $\\frac{8}{10}$** wrongly adds numerators and denominators straight across ($3+5$ over $4+6$).
- **C. $\\frac{15}{24}$** multiplies the two fractions instead of adding them.
- **D. $\\frac{17}{12}$** comes from an arithmetic slip when adding $9 + 10$.`,
      status: "draft",
      order: 4,
    },

    // Module 2 - Lesson 2: Data tables (2 questions) + Analogies
    {
      moduleId: mod2.id,
      lessonId: m2Lesson2.id,
      groupId: tableGroup.id,
      sourceLabel: "Sample",
      sourceNumber: 13,
      topic: "Data interpretation",
      difficulty: "foundational",
      bodyMd:
        "Based on the table, how many more Mathematics books than Physics books were borrowed by Grade 12 students?",
      options: [
        { id: "a", text_md: "45" },
        { id: "b", text_md: "75" },
        { id: "c", text_md: "120" },
        { id: "d", text_md: "125" },
      ],
      correctOptionId: "b",
      explanationMd: `**Answer:** B. *75*

**Step by step**

1. Read the Grade 12 Loans column for Mathematics: $220$ loans.

2. Read the Grade 12 Loans column for Physics: $145$ loans.

3. Subtract to find the difference:
$$220 - 145 = 75$$

**Concept**

When reading a multi-column table, trace both the row (subject) and the column (grade level) carefully before subtracting or comparing values.

**Why the other choices are wrong**

- **A. 45** is the difference between Grade 11 Mathematics ($140$) and Grade 11 Physics ($95$).
- **C. 120** is the difference in Total loans ($360 - 240$) across both grades.
- **D. 125** is a subtraction error for $220 - 145$.`,
      status: "draft",
      order: 1,
    },
    {
      moduleId: mod2.id,
      lessonId: m2Lesson2.id,
      groupId: tableGroup.id,
      sourceLabel: "Sample",
      sourceNumber: 14,
      topic: "Data interpretation",
      difficulty: "intermediate",
      bodyMd:
        "Which subject had the smallest difference between Grade 11 loans and Grade 12 loans?",
      options: [
        { id: "a", text_md: "Mathematics" },
        { id: "b", text_md: "English" },
        { id: "c", text_md: "Physics" },
        { id: "d", text_md: "History" },
      ],
      correctOptionId: "b",
      explanationMd: `**Answer:** B. *English*

**Step by step**

1. Find the absolute difference between Grade 11 and Grade 12 for each subject:
- Mathematics: $|220 - 140| = 80$
- English: $|180 - 170| = 10$
- Physics: $|145 - 95| = 50$
- History: $|110 - 90| = 20$

2. Compare the differences: $10$ is the smallest, which belongs to English.

**Concept**

"Smallest difference" asks for the gap closest to zero regardless of which grade had the larger count, so take the absolute difference for each row before comparing.

**Why the other choices are wrong**

- **A. Mathematics** has the largest gap ($80$), not the smallest.
- **C. Physics** has a difference of $50$, five times larger than English.
- **D. History** has a difference of $20$, which is larger than English's $10$.`,
      status: "draft",
      order: 2,
    },

    // Module 2 - Quiz: 2 more analogies (total 3 analogies across sample program)
    {
      moduleId: mod2.id,
      lessonId: m2Quiz.id,
      sourceLabel: "Sample",
      sourceNumber: 15,
      topic: "Analogies",
      difficulty: "foundational",
      bodyMd: `Select the pair that shares the same relationship as the pair below.

:::analogy
Thermometer : Temperature :: ?
:::`,
      options: [
        { id: "a", text_md: ":::analogy\nCompass : Direction\n:::" },
        { id: "b", text_md: ":::analogy\nClock : Alarm\n:::" },
        { id: "c", text_md: ":::analogy\nDoctor : Hospital\n:::" },
        { id: "d", text_md: ":::analogy\nPencil : Eraser\n:::" },
      ],
      correctOptionId: "a",
      explanationMd: `**Answer:** A. *Compass : Direction*

**Step by step**

First, form the bridge sentence: a **thermometer** is an instrument used to measure **temperature**.

Now test each choice with the same bridge. A **compass** is an instrument used to determine **direction**, which preserves the tool-to-measurement relationship.

**Concept**

Tool-and-function analogies pair an instrument with what it measures or indicates. Make sure the second word names the quantity or property indicated, not just a part or location.

**Why the other choices are wrong**

- **B. Clock : Alarm** pairs a clock with one of its features rather than what it measures (time).
- **C. Doctor : Hospital** is a worker-to-workplace relationship.
- **D. Pencil : Eraser** pairs two separate desk tools rather than an instrument and its target.`,
      status: "draft",
      order: 1,
    },
    {
      moduleId: mod2.id,
      lessonId: m2Quiz.id,
      sourceLabel: "Sample",
      sourceNumber: 16,
      topic: "Analogies",
      difficulty: "intermediate",
      bodyMd: `Complete the analogy below.

:::analogy
Author : Novel :: Architect : ?
:::`,
      options: [
        { id: "a", text_md: "Blueprint" },
        { id: "b", text_md: "Building" },
        { id: "c", text_md: "Brick" },
        { id: "d", text_md: "Hammer" },
      ],
      correctOptionId: "a",
      explanationMd: `**Answer:** A. *Blueprint*

**Step by step**

Look closely at the creator-to-creation relationship: an **author** creates a **novel** (the written design/work of text), whereas a printer produces physical copies.

An **architect** designs a **blueprint** (the plan for a structure), whereas builders construct the physical building. Among the choices, *blueprint* best matches the direct creative output of the architect's desk work.

**Concept**

When two choices look plausible (like *blueprint* and *building*), sharpen your bridge sentence to reflect the exact role of the person named.

**Why the other choices are wrong**

- **B. Building** is physically constructed by engineers and builders following the architect's plan.
- **C. Brick** is a raw material rather than a completed design.
- **D. Hammer** is a construction tool, not the finished output.`,
      status: "draft",
      order: 2,
    },
  ]);

  return {
    created: true,
    message: "Loaded V1 programs and the Sample program mock set.",
  };
}
