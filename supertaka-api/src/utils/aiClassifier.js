/**
 * SuperTaka AI Classification
 *
 * Calls Anthropic Claude to:
 * 1. Classify waste type from a description
 * 2. Classify waste from a photo URL
 * 3. Suggest potential buyers / uses
 */

const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages'

const WASTE_TYPES = [
  'agricultural', 'plastic', 'metal', 'ewaste',
  'organic', 'construction', 'textile', 'paper', 'glass', 'chemical', 'other',
]

/**
 * Classify waste from a text description
 * @param {string} description - user's description of the waste
 * @returns {Promise<ClassificationResult>}
 */
export async function classifyWasteFromText(description) {
  const prompt = `You are SuperTaka AI, a waste classification system for Kenya's circular economy.

A user has described their waste as: "${description}"

Classify this waste and respond ONLY with valid JSON matching this exact structure:
{
  "wasteType": "<one of: agricultural|plastic|metal|ewaste|organic|construction|textile|paper|glass|chemical|other>",
  "subCategory": "<specific name, e.g. 'HDPE plastic', 'sugarcane bagasse', 'scrap copper'>",
  "confidence": <integer 0-100>,
  "potentialUses": ["<use 1>", "<use 2>", "<use 3>"],
  "suggestedTitle": "<a clear 6-10 word listing title>",
  "suggestedDescription": "<a helpful 2-3 sentence listing description>",
  "estimatedPriceRangeKES": { "min": <number>, "max": <number>, "unit": "per_kg|per_tonne|per_litre|per_piece" },
  "buyerTypes": ["<type of buyer who would want this, e.g. 'recycling plant', 'biogas producer'>"]
}

Only return the JSON object. No other text.`

  return callClaudeAPI(prompt, null)
}

/**
 * Classify waste from a photo URL
 * @param {string} photoUrl - Cloudinary URL of the uploaded photo
 * @param {string} [hint] - optional text hint from the user
 * @returns {Promise<ClassificationResult>}
 */
export async function classifyWasteFromPhoto(photoUrl, hint = '') {
  const prompt = `You are SuperTaka AI, a waste classification system for Kenya's circular economy.

Analyze this image of waste material${hint ? ` (user says: "${hint}")` : ''}.

Respond ONLY with valid JSON matching this exact structure:
{
  "wasteType": "<one of: agricultural|plastic|metal|ewaste|organic|construction|textile|paper|glass|chemical|other>",
  "subCategory": "<specific name, e.g. 'HDPE plastic', 'sugarcane bagasse', 'scrap copper'>",
  "confidence": <integer 0-100>,
  "potentialUses": ["<use 1>", "<use 2>", "<use 3>"],
  "suggestedTitle": "<a clear 6-10 word listing title>",
  "suggestedDescription": "<a helpful 2-3 sentence listing description>",
  "estimatedPriceRangeKES": { "min": <number>, "max": <number>, "unit": "per_kg|per_tonne|per_litre|per_piece" },
  "buyerTypes": ["<type of buyer who would want this>"],
  "qualityNotes": "<brief note on visible quality/condition>"
}

Only return the JSON object. No other text.`

  return callClaudeAPI(prompt, photoUrl)
}

/**
 * Internal: call Anthropic API
 */
async function callClaudeAPI(prompt, imageUrl) {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey || apiKey.includes('your-key')) {
      console.warn('⚠️  ANTHROPIC_API_KEY not set — returning mock classification')
      return mockClassification()
    }

    // Build message content
    const content = []

    if (imageUrl) {
      content.push({
        type: 'image',
        source: { type: 'url', url: imageUrl },
      })
    }

    content.push({ type: 'text', text: prompt })

    const response = await fetch(ANTHROPIC_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 800,
        messages: [{ role: 'user', content }],
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      throw new Error(`Claude API error ${response.status}: ${err}`)
    }

    const data = await response.json()
    const text = data.content?.[0]?.text || ''

    // Strip any accidental markdown fences
    const clean = text.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(clean)

    // Validate wasteType is one of our enum values
    if (!WASTE_TYPES.includes(parsed.wasteType)) {
      parsed.wasteType = 'other'
    }

    return { success: true, ...parsed }
  } catch (err) {
    console.error('AI classification error:', err.message)
    return { success: false, error: err.message, ...mockClassification() }
  }
}

// Fallback when API key not configured (dev mode)
function mockClassification() {
  return {
    wasteType: 'other',
    subCategory: 'Unclassified waste',
    confidence: 0,
    potentialUses: ['Recycling', 'Upcycling', 'Material recovery'],
    suggestedTitle: 'Waste material available',
    suggestedDescription: 'Waste material available for collection. Please add more details.',
    estimatedPriceRangeKES: { min: 0, max: 10, unit: 'per_kg' },
    buyerTypes: ['General recycler'],
  }
}
