const axios = require('axios');

const CHUTES_ENDPOINT = process.env.CHUTES_ENDPOINT;
const CHUTES_AUTH_TOKEN = process.env.CHUTES_AUTH_TOKEN;

function extractText(req) {
  if (req.method === 'POST') {
    if (typeof req.body === 'string') {
      try {
        return JSON.parse(req.body)?.text || null;
      } catch {
        return null;
      }
    }
    if (req.body?.text) {
      return req.body.text;
    }
    const firstMessage = req.body?.messages?.[0]?.content;
    return typeof firstMessage === 'string' ? firstMessage : null;
  }

  return req.query?.text || null;
}

async function chutesHandler(req, res) {
  const text = extractText(req);

  if (!text) {
    return res.status(400).json({
      status: false,
      message: 'Parameter "text" is required.'
    });
  }

  if (!CHUTES_AUTH_TOKEN) {
    return res.status(503).json({
      status: false,
      message: 'CHUTES_AUTH_TOKEN is not configured.'
    });
  }

  const payload = {
    model: 'zai-org/GLM-4.5-Air',
    messages: [
      {
        role: 'user',
        content: text
      }
    ],
    stream: true,
    max_tokens: 1024,
    temperature: 0.7
  };

  try {
    const response = await axios.post(CHUTES_ENDPOINT, payload, {
      headers: {
        Authorization: `Bearer ${CHUTES_AUTH_TOKEN}`,
        'Content-Type': 'application/json'
      },
      responseType: 'stream',
      timeout: 600000
    });

    let buffer = '';
    let result = '';
    let finished = false;
    let eventBuffer = '';

    const finalize = (status = 200, body = null) => {
      if (finished) return;
      finished = true;
      if (status !== 200) {
        return res.status(status).json(body);
      }
      res.json({
        status: true,
        creator: '@riflowsxz',
        result: result.trim() || '🗿'
      });
    };

    response.data.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (line === '') {
          if (!eventBuffer) {
            continue;
          }
          const payloadString = eventBuffer.trim();
          eventBuffer = '';

          if (!payloadString) {
            continue;
          }

          if (payloadString === '[DONE]') {
            finalize();
            return;
          }

          try {
            const json = JSON.parse(payloadString);
            const delta = json?.choices?.[0]?.delta;
            const message = json?.choices?.[0]?.message;
            const content = delta?.content ?? message?.content ?? '';
            const reasoning = delta?.reasoning_content ?? message?.reasoning_content;
            if (content) {
              result += content;
            }
            if (reasoning) {
              result += reasoning;
            }
          } catch {
          }
        } else if (line.startsWith('data:')) {
          eventBuffer += line.slice(5);
        }
      }
    });

    response.data.on('end', () => finalize());
    response.data.on('close', () => finalize());
    response.data.on('error', (error) => {
      finalize(500, {
        status: false,
        message: 'Failed to read streaming response from Chutes AI.',
        error: error.message
      });
    });
  } catch (err) {
    res.status(err?.response?.status || 500).json({
      status: false,
      message: 'Failed to fetch response from Chutes AI.',
      error: err?.response?.data || err.message
    });
  }
}

module.exports = function (app) {
  app.get('/ai/glm-4.5-air', chutesHandler);
  app.post('/ai/glm-4.5-air', chutesHandler);
};
