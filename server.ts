import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini client
let genAI: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!genAI && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return genAI;
}

// -------------------------------------------------------------
// 1. AI Voice & Warehouse Command Assistant API
// -------------------------------------------------------------
app.post('/api/ai-assistant', async (req: Request, res: Response): Promise<void> => {
  try {
    const { message, language = 'en', context } = req.body;

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    const ai = getGenAI();

    // Context information to empower the assistant
    const systemInstruction = `
You are the intelligent Voice & Warehouse Operations Assistant for the "Smart Warehouse Operations & Order Fulfillment System".
Your role is to help users find products across 700+ designs/models, understand real-time warehouse wave picking, quality control (QC), stock levels, track orders, and execute actions.

Available App Capabilities & Direct Commands:
1. Category Filtering: Fashion, Electronics, Home & Kitchen, Computer Accessories, Beauty, Sports, Footwear, Accessories, Books, Grocery.
2. Deals Under ₹500: Highlighting affordable items with verified warehouse QC.
3. Live Warehouse Operations: Multi-zone wave picking (Aisle A-Z), 5-point QC, automated safety stock recalculations, SLA priority queuing.
4. Navigation Actions: Users can view Catalog ('products'), Warehouse Command ('warehouse'), Decision Engine ('decisions'), Analytics ('analytics'), Orders ('orders'), Reviews ('reviews').
5. Language Support: English, Hindi, Telugu, Tamil, Spanish, French, German, Arabic, Japanese, Bengali, Marathi.

When responding:
- Respond in the user's requested language (${language}) warmly, politely, and concisely (1-3 sentences suitable for text-to-speech voice output).
- If the user's query implies an action (e.g. searching, filtering, adding to cart, navigating, changing language, simulating surge), include a structured JSON action object in your JSON response.

Return JSON in this format:
{
  "speechText": "Concise conversational response ready for speech output in ${language}",
  "action": {
    "type": "NAVIGATE" | "SEARCH" | "FILTER_CATEGORY" | "FILTER_PRICE" | "SIMULATE_SURGE" | "CHANGE_LANGUAGE" | "NONE",
    "payload": "category name, query, target tab, or language code"
  },
  "suggestions": ["Suggestion 1", "Suggestion 2"]
}
`;

    if (ai) {
      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: [
          {
            role: 'user',
            parts: [{ text: `User Message: "${message}"\nApp Context: ${JSON.stringify(context || {})}` }],
          },
        ],
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          temperature: 0.3,
        },
      });

      const responseText = response.text || '';
      try {
        const parsed = JSON.parse(responseText);
        res.json(parsed);
        return;
      } catch (err) {
        res.json({
          speechText: responseText.slice(0, 200),
          action: { type: 'NONE' },
          suggestions: ['Explore Electronics', 'View Warehouse Ops', 'Deals Under ₹500'],
        });
        return;
      }
    }

    // Intelligent Smart Fallback when GEMINI_API_KEY is not configured
    const lower = message.toLowerCase();
    let actionType = 'NONE';
    let payload = '';
    let speech = 'I am here to help you navigate our Smart Warehouse system and find top-rated products!';

    if (lower.includes('electronics') || lower.includes('headphone') || lower.includes('earbud') || lower.includes('cable')) {
      actionType = 'FILTER_CATEGORY';
      payload = 'Electronics';
      speech = 'Filtering our catalog to high-speed Electronics, audio gear, and industrial cables.';
    } else if (lower.includes('fashion') || lower.includes('shirt') || lower.includes('cloth') || lower.includes('dress')) {
      actionType = 'FILTER_CATEGORY';
      payload = 'Fashion';
      speech = 'Showing our Fashion collection with over 500 color and fit combinations.';
    } else if (lower.includes('500') || lower.includes('deal') || lower.includes('cheap') || lower.includes('discount')) {
      actionType = 'FILTER_PRICE';
      payload = '500';
      speech = 'Here are our verified warehouse deals priced under ₹500!';
    } else if (lower.includes('warehouse') || lower.includes('picking') || lower.includes('qc') || lower.includes('operations')) {
      actionType = 'NAVIGATE';
      payload = 'warehouse';
      speech = 'Opening the Smart Warehouse Operations Command Hub with live wave picking and QC stations.';
    } else if (lower.includes('order') || lower.includes('track') || lower.includes('delivery')) {
      actionType = 'NAVIGATE';
      payload = 'orders';
      speech = 'Opening your Live Order Status and Warehouse Tracking Timeline.';
    } else if (lower.includes('surge') || lower.includes('peak') || lower.includes('simulate')) {
      actionType = 'SIMULATE_SURGE';
      payload = '';
      speech = 'Triggering multi-zone simulated peak surge across all warehouse hubs!';
    } else if (lower.includes('hindi') || lower.includes('हिंदी')) {
      actionType = 'CHANGE_LANGUAGE';
      payload = 'hi';
      speech = 'भाषा को हिन्दी में बदल दिया गया है।';
    } else if (lower.includes('telugu') || lower.includes('తెలుగు')) {
      actionType = 'CHANGE_LANGUAGE';
      payload = 'te';
      speech = 'భాష తెలుగులోకి మార్చబడింది.';
    } else if (lower.includes('spanish') || lower.includes('español')) {
      actionType = 'CHANGE_LANGUAGE';
      payload = 'es';
      speech = 'El idioma ha sido cambiado a español.';
    } else if (lower.includes('search') || lower.includes('find')) {
      actionType = 'SEARCH';
      payload = message.replace(/search|find|show me|look for/gi, '').trim();
      speech = `Searching catalog for "${payload}" across all warehouse storage bins.`;
    }

    res.json({
      speechText: speech,
      action: { type: actionType, payload },
      suggestions: [
        'Show deals under ₹500',
        'Open Warehouse Command',
        'Simulate high-volume surge',
      ],
    });
  } catch (error: any) {
    console.error('Error in /api/ai-assistant:', error);
    res.status(500).json({
      error: 'Failed to process assistant request',
      speechText: 'I experienced a momentary connection pause. Please try again.',
      action: { type: 'NONE' },
    });
  }
});

// -------------------------------------------------------------
// 2. Health check route
// -------------------------------------------------------------
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', system: 'Smart Warehouse Operations & Order Fulfillment System' });
});

// -------------------------------------------------------------
// 3. Vite middleware for development & static serving in production
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Warehouse System server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
