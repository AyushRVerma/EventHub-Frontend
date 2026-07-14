import { useAuth } from "react-oidc-context";
import { Avatar, AvatarFallback } from "./ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { LogOut } from "lucide-react";
import { useRoles } from "@/hooks/use-roles";
import { Link } from "react-router";

const NavBar: React.FC = () => {
  const { user, signoutRedirect } = useAuth();
  const { isOrganizer } = useRoles();

  return (
    <div className="sticky top-0 z-50 bg-background/85 backdrop-blur-md border-b border-border/40 text-foreground">
      <div className="container mx-auto p-4">
        <div className="flex justify-between items-center">
          <div className="flex gap-10 md:gap-20 items-center">
            <Link to="/" className="text-xl font-extrabold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent hover:opacity-90 transition-opacity">
              TicketHub
            </Link>
            <div className="text-muted-foreground flex gap-8 items-center">
              {isOrganizer && (
                <Link to="/dashboard/events" className="text-sm font-medium hover:text-primary transition-colors">
                  Events
                </Link>
              )}
              <Link to="/dashboard/tickets" className="text-sm font-medium hover:text-primary transition-colors">
                Tickets
              </Link>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger className="cursor-pointer outline-none">
              <Avatar className="h-9 w-9 border border-border/50 hover:border-primary/50 transition-colors">
                <AvatarFallback className="bg-secondary text-secondary-foreground text-sm font-bold">
                  {user?.profile?.preferred_username?.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-56 bg-card border-border text-card-foreground shadow-2xl rounded-xl p-1"
              align="end"
            >
              <DropdownMenuLabel className="font-normal p-3">
                <p className="text-sm font-semibold">
                  {user?.profile?.preferred_username}
                </p>
                <p className="text-xs text-muted-foreground truncate">{user?.profile?.email}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-border/60" />
              <DropdownMenuItem
                className="hover:bg-muted focus:bg-muted p-2 rounded-lg cursor-pointer flex gap-2 text-destructive hover:text-destructive"
                onClick={() => signoutRedirect()}
              >
                <LogOut className="w-4 h-4" />
                <span className="font-medium text-sm">Log Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
};

export default NavBar;
