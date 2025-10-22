import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { TicketClient } from "@/components/ticket-client";
import { SectionCards } from "@/components/section-cards";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

async function getTickets() {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/tickets`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error('Failed to fetch tickets:', response.statusText);
      return [];
    }

    return response.json();
  } catch (error) {
    console.error('Error fetching tickets:', error);
    return [];
  }
}

export default async function Page() {
  const session = await auth.api.getSession({
    headers: {
      cookie: "",
    },
  });

  if (!session) {
    redirect('/sign-in');
  }

  const tickets = await getTickets();

  return (
    <div className="@container/main flex flex-1 flex-col gap-2">
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
        <SectionCards />
        <div className="px-4 lg:px-6">
          <Suspense fallback={<div className="flex items-center justify-center py-8"><LoadingSpinner size="lg" /></div>}>
            <TicketClient initialTickets={tickets} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}