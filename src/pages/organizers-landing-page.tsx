import { Button } from "@/components/ui/button";
import { useAuth } from "react-oidc-context";
import { useNavigate } from "react-router";

const OrganizersLandingPage: React.FC = () => {
  const { isAuthenticated, isLoading, signinRedirect, signoutRedirect } =
    useAuth();

  const navigate = useNavigate();

  if (isLoading) {
    return <p>Loading...</p>;
  }

  return (
    <div className="bg-background min-h-screen text-foreground pb-12">
      {/* Nav */}
      <div className="flex justify-between items-center p-6 container mx-auto border-b border-border/40 mb-12">
        <div className="text-xl font-extrabold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          TicketHub <span className="text-xs font-medium text-muted-foreground px-2 py-0.5 border border-border/60 rounded-full ml-1">For Organizers</span>
        </div>
        {isAuthenticated ? (
          <div className="flex gap-4">
            <Button
              onClick={() => navigate("/dashboard/events")}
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

      <main className="container mx-auto px-4 py-8 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
          {/* Left Column */}
          <div className="space-y-6 text-left">
            <span className="text-xs font-bold uppercase tracking-widest text-primary bg-primary/10 px-3.5 py-1.5 rounded-full">
              Organizer Suite
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
              Create, Manage, and Sell Event Tickets <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">with Ease</span>
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl">
              A comprehensive portal designed for event creators. Launch custom events, track live sales, issue tickets, and validate check-ins seamlessly using integrated QR codes.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Button
                className="cursor-pointer bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold rounded-xl px-6 py-6 text-md hover:opacity-95 shadow-lg shadow-primary/15 transition-all duration-300 hover:scale-[1.02]"
                onClick={() => navigate("/dashboard/events")}
              >
                Create an Event
              </Button>
              <Button 
                variant="outline" 
                className="rounded-xl px-6 py-6 border-border text-foreground hover:bg-muted font-semibold transition-all cursor-pointer"
                onClick={() => navigate("/")}
              >
                Browse Events
              </Button>
            </div>
          </div>
          {/* Right Column */}
          <div className="relative group max-w-md mx-auto md:max-w-none w-full">
            <div className="absolute -inset-1.5 bg-gradient-to-r from-primary to-accent rounded-3xl blur opacity-25 group-hover:opacity-45 transition duration-1000 group-hover:duration-200" />
            <div className="relative bg-card rounded-3xl aspect-square overflow-hidden border border-border/80 shadow-2xl">
              <img
                src="organizers-landing-hero.png"
                alt="A busy concert"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OrganizersLandingPage;
