"use client";

import { useState, useCallback } from "react";
import { TicketTable } from "@/components/ticket-table";
import { TicketGrid } from "@/components/ticket-card";
import { TicketForm } from "@/components/ticket-form";
import { AiChat } from "@/components/ai-chat";
import { Button } from "@/components/ui/button";
import { Ticket, TicketStatus } from "@/db/schema/tickets";
import { toast } from "sonner";
import { Grid, List, Plus } from "lucide-react";

interface TicketClientProps {
  initialTickets: Ticket[];
}

export function TicketClient({ initialTickets }: TicketClientProps) {
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);
  const [isLoading, setIsLoading] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  const refetchTickets = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/tickets");

      if (!response.ok) {
        throw new Error("Failed to fetch tickets");
      }

      const updatedTickets = await response.json();
      setTickets(updatedTickets);
    } catch (error) {
      console.error("Error refetching tickets:", error);
      toast.error("Failed to refresh tickets");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleCreateTicket = useCallback(() => {
    setEditingTicket(null);
    setIsFormOpen(true);
  }, []);

  const handleEditTicket = useCallback((ticket: Ticket) => {
    setEditingTicket(ticket);
    setIsFormOpen(true);
  }, []);

  const handleDeleteTicket = useCallback(async (ticketId: string) => {
    if (!confirm("Are you sure you want to delete this ticket?")) {
      return;
    }

    try {
      setIsLoading(true);
      const response = await fetch(`/api/tickets/${ticketId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete ticket");
      }

      // Optimistic update - remove ticket from state immediately
      setTickets(prev => prev.filter(ticket => ticket.id !== ticketId));

      toast.success("Ticket deleted successfully");
    } catch (error) {
      console.error("Error deleting ticket:", error);
      toast.error("Failed to delete ticket");
      // Refetch to restore correct state
      refetchTickets();
    } finally {
      setIsLoading(false);
    }
  }, [refetchTickets]);

  const handleViewTicket = useCallback((ticket: Ticket) => {
    // You could implement a modal or navigate to a detail page here
    // For now, let's just show the ticket details in a toast
    toast.info(`Ticket: ${ticket.title}\nStatus: ${ticket.status}\nCreated: ${new Date(ticket.createdAt).toLocaleDateString()}`);
  }, []);

  const handleFormSubmit = useCallback(async (data: any) => {
    try {
      setIsLoading(true);

      const isEditing = editingTicket !== null;
      const url = isEditing ? `/api/tickets/${editingTicket.id}` : "/api/tickets";
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(isEditing ? "Failed to update ticket" : "Failed to create ticket");
      }

      const updatedTicket = await response.json();

      if (isEditing) {
        // Update existing ticket in state
        setTickets(prev =>
          prev.map(ticket =>
            ticket.id === editingTicket.id ? updatedTicket : ticket
          )
        );
      } else {
        // Add new ticket to state
        setTickets(prev => [updatedTicket, ...prev]);
      }

      setIsFormOpen(false);
      setEditingTicket(null);
    } catch (error) {
      console.error("Error submitting ticket:", error);
      throw error; // Re-throw to let the form handle the error
    } finally {
      setIsLoading(false);
    }
  }, [editingTicket]);

  const handleStatusUpdate = useCallback(async (ticketId: string, newStatus: TicketStatus) => {
    try {
      setIsLoading(true);

      const response = await fetch(`/api/tickets/${ticketId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Failed to update ticket status");
      }

      const updatedTicket = await response.json();

      // Update ticket in state
      setTickets(prev =>
        prev.map(ticket =>
          ticket.id === ticketId ? updatedTicket : ticket
        )
      );

      toast.success(`Ticket status updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating ticket status:", error);
      toast.error("Failed to update ticket status");
      // Refetch to restore correct state
      refetchTickets();
    } finally {
      setIsLoading(false);
    }
  }, [refetchTickets]);

  const commonProps = {
    tickets,
    isLoading,
    onTicketEdit: handleEditTicket,
    onTicketDelete: handleDeleteTicket,
    onTicketView: handleViewTicket,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Tickets</h2>
          <p className="text-muted-foreground">
            Manage your support tickets and track their progress
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center border rounded-md">
            <Button
              variant={viewMode === "table" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("table")}
              className="rounded-r-none"
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="rounded-l-none"
            >
              <Grid className="h-4 w-4" />
            </Button>
          </div>
          <Button onClick={handleCreateTicket} className="gap-2">
            <Plus className="h-4 w-4" />
            Create Ticket
          </Button>
        </div>
      </div>

      {viewMode === "table" ? (
        <TicketTable {...commonProps} onCreateTicket={handleCreateTicket} />
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={handleCreateTicket} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Ticket
            </Button>
          </div>
          <TicketGrid {...commonProps} />
        </div>
      )}

      <TicketForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        ticket={editingTicket}
        onSubmit={handleFormSubmit}
        isLoading={isLoading}
        mode={editingTicket ? "edit" : "create"}
      />

      <AiChat
        ticketContext={editingTicket ? {
          id: editingTicket.id,
          title: editingTicket.title,
          description: editingTicket.description,
          status: editingTicket.status,
        } : undefined}
      />
    </div>
  );
}