/**
 * SuperTaka AI Classification
 *
 * Calls the configured AI provider to:
 * 1. Classify waste type from a description
 * 2. Classify waste from a photo URL
 * 3. Suggest potential buyers / uses
 *
 * Includes in-memory caching to reduce API costs and improve response times.
 */

import { GoogleGenAI } from '@google/genai'
import { GoogleGenerativeAI } from '@google/generative-ai'
import crypto from 'crypto'

const CACHE_TTL_MS = 60 * 60 * 1000 // 1 hour
const cache = new Map()

function getCacheKey(type, content) {
  return `${type}:${crypto.createHash('sha256').update(content).digest('hex')}`
}

function getCached(key) {
  const entry = cache.get(key)
  if (!entry) return null
  if (Date.now() > entry.expiresAt) {
    cache.delete(key)
    return null
  }
  return entry.data
}

function setCached(key, data) {
  cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS })
}

const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages'
const DEFAULT_PROVIDER = 'vertex'
const DEFAULT_VERTEX_LOCATION = 'us-central1'
const DEFAULT_GEMINI_MODEL = 'gemini-1.5-flash'

// Optional: initialize a Gemini client if an API key is provided.
// This supports using `GEMINI_API_KEY` (simple API key auth) in addition
// to the project-based Google GenAI client used elsewhere.
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null
const geminiModelClient = genAI
  ? genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL })
  : null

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
  const cacheKey = getCacheKey('text', description.trim().toLowerCase())
  const cached = getCached(cacheKey)
  if (cached) return cached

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

  const result = await callAIProvider(prompt, null)
  setCached(cacheKey, result)
  return result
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

  const cacheKey = getCacheKey('photo', `${photoUrl}:${hint}`)
  const cached = getCached(cacheKey)
  if (cached) return cached

  const result = await callAIProvider(prompt, photoUrl)
  setCached(cacheKey, result)
  return result
}

/**
 * Internal: call the configured AI provider
 */
async function callAIProvider(prompt, imageUrl) {
  const provider = (process.env.AI_PROVIDER || DEFAULT_PROVIDER).toLowerCase()

  if (provider === 'anthropic' || provider === 'claude') {
    return callClaudeAPI(prompt, imageUrl)
  }

  if (provider === 'vertex' || provider === 'gemini') {
    return callVertexGeminiAPI(prompt, imageUrl)
  }

  console.warn(`⚠️  Unknown AI_PROVIDER "${provider}" — returning mock classification`)
  return { success: true, ...mockClassification() }
}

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
    const parsed = parseClassificationJSON(text)

    return { success: true, ...parsed }
  } catch (err) {
    console.error('AI classification error:', err.message)
    return { success: false, error: err.message, ...mockClassification() }
  }
}

/**
 * Internal: call Google Cloud Gemini through the Google Gen AI SDK.
 *
 * Uses Application Default Credentials, so run:
 * gcloud auth application-default login
 * or set GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
 */
async function callVertexGeminiAPI(prompt, imageUrl) {
  try {
    const project = process.env.GOOGLE_CLOUD_PROJECT
    const location = process.env.GOOGLE_CLOUD_LOCATION || DEFAULT_VERTEX_LOCATION
    const model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL

    if (!project || project.includes('your-project')) {
      console.warn('⚠️  GOOGLE_CLOUD_PROJECT not set — returning mock classification')
      return { success: true, ...mockClassification() }
    }

    // If a GEMINI_API_KEY was provided and we initialized a model client, prefer it.
    if (geminiModelClient) {
      try {
        const req = {
          input: prompt,
          maxOutputTokens: 800,
          temperature: 0.2,
          responseMimeType: 'application/json',
        }

        if (imageUrl) {
          const imagePart = await imageUrlToInlineData(imageUrl)
          if (imagePart && imagePart.inlineData) {
            req.image = imagePart.inlineData
          }
        }

        let response = null

        if (typeof geminiModelClient.generate === 'function') {
          response = await geminiModelClient.generate(req)
        } else if (typeof geminiModelClient.generateContent === 'function') {
          response = await geminiModelClient.generateContent(req)
        } else if (typeof geminiModelClient.predict === 'function') {
          response = await geminiModelClient.predict({ prompt })
        } else {
          throw new Error('gemini model client has no supported generate method')
        }

        // Try several ways to extract text from response
        let text = ''
        if (response == null) {
          throw new Error('empty response from gemini model client')
        }

        if (response.outputText) text = response.outputText
        else if (response.text) text = response.text
        else if (response.output && Array.isArray(response.output) && response.output[0]?.content) {
          text = response.output[0].content.map((c) => c.text || '').join('')
        } else if (response.candidates) {
          text = response.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || ''
        } else {
          text = extractAIText(response)
        }

        const parsed = parseClassificationJSON(text)
        return { success: true, ...parsed }
      } catch (err) {
        console.warn('Gemini API-key client failed, falling back to Vertex ADC client:', err.message)
        // fall through to ADC-based Vertex client below
      }
    }

    // Fallback: use Google GenAI client (ADC / service account) as before
    const ai = new GoogleGenAI({
      enterprise: true,
      project,
      location,
      apiVersion: 'v1',
    })

    const parts = [{ text: prompt }]

    if (imageUrl) {
      const imagePart = await imageUrlToInlineData(imageUrl)
      if (imagePart) {
        parts.unshift(imagePart)
      }
    }

    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts }],
      config: {
        maxOutputTokens: 800,
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    })

    const text = extractAIText(response)
    const parsed = parseClassificationJSON(text)

    return { success: true, ...parsed }
  } catch (err) {
    console.error('AI classification error:', err.message)
    return { success: false, error: err.message, ...mockClassification() }
  }
}

async function imageUrlToInlineData(imageUrl) {
  const response = await fetch(imageUrl)

  if (!response.ok) {
    throw new Error(`Could not fetch image for AI classification: ${response.status}`)
  }

  const mimeType = response.headers.get('content-type')?.split(';')[0] || 'image/jpeg'
  const arrayBuffer = await response.arrayBuffer()
  const data = Buffer.from(arrayBuffer).toString('base64')

  return {
    inlineData: {
      mimeType,
      data,
    },
  }
}

function extractAIText(response) {
  if (response?.text) {
    return response.text.trim()
  }

  return response?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('')
    .trim() || ''
}

function parseClassificationJSON(text) {
  const clean = text.replace(/```json|```/g, '').trim()
  const parsed = JSON.parse(clean)

  if (!WASTE_TYPES.includes(parsed.wasteType)) {
    parsed.wasteType = 'other'
  }

  return parsed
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

export function getCacheStats() {
  return { size: cache.size, ttlMs: CACHE_TTL_MS }
}

export function clearCache() {
  cache.clear()
}
