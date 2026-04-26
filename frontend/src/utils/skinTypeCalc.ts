export type SkinType = 'oily' | 'dry' | 'combination' | 'sensitive' | 'normal';

/**
 * Quiz questions (shared between Register.tsx and RoutineFinder.tsx):
 *
 * Q1 — How does your skin feel 2 hours after cleansing?
 *   0: Tight & Dry  1: Oily all over  2: Oily T-zone only  3: Normal & Balanced
 *
 * Q2 — How does your skin react to new products?
 *   0: Often irritated  1: Rarely reacts  2: Sometimes reacts
 *
 * Q3 — How large are your pores?
 *   0: Very small  1: Medium  2: Visible & Large
 */
export function calcSkinType(answers: Record<number, number>): SkinType {
  const q1 = answers[1];
  const q2 = answers[2];

  if (q1 === 0 && q2 === 0) return 'sensitive';
  if (q1 === 0)              return 'dry';
  if (q1 === 1)              return 'oily';
  if (q1 === 2)              return 'combination';
  return 'normal';
}

export const SKIN_TYPE_LABELS: Record<SkinType, string> = {
  oily:        'Oily',
  dry:         'Dry',
  combination: 'Combination',
  sensitive:   'Sensitive',
  normal:      'Normal',
};

export const SKIN_TYPE_COPY: Record<SkinType, { headline: string; subtext: string }> = {
  oily:        { headline: 'Your skin type: Oily',        subtext: 'Focus on balance, pore care, and lightweight hydration.' },
  dry:         { headline: 'Your skin type: Dry',         subtext: 'Your skin craves deep hydration and barrier support.' },
  combination: { headline: 'Your skin type: Combination', subtext: 'Targeted care for both oily and dry zones.' },
  sensitive:   { headline: 'Your skin type: Sensitive',   subtext: 'Gentle formulas that calm and protect your barrier.' },
  normal:      { headline: 'Your skin type: Normal',      subtext: 'Maintain your healthy balance with targeted actives.' },
};

export const QUIZ_QUESTIONS = [
  {
    id: 1,
    q: 'How does your skin feel 2 hours after cleansing?',
    options: ['Tight & Dry', 'Oily all over', 'Oily T-zone only', 'Normal & Balanced'],
  },
  {
    id: 2,
    q: 'How does your skin react to new products?',
    options: ['Often irritated', 'Rarely reacts', 'Sometimes reacts'],
  },
  {
    id: 3,
    q: 'How large are your pores?',
    options: ['Very small', 'Medium', 'Visible & Large'],
  },
];
