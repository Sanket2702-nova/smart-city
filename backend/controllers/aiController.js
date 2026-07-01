// Helper keyword heuristics mapping
const heuristicTriage = (description = '') => {
  const text = description.toLowerCase();
  
  if (text.includes('garbage') || text.includes('trash') || text.includes('dump') || text.includes('clean') || text.includes('waste')) {
    return { category: 'garbage', priority: 'medium', confidence: 0.92 };
  }
  if (text.includes('pothole') || text.includes('road') || text.includes('leak') || text.includes('crack') || text.includes('highway')) {
    const isHigh = text.includes('accident') || text.includes('dangerous') || text.includes('broke');
    return { category: 'road', priority: isHigh ? 'high' : 'medium', confidence: 0.88 };
  }
  if (text.includes('water') || text.includes('leakage') || text.includes('pipe') || text.includes('flood') || text.includes('drain')) {
    const isCritical = text.includes('flooding') || text.includes('burst');
    return { category: 'water', priority: isCritical ? 'critical' : 'high', confidence: 0.90 };
  }
  if (text.includes('light') || text.includes('dark') || text.includes('bulb') || text.includes('streetlight')) {
    return { category: 'light', priority: 'medium', confidence: 0.85 };
  }
  if (text.includes('traffic') || text.includes('signal') || text.includes('jam') || text.includes('car')) {
    return { category: 'traffic', priority: 'medium', confidence: 0.87 };
  }
  if (text.includes('park') || text.includes('illegal') || text.includes('vehicle') || text.includes('blocking')) {
    return { category: 'parking', priority: 'low', confidence: 0.80 };
  }
  if (text.includes('toilet') || text.includes('smell') || text.includes('washroom') || text.includes('dirty')) {
    return { category: 'toilet', priority: 'low', confidence: 0.83 };
  }
  if (text.includes('sewage') || text.includes('drainage') || text.includes('gutters') || text.includes('gutter')) {
    return { category: 'sewage', priority: 'high', confidence: 0.89 };
  }
  if (text.includes('pollution') || text.includes('smoke') || text.includes('chemical') || text.includes('industry')) {
    return { category: 'pollution', priority: 'high', confidence: 0.86 };
  }
  
  return { category: 'others', priority: 'low', confidence: 0.50 };
};

// @desc    Auto triage and categorize issue description
// @route   POST /api/ai/triage
// @access  Private
export const predictTriage = async (req, res) => {
  const { description } = req.body;

  if (!description) {
    return res.status(400).json({ success: false, message: 'Please add a description' });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      console.log('Querying Gemini API for auto-triage...');
      const prompt = `You are a Smart City dispatch assistant. Analyze the following grievance: "${description}".
      Respond with a JSON object containing the fields: "category" (must be one of: "garbage", "water", "road", "light", "traffic", "parking", "toilet", "sewage", "pollution", "others") and "priority" (must be one of: "critical", "high", "medium", "low"). Give only JSON output.`;
      
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });
      
      const data = await response.json();
      const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      
      // Clean markdown response
      const jsonStart = textResponse.indexOf('{');
      const jsonEnd = textResponse.lastIndexOf('}');
      if (jsonStart !== -1 && jsonEnd !== -1) {
        const parsed = JSON.parse(textResponse.substring(jsonStart, jsonEnd + 1));
        return res.json({ success: true, classification: { ...parsed, confidence: 0.95 } });
      }
    } catch (err) {
      console.log('Gemini API call failed, falling back to local heuristics...', err.message);
    }
  }

  // Fallback heuristics
  const localPrediction = heuristicTriage(description);
  return res.json({ success: true, classification: localPrediction });
};

// @desc    Interactive Chatbot query assistant
// @route   POST /api/ai/chatbot
// @access  Private
export const chatbotChat = async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ success: false, message: 'Please add a message' });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const prompt = `You are the Smart City AI Virtual Assistant for Mumbai. Help this user with their question: "${message}". Keep response friendly, structured, and short (under 4 sentences).`;
      
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });
      
      const data = await response.json();
      const aiReply = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return res.json({ success: true, reply: aiReply.trim() });
    } catch (err) {
      console.log('Gemini Chatbot API call failed, falling back to local chat dialog...', err.message);
    }
  }

  // Local Chat Dialogue Responses
  const input = message.toLowerCase();
  let reply = "I am the Smart City AI assistant. I can help you report garbage, water blockages, or potholes, or show SLA response timelines. What would you like to resolve?";

  if (input.includes('pothole') || input.includes('road')) {
    reply = "Pothole complaints are assigned to the Roads & Highway department. The standard SLA resolution time is 48 hours after validation.";
  } else if (input.includes('garbage') || input.includes('trash') || input.includes('smell')) {
    reply = "Sanitation grievances are routed directly to the Ward Waste Officer. Cleanups usually happen within 24 hours of dispatch.";
  } else if (input.includes('water') || input.includes('sewage') || input.includes('drain')) {
    reply = "Water leakage and clogged sewage pipelines receive critical prioritization. Emergency plumbing teams dispatch within 12 hours.";
  } else if (input.includes('emergency') || input.includes('accident') || input.includes('sos')) {
    reply = "If there is an active emergency, please click the SOS button in the emergency panel to alert the Ambulance, Police, or Fire dispatch team immediately.";
  }

  return res.json({ success: true, reply });
};
