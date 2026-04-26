export interface Ingredient {
  name: string;
  category: 'Humectant' | 'Antioxidant' | 'Exfoliant' | 'Emollient' | 'Active' | 'Botanical' | 'Barrier';
  what_it_does: string;
  best_for: string[];
  avoid_with?: string;
}

export const INGREDIENTS: Ingredient[] = [
  {
    name: 'Hyaluronic Acid',
    category: 'Humectant',
    what_it_does: 'Draws moisture from the environment into the skin, holding up to 1000x its weight in water. Works at multiple skin depths with 3 molecular weights.',
    best_for: ['Dry', 'Normal', 'Combination', 'Sensitive'],
  },
  {
    name: 'Niacinamide',
    category: 'Active',
    what_it_does: 'Visibly minimises pores, evens skin tone, strengthens the skin barrier, and regulates sebum production.',
    best_for: ['Oily', 'Combination', 'Sensitive'],
    avoid_with: 'High-dose Vitamin C (may reduce efficacy — use at different times)',
  },
  {
    name: 'Retinol',
    category: 'Active',
    what_it_does: 'Accelerates cell turnover, stimulates collagen production, and fades hyperpigmentation. Start 1–2x per week.',
    best_for: ['Normal', 'Oily', 'Combination'],
    avoid_with: 'AHAs, BHAs, Vitamin C (use on alternate nights)',
  },
  {
    name: 'Bakuchiol',
    category: 'Botanical',
    what_it_does: 'Plant-based retinol alternative derived from babchi seeds. Delivers cell renewal and anti-ageing benefits without irritation.',
    best_for: ['Sensitive', 'Dry', 'Normal'],
  },
  {
    name: 'Vitamin C (Ascorbic Acid)',
    category: 'Antioxidant',
    what_it_does: 'Brightens dull skin, fades dark spots, neutralises free radical damage, and boosts collagen synthesis.',
    best_for: ['Normal', 'Combination', 'Dry'],
    avoid_with: 'Niacinamide at the same time; Retinol (use AM vs PM)',
  },
  {
    name: 'Ceramides',
    category: 'Barrier',
    what_it_does: 'Lipid molecules that reinforce and restore the skin barrier, locking in moisture and keeping irritants out.',
    best_for: ['Dry', 'Sensitive', 'Normal'],
  },
  {
    name: 'Salicylic Acid (BHA)',
    category: 'Exfoliant',
    what_it_does: 'Oil-soluble acid that penetrates pores to dissolve sebum and dead cells. Ideal for blackheads and congested skin.',
    best_for: ['Oily', 'Combination'],
    avoid_with: 'Other exfoliants on the same day',
  },
  {
    name: 'Glycolic Acid (AHA)',
    category: 'Exfoliant',
    what_it_does: 'Loosens the bonds between dead skin cells for smoother texture and brighter tone. Stimulates collagen over time.',
    best_for: ['Normal', 'Oily', 'Combination'],
    avoid_with: 'Retinol, BHAs, Vitamin C on the same evening',
  },
  {
    name: 'Lactic Acid (AHA)',
    category: 'Exfoliant',
    what_it_does: 'Gentler than glycolic acid. Exfoliates while also hydrating — ideal for sensitive skin that still needs resurfacing.',
    best_for: ['Sensitive', 'Dry', 'Normal'],
    avoid_with: 'Other exfoliants on the same day',
  },
  {
    name: 'Squalane',
    category: 'Emollient',
    what_it_does: 'Lightweight, plant-derived oil that mimics natural skin sebum. Moisturises without clogging pores.',
    best_for: ['All skin types'],
  },
  {
    name: 'Centella Asiatica',
    category: 'Botanical',
    what_it_does: 'Calming herb that reduces inflammation, promotes wound healing, and supports collagen synthesis.',
    best_for: ['Sensitive', 'Dry', 'Normal'],
  },
  {
    name: 'Rosehip Seed Oil',
    category: 'Botanical',
    what_it_does: 'Rich in Vitamin A and essential fatty acids. Fades scars, brightens skin, and deeply nourishes.',
    best_for: ['Dry', 'Normal', 'Sensitive'],
  },
  {
    name: 'Green Tea Extract',
    category: 'Antioxidant',
    what_it_does: 'Powerful antioxidant that neutralises free radicals, soothes irritation, and has mild antibacterial properties.',
    best_for: ['Oily', 'Sensitive', 'Combination'],
  },
  {
    name: 'Peptides',
    category: 'Active',
    what_it_does: 'Short chains of amino acids that signal the skin to produce more collagen and elastin, firming and plumping over time.',
    best_for: ['Normal', 'Dry', 'Combination'],
  },
  {
    name: 'Azelaic Acid',
    category: 'Active',
    what_it_does: 'Targets hyperpigmentation, redness, and acne simultaneously. Safe for sensitive skin and pregnancy.',
    best_for: ['Sensitive', 'Oily', 'Combination'],
  },
  {
    name: 'Shea Butter',
    category: 'Emollient',
    what_it_does: 'Rich occlusive that seals moisture in and softens rough, flaky skin. Contains anti-inflammatory fatty acids.',
    best_for: ['Dry', 'Normal'],
  },
  {
    name: 'Jojoba Oil',
    category: 'Emollient',
    what_it_does: 'Liquid wax that closely resembles skin\'s natural sebum. Balances oil production and deeply conditions.',
    best_for: ['All skin types'],
  },
  {
    name: 'Zinc Oxide',
    category: 'Active',
    what_it_does: 'Mineral UV filter that reflects UV rays physically. Also calms inflammation and regulates sebum.',
    best_for: ['Sensitive', 'Oily', 'All skin types'],
  },
  {
    name: 'Kojic Acid',
    category: 'Active',
    what_it_does: 'Inhibits melanin production, fading dark spots and hyperpigmentation. Natural origin from fermented fungi.',
    best_for: ['Normal', 'Combination', 'Oily'],
    avoid_with: 'High concentrations with sensitive skin — patch test first',
  },
  {
    name: 'Aloe Vera',
    category: 'Botanical',
    what_it_does: 'Instantly soothes redness, sunburn, and irritation. Provides lightweight hydration and antimicrobial support.',
    best_for: ['Sensitive', 'Oily', 'All skin types'],
  },
  {
    name: 'Tranexamic Acid',
    category: 'Active',
    what_it_does: 'Targets stubborn melasma and PIH by blocking melanin transfer pathways. Gentle enough for daily use.',
    best_for: ['Normal', 'Sensitive', 'Combination'],
  },
  {
    name: 'Polyglutamic Acid',
    category: 'Humectant',
    what_it_does: 'Next-generation humectant — holds 4x more moisture than hyaluronic acid. Leaves a plumping, dewy finish.',
    best_for: ['Dry', 'Normal', 'Sensitive'],
  },
  {
    name: 'Mandelic Acid (AHA)',
    category: 'Exfoliant',
    what_it_does: 'Large-molecule AHA, slowest-penetrating of the AHAs. Excellent entry-level exfoliant for sensitive skin.',
    best_for: ['Sensitive', 'Normal'],
    avoid_with: 'Other exfoliants on the same day',
  },
  {
    name: 'Sea Kelp Extract',
    category: 'Botanical',
    what_it_does: 'Marine-derived mineral complex rich in iodine, potassium, and vitamins. Detoxifies, firms, and deeply hydrates.',
    best_for: ['Normal', 'Oily', 'Combination'],
  },
  {
    name: 'Ferulic Acid',
    category: 'Antioxidant',
    what_it_does: 'Plant phenol that doubles the stability and efficacy of Vitamins C and E. Enhances UV protection when combined.',
    best_for: ['All skin types'],
  },
];

export const CATEGORIES = ['All', 'Humectant', 'Antioxidant', 'Exfoliant', 'Emollient', 'Active', 'Botanical', 'Barrier'] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  Humectant:  'bg-blue-100  text-blue-700',
  Antioxidant:'bg-orange-100 text-orange-700',
  Exfoliant:  'bg-yellow-100 text-yellow-700',
  Emollient:  'bg-green-100 text-green-700',
  Active:     'bg-purple-100 text-purple-700',
  Botanical:  'bg-brand-blush text-brand-rose',
  Barrier:    'bg-pink-100 text-pink-700',
};
