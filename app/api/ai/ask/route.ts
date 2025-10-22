import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { z } from 'zod';
import { fromZodError } from 'zod-validation-error';

const askAISchema = z.object({
  message: z.string().min(1, 'Message is required').max(2000, 'Message is too long'),
  ticketId: z.string().uuid().optional(),
  ticketContext: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    status: z.string().optional(),
  }).optional(),
});

interface AIResponse {
  response: string;
  sources?: string[];
  isTicketRelated?: boolean;
}

const SYSTEM_PROMPT = `You are a helpful AI assistant for a ticketing helpdesk system. Your role is to assist users with:

1. **Ticket Management**: Help users understand ticket statuses, create effective tickets, and navigate the helpdesk process.
2. **Technical Support**: Provide general troubleshooting guidance and common solutions.
3. **Process Guidance**: Explain how the ticketing system works and what users can expect.

**Guidelines:**
- Be concise, helpful, and professional
- For technical issues, provide step-by-step troubleshooting when possible
- If a user's issue requires human intervention, guide them to create or update a ticket
- Never provide specific personal data or make promises about resolution times
- Keep responses under 300 words when possible
- Use markdown formatting for better readability

**Ticket Status Meanings:**
- **Open**: New ticket, waiting for initial review
- **In Progress**: Support team is actively working on it
- **Resolved**: Issue has been addressed, awaiting user confirmation
- **Done**: Ticket is fully completed and closed

**When to suggest creating a ticket:**
- Complex technical issues requiring detailed investigation
- Account-specific problems
- Issues that need human review or access
- When automated solutions don't work

Always prioritize user safety and data privacy. If you're unsure about an answer, admit it and suggest appropriate next steps.`;

async function callAI(userMessage: string, ticketContext?: any): Promise<AIResponse> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('OpenAI API key not configured');
  }

  let contextPrompt = userMessage;

  if (ticketContext) {
    contextPrompt = `User Message: ${userMessage}

Current Ticket Context:
- Title: ${ticketContext.title || 'N/A'}
- Description: ${ticketContext.description || 'N/A'}
- Status: ${ticketContext.status || 'N/A'}

Please consider this ticket context when providing your response.`;
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: SYSTEM_PROMPT,
          },
          {
            role: 'user',
            content: contextPrompt,
          },
        ],
        max_tokens: 500,
        temperature: 0.7,
        top_p: 1,
        frequency_penalty: 0,
        presence_penalty: 0,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('OpenAI API error:', errorData);

      if (response.status === 429) {
        throw new Error('AI service is temporarily unavailable. Please try again in a moment.');
      }

      throw new Error('AI service is currently unavailable. Please try again later.');
    }

    const data = await response.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error('Invalid response from AI service');
    }

    const aiResponse = data.choices[0].message.content;

    return {
      response: aiResponse,
      sources: [],
      isTicketRelated: ticketContext !== undefined,
    };
  } catch (error) {
    console.error('Error calling AI service:', error);

    if (error instanceof Error) {
      throw error;
    }

    throw new Error('Failed to get AI response');
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();

    try {
      const validatedData = askAISchema.parse(body);
    } catch (validationError) {
      if (validationError instanceof z.ZodError) {
        return NextResponse.json(
          { error: fromZodError(validationError).message },
          { status: 400 }
        );
      }
      throw validationError;
    }

    const { message, ticketContext } = body;

    // Log the request for monitoring (without sensitive data)
    console.log('AI request:', {
      userId: session.user.id,
      messageLength: message.length,
      hasTicketContext: !!ticketContext,
      timestamp: new Date().toISOString(),
    });

    try {
      const aiResponse = await callAI(message, ticketContext);

      // Log the response for monitoring
      console.log('AI response:', {
        userId: session.user.id,
        responseLength: aiResponse.response.length,
        isTicketRelated: aiResponse.isTicketRelated,
        timestamp: new Date().toISOString(),
      });

      return NextResponse.json(aiResponse);
    } catch (aiError) {
      console.error('AI service error:', aiError);

      // Return a fallback response
      const fallbackResponse = {
        response: "I'm sorry, I'm having trouble connecting to my AI services right now. Please try again in a moment, or if you need immediate assistance, consider creating a support ticket and our human team will be happy to help you.",
        sources: [],
        isTicketRelated: false,
      };

      return NextResponse.json(fallbackResponse);
    }
  } catch (error) {
    console.error('Error in AI ask API:', error);

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

// Rate limiting middleware (simple in-memory implementation)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(userId: string, limit: number = 10, windowMs: number = 60000): boolean {
  const now = Date.now();
  const userLimit = rateLimitMap.get(userId);

  if (!userLimit || now > userLimit.resetTime) {
    rateLimitMap.set(userId, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (userLimit.count >= limit) {
    return false;
  }

  userLimit.count++;
  return true;
}

// Add rate limiting to the POST handler
export async function POST_WITH_RATE_LIMIT(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  const userId = session.user.id;

  if (!checkRateLimit(userId)) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429 }
    );
  }

  // Call the original POST handler
  return POST(request);
}