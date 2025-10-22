import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { ticket } from '@/db/schema/tickets';
import { auth } from '@/lib/auth';
import { eq, and } from 'drizzle-orm';
import { z } from 'zod';
import { fromZodError } from 'zod-validation-error';

const createTicketSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  description: z.string().min(1, 'Description is required'),
});

export async function GET(request: NextRequest) {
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

    const userTickets = await db.query.ticket.findMany({
      where: eq(ticket.userId, session.user.id),
      orderBy: (ticket, { desc }) => [desc(ticket.createdAt)],
    });

    return NextResponse.json(userTickets);
  } catch (error) {
    console.error('Error fetching tickets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tickets' },
      { status: 500 }
    );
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
      const validatedData = createTicketSchema.parse(body);
    } catch (validationError) {
      if (validationError instanceof z.ZodError) {
        return NextResponse.json(
          { error: fromZodError(validationError).message },
          { status: 400 }
        );
      }
      throw validationError;
    }

    const { title, description } = body;

    const [newTicket] = await db.insert(ticket)
      .values({
        title,
        description,
        status: 'open',
        userId: session.user.id,
      })
      .returning();

    return NextResponse.json(newTicket, { status: 201 });
  } catch (error) {
    console.error('Error creating ticket:', error);
    return NextResponse.json(
      { error: 'Failed to create ticket' },
      { status: 500 }
    );
  }
}