import RandomEventImage from "@/components/random-event-image";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  PublishedEventDetails,
  PublishedEventTicketTypeDetails,
} from "@/domain/domain";
import { getPublishedEvent } from "@/lib/api";
import { AlertCircle, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";
import { Link, useNavigate, useParams } from "react-router";

const PublishedEventsPage: React.FC = () => {
  const { isAuthenticated, isLoading, signinRedirect, signoutRedirect } =
    useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [error, setError] = useState<string | undefined>();
  const [publishedEvent, setPublishedEvent] = useState<
    PublishedEventDetails | undefined
  >();
  const [selectedTicketType, setSelectedTicketType] = useState<
    PublishedEventTicketTypeDetails | undefined
  >();

  useEffect(() => {
    if (!id) {
      setError("ID must be provided!");
      return;
    }

    const doUseEffect = async () => {
      try {
        const eventData = await getPublishedEvent(id);
        setPublishedEvent(eventData);
        if (eventData.ticketTypes.length > 0) {
          setSelectedTicketType(eventData.ticketTypes[0]);
        }
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else if (typeof err === "string") {
          setError(err);
        } else {
          setError("An unknown error has occurred");
        }
      }
    };
    doUseEffect();
  }, [id]);

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Alert variant="destructive" className="bg-gray-900 border-red-700">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (isLoading) {
    return <p>Loading...</p>;
  }

  return (
    <div className="bg-background min-h-screen text-foreground pb-12">
      {/* Nav */}
      <div className="flex justify-between items-center p-6 container mx-auto border-b border-border/40 mb-8">
        <Link to="/" className="text-xl font-extrabold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          TicketHub
        </Link>
        {isAuthenticated ? (
          <div className="flex gap-4">
            <Button
              onClick={() => navigate("/dashboard")}
              className="cursor-pointer bg-secondary hover:bg-secondary/85 text-secondary-foreground font-semibold rounded-xl"
            >
              Dashboard
            </Button>
            <Button
              className="cursor-pointer bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold rounded-xl hover:opacity-90 transition-opacity"
              onClick={() => signoutRedirect()}
            >
              Log out
            </Button>
          </div>
        ) : (
          <div className="flex gap-4">
            <Button className="cursor-pointer bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold rounded-xl hover:opacity-90 transition-opacity" onClick={() => signinRedirect()}>
              Log in
            </Button>
          </div>
        )}
      </div>

      <main className="container mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto mb-12 items-center">
          {/* Left Column */}
          <div className="space-y-4 text-left">
            <span className="text-xs font-bold uppercase tracking-widest text-primary bg-primary/10 px-3.5 py-1.5 rounded-full">
              Live Event
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">{publishedEvent?.name}</h1>
            <p className="text-lg flex gap-2 text-muted-foreground items-center">
              <MapPin className="text-accent" />
              {publishedEvent?.venue}
            </p>
          </div>
          {/* Right Column */}
          <div className="relative group max-w-sm w-full mx-auto md:mr-0">
            <div className="absolute -inset-1.5 bg-gradient-to-r from-primary to-accent rounded-3xl blur opacity-20" />
            <div className="relative bg-card rounded-3xl overflow-hidden border border-border/80 shadow-2xl">
              <RandomEventImage />
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold mb-6 tracking-tight">Available Tickets</h2>
          <div className="flex flex-col md:flex-row gap-8">
            {/* Left - Ticket list */}
            <div className="w-full md:w-1/2 space-y-4">
              {publishedEvent?.ticketTypes?.map((ticketType) => (
                <Card
                  className={`cursor-pointer rounded-2xl transition-all duration-300 border p-4 ${
                    selectedTicketType?.id === ticketType.id
                      ? "bg-primary/10 border-primary shadow-lg shadow-primary/5 text-foreground"
                      : "bg-card/30 border-border/60 hover:bg-card/45 hover:border-border text-foreground"
                  }`}
                  key={ticketType.id}
                  onClick={() => setSelectedTicketType(ticketType)}
                >
                  <CardHeader className="p-0 mb-2">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-bold">{ticketType.name}</h3>
                      <span className="text-xl font-extrabold text-accent">
                        ${ticketType.price}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {ticketType.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Right - Ticket details panel */}
            <div className="w-full md:w-1/2">
              {selectedTicketType ? (
                <div className="bg-card/25 backdrop-blur-md rounded-3xl p-8 border border-border/70 shadow-xl flex flex-col justify-between h-full min-h-[250px]">
                  <div>
                    <span className="text-xs font-bold uppercase text-accent tracking-wider mb-2 block">Selected Tier</span>
                    <h3 className="text-2xl font-extrabold mb-4">{selectedTicketType.name}</h3>
                    <div className="mb-6 flex items-baseline gap-1">
                      <span className="text-4xl font-black text-foreground">${selectedTicketType.price}</span>
                      <span className="text-muted-foreground text-sm">/ ticket</span>
                    </div>
                    <p className="text-muted-foreground mb-8 leading-relaxed">
                      {selectedTicketType.description}
                    </p>
                  </div>
                  <Link
                    to={`/events/${publishedEvent?.id}/purchase/${selectedTicketType.id}`}
                    className="block w-full mt-auto"
                  >
                    <Button className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground font-bold py-6 rounded-xl hover:opacity-95 shadow-lg shadow-primary/10 transition-all cursor-pointer hover:scale-[1.01] active:scale-[0.99]">
                      Purchase Ticket
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="bg-card/20 rounded-3xl p-8 border border-dashed border-border/60 flex items-center justify-center text-muted-foreground h-full min-h-[250px]">
                  Select a ticket tier to view details
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PublishedEventsPage;
