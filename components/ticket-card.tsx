"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Ticket } from "@/db/schema/tickets";
import { formatDistanceToNow } from "date-fns";
import { Calendar, User, Edit, Eye, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface TicketCardProps {
  ticket: Ticket;
  onTicketEdit?: (ticket: Ticket) => void;
  onTicketDelete?: (ticketId: string) => void;
  onTicketView?: (ticket: Ticket) => void;
  isLoading?: boolean;
}

const statusConfig = {
  'open': {
    label: 'Open',
    variant: 'default' as const,
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    iconColor: 'text-blue-600',
  },
  'on-progress': {
    label: 'In Progress',
    variant: 'secondary' as const,
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    iconColor: 'text-yellow-600',
  },
  'resolved': {
    label: 'Resolved',
    variant: 'outline' as const,
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    iconColor: 'text-green-600',
  },
  'done': {
    label: 'Done',
    variant: 'default' as const,
    bgColor: 'bg-gray-50',
    borderColor: 'border-gray-200',
    iconColor: 'text-gray-600',
  },
};

export function TicketCard({
  ticket,
  onTicketEdit,
  onTicketDelete,
  onTicketView,
  isLoading = false,
}: TicketCardProps) {
  const config = statusConfig[ticket.status];

  return (
    <Card
      className={cn(
        "transition-all hover:shadow-md",
        config.bgColor,
        config.borderColor,
        "border"
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-1">
            <CardTitle className="text-lg leading-tight">
              {ticket.title}
            </CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-3 w-3" />
              {formatDistanceToNow(new Date(ticket.createdAt), {
                addSuffix: true,
              })}
            </div>
          </div>
          <Badge
            variant="outline"
            className={cn(config.borderColor, config.iconColor)}
          >
            {config.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <CardDescription className="line-clamp-3 mb-4">
          {ticket.description}
        </CardDescription>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User className="h-3 w-3" />
            <span className="truncate max-w-[120px]">
              {ticket.userId}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onTicketView?.(ticket)}
              disabled={isLoading}
              className="h-8 w-8 p-0"
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onTicketEdit?.(ticket)}
              disabled={isLoading}
              className="h-8 w-8 p-0"
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onTicketDelete?.(ticket.id)}
              disabled={isLoading}
              className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface TicketGridProps {
  tickets: Ticket[];
  onTicketEdit?: (ticket: Ticket) => void;
  onTicketDelete?: (ticketId: string) => void;
  onTicketView?: (ticket: Ticket) => void;
  isLoading?: boolean;
}

export function TicketGrid({
  tickets,
  onTicketEdit,
  onTicketDelete,
  onTicketView,
  isLoading = false,
}: TicketGridProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">
          No tickets found. Create your first ticket to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {tickets.map((ticket) => (
        <TicketCard
          key={ticket.id}
          ticket={ticket}
          onTicketEdit={onTicketEdit}
          onTicketDelete={onTicketDelete}
          onTicketView={onTicketView}
          isLoading={isLoading}
        />
      ))}
    </div>
  );
}