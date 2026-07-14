import { useAuth } from "react-oidc-context";
import { Button } from "../components/ui/button";
import { useNavigate } from "react-router";
import { Input } from "@/components/ui/input";
import { AlertCircle, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { PublishedEventSummary, SpringBootPagination } from "@/domain/domain";
import { listPublishedEvents, searchPublishedEvents } from "@/lib/api";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import PublishedEventCard from "@/components/published-event-card";
import { SimplePagination } from "@/components/simple-pagination";

const AttendeeLandingPage: React.FC = () => {
  const { isAuthenticated, isLoading, signinRedirect, signoutRedirect } =
    useAuth();

  const navigate = useNavigate();

  const [page, setPage] = useState(0);
  const [publishedEvents, setPublishedEvents] = useState<
    SpringBootPagination<PublishedEventSummary> | undefined
  >();
  const [error, setError] = useState<string | undefined>();
  const [query, setQuery] = useState<string | undefined>();

  useEffect(() => {
    if (query && query.length > 0) {
      queryPublishedEvents();
    } else {
      refreshPublishedEvents();
    }
  }, [page]);

  const refreshPublishedEvents = async () => {
    try {
      setPublishedEvents(await listPublishedEvents(page));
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

  const queryPublishedEvents = async () => {
    if (!query) {
      await refreshPublishedEvents();
      return;
    }

    try {
      setPublishedEvents(await searchPublishedEvents(query, page));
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
        <div className="text-xl font-extrabold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          TicketHub
        </div>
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
            <Button 
              className="cursor-pointer bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold rounded-xl hover:opacity-90 transition-opacity" 
              onClick={() => signinRedirect()}
            >
              Log in
            </Button>
          </div>
        )}
      </div>

      {/* Hero */}
      <div className="container mx-auto px-4 mb-12">
        <div className="relative bg-[url(/organizers-landing-hero.png)] bg-cover rounded-3xl overflow-hidden bg-center min-h-[300px] flex items-center border border-border/30">
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-transparent p-8 md:p-16 flex flex-col justify-center max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-accent mb-2">Explore & Experience</span>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4 leading-tight">
              Find Tickets to Your Next <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Unforgettable</span> Event
            </h1>
            <p className="text-muted-foreground text-sm md:text-base mb-6 max-w-md">
              Secure tickets instantly for concerts, festivals, tech meetups, and exclusive workshops near you.
            </p>
            <div className="flex gap-2 w-full max-w-md bg-card/60 backdrop-blur-md p-1.5 rounded-2xl border border-border/50">
              <Input
                placeholder="Search events, venues, topics..."
                className="bg-transparent border-0 ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-foreground"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && queryPublishedEvents()}
              />
              <Button onClick={queryPublishedEvents} className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl cursor-pointer">
                <Search className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Published Event Cards */}
      <div className="container mx-auto px-4">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">Trending Events</h2>
          {query && <span className="text-sm text-muted-foreground">Results for "{query}"</span>}
        </div>
        
        {publishedEvents?.content?.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No events found matching your search. Try adjusting keywords.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 justify-items-center">
            {publishedEvents?.content?.map((publishedEvent) => (
              <PublishedEventCard
                publishedEvent={publishedEvent}
                key={publishedEvent.id}
              />
            ))}
          </div>
        )}
      </div>

      {publishedEvents && publishedEvents.totalPages > 1 && (
        <div className="w-full flex justify-center py-8">
          <SimplePagination
            pagination={publishedEvents}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
};

export default AttendeeLandingPage;
