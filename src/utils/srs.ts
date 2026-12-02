import { VocabularyItem, ScaffoldingStage } from '../types';

/**
 * Updates a vocabulary item's SRS state and scaffolding stage based on correctness.
 * - If correct: advances scaffolding stage (up to 3) and increases interval.
 * - If incorrect: decreases stage or resets interval (scaffolding support).
 */
export function processAnswer(item: VocabularyItem, isCorrect: boolean, quality: number = 4): VocabularyItem {
  let { stage, interval, repetitions, easeFactor, consecutiveCorrect, totalAttempts, correctAttempts } = item;

  totalAttempts += 1;
  if (isCorrect) {
    correctAttempts += 1;
    consecutiveCorrect += 1;
    
    // Scaffolding progression: 0 -> 1 -> 2 -> 3 as mastery increases
    if (stage < 3 && consecutiveCorrect % 2 === 0) {
      stage = (stage + 1) as ScaffoldingStage;
    }

    // SM-2 Interval Calculation
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetitions += 1;
    
    easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    if (easeFactor < 1.3) easeFactor = 1.3;
  } else {
    consecutiveCorrect = 0;
    stage = Math.max(0, stage - 1) as ScaffoldingStage;
    interval = 1;
    repetitions = 0;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
  }

  const dueDate = Date.now() + interval * 24 * 60 * 60 * 1000;

  return {
    ...item,
    stage,
    interval,
    repetitions,
    easeFactor,
    dueDate,
    consecutiveCorrect,
    totalAttempts,
    correctAttempts,
  };
}

/**
 * Generates cloze deletion on the handwritten definition based on scaffolding stage.
 * Prompt word: e.g. "omstreeks"
 * Definition (to type): e.g. "rond"
 * Stage 0: Full definition shown ("rond")
 * Stage 1: Slight masking ("ron_")
 * Stage 2: More masking ("_on_")
 * Stage 3: Full blank ("____")
 */
export function generateCloze(item: VocabularyItem): {
  promptWord: string;
  sentence: string;
  displayText: string;
  targetAnswer: string;
  hint: string;
  stage: ScaffoldingStage;
} {
  const { word, definition, sentence, stage } = item;

  switch (stage) {
    case 0: // Study full definition
      return {
        promptWord: word,
        sentence,
        displayText: definition,
        targetAnswer: definition,
        hint: `Study the handwritten definition for "${word}"`,
        stage: 0,
      };

    case 1: { // 1 letter missing in definition e.g. "ron_"
      const maskedDef = maskDefinition(definition, 1);
      return {
        promptWord: word,
        sentence,
        displayText: maskedDef,
        targetAnswer: definition,
        hint: `Type definition for "${word}" (Missing letters)`,
        stage: 1,
      };
    }

    case 2: { // More letters missing e.g. "_on_" or half blank
      const maskedDef = maskDefinition(definition, Math.max(2, Math.floor(definition.length / 2)));
      return {
        promptWord: word,
        sentence,
        displayText: maskedDef,
        targetAnswer: definition,
        hint: `Type definition for "${word}" (Active Recall)`,
        stage: 2,
      };
    }

    case 3: { // Full blank e.g. "____"
      const blank = '_'.repeat(Math.max(4, definition.length));
      return {
        promptWord: word,
        sentence,
        displayText: blank,
        targetAnswer: definition,
        hint: `Hard Recall: Type full definition for "${word}"`,
        stage: 3,
      };
    }

    default:
      return {
        promptWord: word,
        sentence,
        displayText: definition,
        targetAnswer: definition,
        hint: word,
        stage: 0,
      };
  }
}

function maskDefinition(def: string, missingCount: number): string {
  if (def.length <= 1) return '_';
  const chars = def.split('');
  let masked = 0;
  for (let i = chars.length - 1; i >= 0 && masked < missingCount; i--) {
    if (chars[i].match(/[a-zA-ZÀ-ÿ]/)) {
      chars[i] = '_';
      masked++;
    }
  }
  return chars.join('');
}
