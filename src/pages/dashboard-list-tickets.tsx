import NavBar from "@/components/nav-bar";
import { SimplePagination } from "@/components/simple-pagination";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SpringBootPagination, TicketSummary, TicketStatus } from "@/domain/domain";
import { listTickets } from "@/lib/api";
import { AlertCircle, DollarSign, Tag, Ticket } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";
import { Link } from "react-router";

const DashboardListTickets: React.FC = () => {
  const { isLoading, user } = useAuth();

  const [tickets, setTickets] = useState<
    SpringBootPagination<TicketSummary> | undefined
  >();
  const [error, setError] = useState<string | undefined>();
  const [page, setPage] = useState(0);

  useEffect(() => {
    if (isLoading || !user?.access_token) {
      return;
    }

    const doUseEffect = async () => {
      try {
        setTickets(await listTickets(user.access_token, page));
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else if (typeof err === "string") {
          setError(err);
        } else {
          setError("An unknown error occurred");
        }
      }
    };

    doUseEffect();
  }, [isLoading, user?.access_token, page]);

  const getStatusBadge = (status: TicketStatus) => {
    switch (status) {
      case TicketStatus.PURCHASED:
        return "bg-green-500/10 text-green-400 border border-green-500/20";
      case TicketStatus.CANCELLED:
        return "bg-red-500/10 text-red-400 border border-red-500/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  if (error) {
    return (
      <div className="bg-background min-h-screen text-foreground">
        <NavBar />
        <div className="container mx-auto px-4 py-8">
          <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive rounded-xl">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen text-foreground pb-12">
      <NavBar />

      <div className="max-w-2xl mx-auto px-4">
        {/* Title */}
        <div className="py-8">
          <h1 className="text-2xl font-bold tracking-tight">Your Tickets</h1>
          <p className="text-sm text-muted-foreground">Manage and view tickets you have purchased</p>
        </div>

        <div className="space-y-4">
          {tickets?.content.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground border border-dashed border-border/60 rounded-3xl">
              No tickets purchased yet.
            </div>
          ) : (
            tickets?.content.map((ticketItem) => (
              <Link to={`/dashboard/tickets/${ticketItem.id}`} key={ticketItem.id} className="block">
                <Card className="bg-card/30 border-border/60 hover:bg-card/45 hover:border-primary/40 hover:-translate-y-0.5 transition-all duration-300 rounded-2xl overflow-hidden text-foreground">
                  <CardHeader className="pb-3 border-b border-border/30">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2.5">
                        <Ticket className="h-5 w-5 text-primary" />
                        <h3 className="font-extrabold text-lg">
                          {ticketItem.ticketType.name}
                        </h3>
                      </div>
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${getStatusBadge(ticketItem.status)}`}>
                        {ticketItem.status}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-4">
                    {/* Price */}
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-accent" />
                      <p className="font-bold text-md">${ticketItem.ticketType.price}</p>
                    </div>

                    {/* Ticket ID */}
                    <div className="flex items-start gap-2.5 pt-2 border-t border-border/20">
                      <Tag className="h-5 w-5 text-primary mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">Ticket ID</h4>
                        <p className="text-foreground font-mono text-xs mt-0.5">
                          {ticketItem.id}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>
      {tickets && tickets.totalPages > 1 && (
        <div className="flex justify-center py-8">
          <SimplePagination pagination={tickets} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
};

export default DashboardListTickets;
