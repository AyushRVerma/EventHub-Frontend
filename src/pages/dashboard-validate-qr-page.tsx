import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Scanner } from "@yudiel/react-qr-scanner";
import {
  TicketValidationMethod,
  TicketValidationStatus,
} from "@/domain/domain";
import { AlertCircle, Check, X } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { validateTicket } from "@/lib/api";
import { useAuth } from "react-oidc-context";

const DashboardValidateQrPage: React.FC = () => {
  const { isLoading, user } = useAuth();
  const [isManual, setIsManual] = useState(false);
  const [data, setData] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [validationStatus, setValidationStatus] = useState<
    TicketValidationStatus | undefined
  >();

  const handleReset = () => {
    setIsManual(false);
    setData(undefined);
    setError(undefined);
    setValidationStatus(undefined);
  };

  const handleError = (err: unknown) => {
    if (err instanceof Error) {
      setError(err.message);
    } else if (typeof err === "string") {
      setError(err);
    } else {
      setError("An unknown error occurred");
    }
  };

  const handleValidate = async (id: string, method: TicketValidationMethod) => {
    if (!user?.access_token) {
      return;
    }
    try {
      const response = await validateTicket(user.access_token, {
        id,
        method,
      });
      setValidationStatus(response.status);
    } catch (err) {
      handleError(err);
    }
  };

  if (isLoading || !user?.access_token) {
    <p>Loading...</p>;
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex justify-center items-center p-4">
      <div className="relative w-full max-w-md p-0.5">
        {/* Subtle glow behind the scanner card */}
        <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-[32px] blur opacity-15" />
        
        {/* Scanner Panel */}
        <div className="relative bg-card/45 backdrop-blur-lg border border-border/80 rounded-[28px] p-6 md:p-8 shadow-2xl flex flex-col justify-between overflow-hidden">
          <div className="text-center space-y-1 mb-6">
            <h2 className="text-2xl font-extrabold tracking-tight">Ticket Validator</h2>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Gate Check-In Portal</p>
          </div>

          {error && (
            <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive rounded-2xl mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Scan Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Scanner Viewport */}
          <div className="rounded-2xl overflow-hidden mx-auto mb-6 relative border border-border/60 aspect-square w-full bg-black/20 flex items-center justify-center">
            <Scanner
              key={`scanner-${data}-${validationStatus}`}
              onScan={(result) => {
                if (result) {
                  const qrCodeId = result[0].rawValue;
                  setData(qrCodeId);
                  handleValidate(qrCodeId, TicketValidationMethod.QR_SCAN);
                }
              }}
              onError={handleError}
            />

            {validationStatus && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-xs transition-all duration-300">
                {validationStatus === TicketValidationStatus.VALID ? (
                  <div className="bg-green-500 text-white rounded-full p-6 animate-bounce shadow-lg shadow-green-500/20">
                    <Check className="w-16 h-16" />
                  </div>
                ) : (
                  <div className="bg-red-500 text-white rounded-full p-6 animate-bounce shadow-lg shadow-red-500/20">
                    <X className="w-16 h-16" />
                  </div>
                )}
              </div>
            )}
          </div>

          {isManual ? (
            <div className="space-y-4">
              <Input
                className="w-full text-foreground text-center text-lg h-12 bg-background/60 border-border focus-visible:ring-primary focus-visible:border-primary rounded-xl"
                placeholder="Paste or enter Ticket ID"
                onChange={(e) => setData(e.target.value)}
              />
              <Button
                className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-bold w-full h-14 rounded-xl cursor-pointer shadow-lg shadow-primary/10 transition-all hover:scale-[1.01] active:scale-[0.99]"
                onClick={() =>
                  handleValidate(data || "", TicketValidationMethod.MANUAL)
                }
              >
                Validate Manual Code
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-background/80 border border-border/80 h-12 rounded-xl font-mono text-xs flex justify-center items-center select-all">
                <span>{data || "Awaiting QR scan..."}</span>
              </div>
              <Button
                variant="outline"
                className="border-border text-foreground hover:bg-muted font-bold w-full h-14 rounded-xl cursor-pointer"
                onClick={() => setIsManual(true)}
              >
                Switch to Manual Code
              </Button>
            </div>
          )}

          <Button
            variant="ghost"
            className="text-muted-foreground hover:text-foreground hover:bg-muted font-bold w-full h-12 rounded-xl mt-4 cursor-pointer"
            onClick={handleReset}
          >
            Reset Portal
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DashboardValidateQrPage;
