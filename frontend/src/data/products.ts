import { CartItem } from '../contexts/CartContext';

export interface Product extends Omit<CartItem, 'quantity'> {
  slug: string;
  description: string;
  longDescription: string;
  rating: number;
  reviews: number;
  ingredients: {name: string;benefit: string;}[];
  howToUse: string[];
  images: string[];
}

const placeholderImages = [
'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80',
'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800&q=80',
'https://images.unsplash.com/photo-1615397323758-1e204f101340?w=800&q=80',
'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80',
'https://images.unsplash.com/photo-1596462502278-27bf85033e5a?w=800&q=80',
'https://images.unsplash.com/photo-1556228720-192a6af4e865?w=800&q=80'];


export const ALL_PRODUCTS: Product[] = [
{
  id: '1',
  slug: 'luminous-hydration-serum',
  name: 'Luminous Hydration Serum',
  price: 85,
  image: placeholderImages[0],
  images: [
  placeholderImages[0],
  placeholderImages[1],
  placeholderImages[2],
  placeholderImages[3]],

  skinType: 'Dry',
  category: 'Serums',
  description: 'Deeply hydrating hyaluronic acid complex with rose extract.',
  longDescription:
  "A deeply replenishing serum that floods the skin with multi-weight hyaluronic acid, locking in moisture for a plump, dewy complexion. Infused with rare Damask rose extract, it soothes irritation and restores the skin's natural lipid barrier. Perfect for dry or dehydrated skin seeking an immediate luminous glow.",
  rating: 4.9,
  reviews: 342,
  maxStock: 10,
  ingredients: [
  { name: 'Hyaluronic Acid', benefit: 'Deep Hydration' },
  { name: 'Damask Rose Extract', benefit: 'Soothing & Calming' },
  { name: 'Vitamin B5', benefit: 'Barrier Repair' }],

  howToUse: [
  'Apply 2-3 drops to clean, damp skin.',
  'Gently press into face and neck until fully absorbed.',
  'Follow with your favorite moisturizer to lock in hydration.',
  'Use morning and night.']

},
{
  id: '2',
  slug: 'botanical-resurfacing-mask',
  name: 'Botanical Resurfacing Mask',
  price: 65,
  image: placeholderImages[1],
  images: [
  placeholderImages[1],
  placeholderImages[2],
  placeholderImages[3],
  placeholderImages[4]],

  skinType: 'Oily',
  category: 'Treatments',
  description: 'Gentle AHA/BHA blend to clarify and refine pores.',
  longDescription:
  'Transform your skin texture in just 10 minutes. This potent yet gentle mask combines fruit-derived AHAs and willow bark BHA to dissolve dead skin cells, unclog pores, and reveal a remarkably smooth, radiant complexion beneath. Formulated with soothing aloe to prevent irritation.',
  rating: 4.8,
  reviews: 218,
  maxStock: 15,
  ingredients: [
  { name: 'Fruit AHAs', benefit: 'Surface Exfoliation' },
  { name: 'Willow Bark BHA', benefit: 'Pore Clarifying' },
  { name: 'Aloe Vera', benefit: 'Soothing' }],

  howToUse: [
  'Apply an even layer to clean, dry skin.',
  'Leave on for 10-15 minutes.',
  'Rinse thoroughly with warm water.',
  'Use 1-2 times per week.']

},
{
  id: '3',
  slug: 'barrier-repair-cream',
  name: 'Barrier Repair Cream',
  price: 95,
  image: placeholderImages[2],
  images: [
  placeholderImages[2],
  placeholderImages[3],
  placeholderImages[4],
  placeholderImages[5]],

  skinType: 'Sensitive',
  category: 'Moisturizers',
  description: 'Rich ceramide cream to soothe and protect delicate skin.',
  longDescription:
  "A cocoon of comfort for stressed, reactive skin. This ultra-rich cream mimics the skin's natural lipid structure using a proprietary blend of ceramides, cholesterol, and fatty acids. It instantly relieves tightness, reduces redness, and builds resilience against environmental aggressors.",
  rating: 5.0,
  reviews: 156,
  maxStock: 5,
  ingredients: [
  { name: 'Ceramide Complex', benefit: 'Barrier Strengthening' },
  { name: 'Colloidal Oatmeal', benefit: 'Redness Reduction' },
  { name: 'Squalane', benefit: 'Weightless Moisture' }],

  howToUse: [
  'Warm a pearl-sized amount between fingertips.',
  'Gently massage into face, neck, and décolletage.',
  'Can be used as a targeted treatment on dry patches.',
  'Use morning and night as the final step in your routine.']

},
{
  id: '4',
  slug: 'antioxidant-essence',
  name: 'Antioxidant Essence',
  price: 55,
  image: placeholderImages[3],
  images: [
  placeholderImages[3],
  placeholderImages[4],
  placeholderImages[5],
  placeholderImages[0]],

  skinType: 'Combination',
  category: 'Treatments',
  description: 'Balancing essence with green tea and niacinamide.',
  longDescription:
  'The essential prep step your routine is missing. This water-light essence delivers a concentrated dose of antioxidants and balancing niacinamide deep into the skin. It regulates sebum production in the T-zone while providing essential hydration to dry areas, creating the perfect canvas for subsequent products.',
  rating: 4.7,
  reviews: 420,
  maxStock: 0,
  ingredients: [
  { name: 'Green Tea Extract', benefit: 'Antioxidant Protection' },
  { name: 'Niacinamide', benefit: 'Tone & Texture' },
  { name: 'Glycerin', benefit: 'Humectant Hydration' }],

  howToUse: [
  'After cleansing, pour a few drops into the palms of your hands.',
  'Press gently into the face and neck.',
  'Allow to fully absorb before applying serums.',
  'Use morning and night.']

},
{
  id: '5',
  slug: 'purifying-gel-cleanser',
  name: 'Purifying Gel Cleanser',
  price: 42,
  image: placeholderImages[4],
  images: [
  placeholderImages[4],
  placeholderImages[5],
  placeholderImages[0],
  placeholderImages[1]],

  skinType: 'Oily',
  category: 'Cleansers',
  description: 'Sulfate-free gel that removes impurities without stripping.',
  longDescription:
  "A refreshing, foaming gel cleanser that deeply purifies pores and removes excess oil, makeup, and daily pollution. Formulated without harsh sulfates, it maintains the skin's delicate pH balance, leaving your face feeling impeccably clean but never tight or dry.",
  rating: 4.6,
  reviews: 189,
  maxStock: 25,
  ingredients: [
  { name: 'Zinc PCA', benefit: 'Sebum Control' },
  { name: 'Centella Asiatica', benefit: 'Calming' },
  { name: 'Amino Acids', benefit: 'Gentle Cleansing' }],

  howToUse: [
  'Massage a small amount onto damp skin.',
  'Work into a gentle lather, focusing on congested areas.',
  'Rinse thoroughly with lukewarm water.',
  'Use morning and night.']

},
{
  id: '6',
  slug: 'restorative-eye-balm',
  name: 'Restorative Eye Balm',
  price: 78,
  image: placeholderImages[5],
  images: [
  placeholderImages[5],
  placeholderImages[0],
  placeholderImages[1],
  placeholderImages[2]],

  skinType: 'Dry',
  category: 'Eye Care',
  description: 'Rich, melting balm targeting fine lines and dark circles.',
  longDescription:
  'An intensive treatment for the delicate eye area. This buttery balm melts upon contact, delivering potent peptides and encapsulated caffeine to visibly firm contours, smooth fine lines, and diminish the appearance of dark circles. The rich texture provides an excellent base for concealer.',
  rating: 4.9,
  reviews: 275,
  maxStock: 8,
  ingredients: [
  { name: 'Peptide Complex', benefit: 'Firming' },
  { name: 'Encapsulated Caffeine', benefit: 'De-puffing' },
  { name: 'Shea Butter', benefit: 'Deep Nourishment' }],

  howToUse: [
  'Take a rice-grain sized amount on your ring finger.',
  'Warm slightly between fingers.',
  'Gently tap along the orbital bone, avoiding direct contact with eyes.',
  'Use morning and night.']

},
{
  id: '7',
  slug: 'mineral-defense-spf-50',
  name: 'Mineral Defense SPF 50',
  price: 58,
  image: placeholderImages[0],
  images: [
  placeholderImages[0],
  placeholderImages[2],
  placeholderImages[4],
  placeholderImages[5]],

  skinType: 'Sensitive',
  category: 'SPF',
  description: 'Sheer, lightweight mineral sunscreen with no white cast.',
  longDescription:
  'Ultimate daily protection without the heavy feel. This 100% mineral sunscreen uses non-nano zinc oxide to shield against UVA/UVB rays, blue light, and pollution. The elegantly sheer formula blends seamlessly into all skin tones without leaving a white cast or greasy residue.',
  rating: 4.8,
  reviews: 512,
  maxStock: 30,
  ingredients: [
  { name: 'Non-Nano Zinc Oxide', benefit: 'Broad Spectrum Protection' },
  { name: 'Antioxidant Blend', benefit: 'Pollution Defense' },
  { name: 'Bisabolol', benefit: 'Soothing' }],

  howToUse: [
  'Apply generously as the final step in your morning routine.',
  'Allow 2-3 minutes to fully set before applying makeup.',
  'Reapply every 2 hours if exposed to direct sunlight.']

},
{
  id: '8',
  slug: 'vitamin-c-glow-drops',
  name: 'Vitamin C Glow Drops',
  price: 88,
  image: placeholderImages[1],
  images: [
  placeholderImages[1],
  placeholderImages[3],
  placeholderImages[5],
  placeholderImages[0]],

  skinType: 'Combination',
  category: 'Serums',
  description: 'Potent 15% Vitamin C serum for unparalleled brightness.',
  longDescription:
  'A highly stable, potent Vitamin C serum that dramatically brightens the complexion and fades the look of dark spots. Formulated with 15% THD Ascorbate (a highly stable, oil-soluble form of Vitamin C), it penetrates deeply to boost collagen production and defend against free radical damage.',
  rating: 4.7,
  reviews: 328,
  maxStock: 12,
  ingredients: [
  { name: '15% THD Ascorbate', benefit: 'Brightening & Firming' },
  { name: 'Vitamin E', benefit: 'Antioxidant Synergy' },
  { name: 'Ferulic Acid', benefit: 'Stability & Protection' }],

  howToUse: [
  'Apply 3-4 drops to clean, dry skin in the morning.',
  'Gently press into face, neck, and chest.',
  'Always follow with SPF during the day.']

},
{
  id: '9',
  slug: 'milky-cleansing-lotion',
  name: 'Milky Cleansing Lotion',
  price: 45,
  image: placeholderImages[2],
  images: [
  placeholderImages[2],
  placeholderImages[1],
  placeholderImages[4],
  placeholderImages[3]],

  skinType: 'Dry',
  category: 'Cleansers',
  description: 'Gentle, non-foaming cleanser that melts away makeup.',
  longDescription:
  'A comforting, creamy cleanser that respects the skin barrier while effectively dissolving makeup, SPF, and daily impurities. Infused with oat milk and sweet almond oil, it leaves the skin feeling soft, supple, and perfectly conditioned—never tight or stripped.',
  rating: 4.9,
  reviews: 145,
  maxStock: 20,
  ingredients: [
  { name: 'Oat Milk', benefit: 'Soothing' },
  { name: 'Sweet Almond Oil', benefit: 'Nourishing Cleanup' },
  { name: 'Glycerin', benefit: 'Hydration' }],

  howToUse: [
  'Massage onto dry or damp skin.',
  'Gently wipe away with a warm, damp cloth or rinse with water.',
  'Use morning and night.']

},
{
  id: '10',
  slug: 'clarifying-night-oil',
  name: 'Clarifying Night Oil',
  price: 72,
  image: placeholderImages[3],
  images: [
  placeholderImages[3],
  placeholderImages[5],
  placeholderImages[1],
  placeholderImages[2]],

  skinType: 'Oily',
  category: 'Treatments',
  description: 'Lightweight facial oil that balances sebum while you sleep.',
  longDescription:
  'An oil for oily skin. This counterintuitive treatment uses dry, non-comedogenic oils like blue tansy and squalane to signal the skin to stop overproducing its own sebum. It clarifies pores, reduces the appearance of blemishes, and leaves you waking up with a balanced, clear complexion.',
  rating: 4.6,
  reviews: 210,
  maxStock: 18,
  ingredients: [
  { name: 'Blue Tansy', benefit: 'Calming & Clarifying' },
  { name: 'Squalane', benefit: 'Weightless Moisture' },
  { name: 'Tea Tree Extract', benefit: 'Blemish Control' }],

  howToUse: [
  'Apply 2-3 drops as the final step in your evening routine.',
  'Warm in palms and press gently into the skin.',
  'Can be mixed with your moisturizer for a lighter application.']

}];


export const getProductBySlug = (slug: string): Product | undefined => {
  return ALL_PRODUCTS.find((p) => p.slug === slug || p.id === slug);
};

export const getRelatedProducts = (
productId: string,
limit: number = 4)
: Product[] => {
  const product = ALL_PRODUCTS.find((p) => p.id === productId);
  if (!product) return ALL_PRODUCTS.slice(0, limit);

  return ALL_PRODUCTS.filter(
    (p) =>
    p.id !== productId && (
    p.category === product.category || p.skinType === product.skinType)
  ).slice(0, limit);
};