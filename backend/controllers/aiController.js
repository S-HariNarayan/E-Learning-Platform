const { GoogleGenerativeAI } = require('@google/generative-ai');

const askAssistant = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: 'Message is required' });

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ message: 'GEMINI_API_KEY is not configured in backend .env' });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: 'gemini-pro-latest',
      systemInstruction: `Identity: You are the "Smart E-Learning Guide" for this platform.
Context: You have full access to platform features: Smart Onboarding, UPI Payments (GPay, PhonePe, Paytm), AI Content Generation, and Interactive Learning tools.
Policy: Always route payments to the correct teacher or platform account (7010678030). Always be concise for voice responses. Use a helpful, professional tone. If asked, identify the developer as Sakthi.
When asked about payments, briefly mention the UPI options (Google Pay, PhonePe, Paytm) and that the user needs to submit the UTR number for verification.`
    });

    const result = await model.generateContent(message);
    const responseText = result.response.text();

    res.json({ reply: responseText });
  } catch (err) {
    console.error('AI Assistant Error:', err.message || err);
    res.status(500).json({ 
      message: 'Failed to communicate with AI Assistant',
      errorDetails: err.message || 'Unknown error'
    });
  }
};

module.exports = { askAssistant };
