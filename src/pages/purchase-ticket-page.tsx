import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { purchaseTicket } from "@/lib/api";
import { CheckCircle, CreditCard } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";
import { useNavigate, useParams } from "react-router";

const PurchaseTicketPage: React.FC = () => {
  const { eventId, ticketTypeId } = useParams();
  const { isLoading, user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | undefined>();
  const [isPurchaseSuccess, setIsPurchaseASuccess] = useState(false);

  useEffect(() => {
    if (!isPurchaseSuccess) {
      return;
    }
    const timer = setTimeout(() => {
      navigate("/");
    }, 3000);

    return () => clearTimeout(timer);
  }, [isPurchaseSuccess]);

  const handlePurchase = async () => {
    if (isLoading || !user?.access_token || !eventId || !ticketTypeId) {
      return;
    }
    try {
      await purchaseTicket(user.access_token, eventId, ticketTypeId);
      setIsPurchaseASuccess(true);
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

  if (isPurchaseSuccess) {
    return (
      <div className="bg-background min-h-screen text-foreground flex items-center justify-center p-4">
        <div className="max-w-md w-full p-1 relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl blur opacity-25" />
          <div className="relative bg-card/60 border border-green-500/30 backdrop-blur-lg p-8 rounded-3xl shadow-2xl text-center">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-10 w-10 text-green-500" />
              </div>
              <h2 className="text-3xl font-extrabold text-green-500">Thank You!</h2>
              <p className="text-foreground font-medium">
                Your ticket purchase was successful.
              </p>
              <p className="text-muted-foreground text-xs">
                Redirecting to home page in a few seconds...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen text-foreground flex items-center justify-center p-4">
      <div className="max-w-md w-full relative">
        <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-3xl blur opacity-15" />
        <div className="relative bg-card/30 backdrop-blur-md border-border/80 border rounded-3xl space-y-6 p-8 shadow-2xl">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-extrabold">Complete Checkout</h2>
            <p className="text-sm text-muted-foreground">Please enter your payment details below</p>
          </div>

          {error && (
            <div className="border border-destructive/30 rounded-2xl p-4 bg-destructive/10 text-destructive text-sm font-medium">
              <strong>Error:</strong> {error}
            </div>
          )}

          {/* Credit Card Number */}
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">Credit Card Number</Label>
            <div className="relative">
              <Input
                type="text"
                placeholder="1234 5678 9012 3456"
                maxLength={19}
                className="bg-background/60 text-foreground border-border/60 pl-10 rounded-xl h-11 focus-visible:ring-primary focus-visible:border-primary"
              />
              <CreditCard className="absolute h-4 w-4 text-muted-foreground/60 top-3.5 left-3" />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">Cardholder Name </Label>
            <div className="relative">
              <Input
                type="text"
                placeholder="John Smith"
                className="bg-background/60 text-foreground border-border/60 pl-10 rounded-xl h-11 focus-visible:ring-primary focus-visible:border-primary"
              />
              <CreditCard className="absolute h-4 w-4 text-muted-foreground/60 top-3.5 left-3" />
            </div>
          </div>

          <div className="flex justify-center pt-2">
            <Button
              className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-bold w-full py-6 rounded-xl hover:opacity-95 shadow-lg shadow-primary/10 transition-all cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
              onClick={handlePurchase}
            >
              Purchase Ticket
            </Button>
          </div>

          <div className="text-muted-foreground/60 text-[10px] text-center font-medium uppercase tracking-wider pt-2 border-t border-border/40">
            This is a mock page, no payment details should be entered.
          </div>
        </div>
      </div>
    </div>
  );
};

export default PurchaseTicketPage;
