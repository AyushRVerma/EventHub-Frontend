import { TicketDetails, TicketStatus } from "@/domain/domain";
import { getTicket, getTicketQr } from "@/lib/api";
import { format } from "date-fns";
import { Calendar, DollarSign, MapPin, Tag } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";
import { useParams } from "react-router";

const DashboardViewTicketPage: React.FC = () => {
  const [ticket, setTicket] = useState<TicketDetails | undefined>();
  const [qrCodeUrl, setQrCodeUrl] = useState<string | undefined>();
  const [isQrLoading, setIsQrCodeLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();

  const { id } = useParams();
  const { isLoading, user } = useAuth();

  useEffect(() => {
    if (isLoading || !user?.access_token || !id) {
      return;
    }

    const doUseEffect = async (accessToken: string, id: string) => {
      try {
        setIsQrCodeLoading(true);
        setError(undefined);

        setTicket(await getTicket(accessToken, id));
        setQrCodeUrl(URL.createObjectURL(await getTicketQr(accessToken, id)));
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else if (typeof err === "string") {
          setError(err);
        } else {
          setError("An unknown error has occurred");
        }
      } finally {
        setIsQrCodeLoading(false);
      }
    };

    doUseEffect(user?.access_token, id);

    return () => {
      if (qrCodeUrl) {
        URL.revokeObjectURL(qrCodeUrl);
      }
    };
  }, [user?.access_token, isLoading, id]);

  const getStatusColor = (status: TicketStatus) => {
    switch (status) {
      case TicketStatus.PURCHASED:
        return "bg-green-500/10 text-green-400 border border-green-500/20";
      case TicketStatus.CANCELLED:
        return "bg-red-500/10 text-red-400 border border-red-500/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  if (!ticket) {
    return (
      <div className="bg-background min-h-screen text-foreground flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen text-foreground flex items-center justify-center p-4">
      <div className="w-full max-w-md relative p-0.5">
        {/* Glow backdrop */}
        <div className="absolute -inset-1.5 bg-gradient-to-br from-primary to-accent rounded-[32px] blur opacity-25" />
        
        {/* Pass card body */}
        <div className="relative bg-card/65 border border-border/80 rounded-[28px] p-6 md:p-8 backdrop-blur-xl shadow-2xl flex flex-col justify-between overflow-hidden">
          
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <span className="text-xs font-black uppercase tracking-widest bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">TicketHub Pass</span>
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${getStatusColor(ticket.status)}`}
            >
              {ticket.status}
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-2">{ticket.eventName}</h1>
              <div className="flex items-center gap-2 text-muted-foreground text-sm font-semibold">
                <MapPin className="w-4 h-4 text-accent" />
                <span>{ticket.eventVenue}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-muted-foreground text-sm font-medium">
              <Calendar className="w-4 h-4 text-primary" />
              <div>
                {format(ticket.eventStart, "PPP")} • {format(ticket.eventStart, "p")}
              </div>
            </div>
          </div>

          {/* Ticket notch cutouts & dotted tear line */}
          <div className="relative flex items-center py-6 my-2">
            <div className="absolute -left-10 w-6 h-10 bg-background rounded-r-full border-r border-y border-border/40" />
            <div className="w-full border-t border-dashed border-border/60" />
            <div className="absolute -right-10 w-6 h-10 bg-background rounded-l-full border-l border-y border-border/40" />
          </div>

          {/* QR Display */}
          <div className="flex justify-center mb-6">
            <div className="relative p-1 bg-gradient-to-tr from-border/80 to-primary/30 rounded-2xl">
              <div className="bg-white p-4 rounded-xl shadow-inner">
                <div className="w-32 h-32 flex items-center justify-center">
                  {/* Loading */}
                  {isQrLoading && (
                    <div className="text-xs text-center p-2">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-2 mx-auto"></div>
                      <div className="text-gray-800">Generating Code...</div>
                    </div>
                  )}
                  {/* error */}
                  {error && (
                    <div className="text-red-500 text-xs text-center p-2">
                      <div className="mb-1 text-base">⚠️</div>
                      {error}
                    </div>
                  )}
                  {/* Display QR */}
                  {qrCodeUrl && !isQrLoading && !error && (
                    <img
                      src={qrCodeUrl}
                      alt="QR Code for event check-in"
                      className="w-full h-full object-contain"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mb-6">
            <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">
              Scan QR Code for Entry
            </p>
          </div>

          {/* Ticket Information */}
          <div className="bg-muted/40 border border-border/50 rounded-2xl p-4 space-y-3 mb-6">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground font-semibold flex items-center gap-2">
                <Tag className="w-4 h-4 text-primary" /> Tier
              </span>
              <span className="font-bold">{ticket.description}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground font-semibold flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-accent" /> Price
              </span>
              <span className="font-bold text-accent">${ticket.price}</span>
            </div>
          </div>

          <div className="text-center">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Ticket ID</h4>
            <p className="text-foreground text-xs font-mono select-all bg-muted/20 border border-border/30 rounded-lg py-1 px-3 inline-block">{ticket.id}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardViewTicketPage;
