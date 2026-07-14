import { PublishedEventSummary } from "@/domain/domain";
import { Card } from "./ui/card";
import { Calendar, Heart, MapPin, Share2 } from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router";
import RandomEventImage from "./random-event-image";

interface PublishedEventCardProperties {
  publishedEvent: PublishedEventSummary;
}

const PublishedEventCard: React.FC<PublishedEventCardProperties> = ({
  publishedEvent,
}) => {
  return (
    <Link to={`/events/${publishedEvent.id}`} className="block h-full">
      <Card className="overflow-hidden bg-card/30 backdrop-blur-md border border-border/50 hover:border-primary/50 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5 active:scale-[0.98] transition-all duration-300 group flex flex-col h-full rounded-2xl w-full max-w-[260px]">
        {/* Card Image */}
        <div className="h-[150px] overflow-hidden relative">
          <div className="w-full h-full group-hover:scale-105 transition-transform duration-500">
            <RandomEventImage />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-80" />
        </div>
        <div className="p-4 flex-1 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold group-hover:text-primary transition-colors line-clamp-1 mb-2">
              {publishedEvent.name}
            </h3>
            
            <div className="space-y-2 mb-4">
              <div className="flex gap-2 text-xs text-muted-foreground items-center">
                <MapPin className="w-4 h-4 text-accent" />
                <span className="truncate">{publishedEvent.venue}</span>
              </div>
              
              <div className="flex gap-2 text-xs text-muted-foreground items-center">
                <Calendar className="w-4 h-4 text-primary" />
                {publishedEvent.start && publishedEvent.end ? (
                  <span className="truncate">
                    {format(publishedEvent.start, "MMM d")} - {format(publishedEvent.end, "MMM d, yyyy")}
                  </span>
                ) : (
                  <span>Dates TBD</span>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex justify-between items-center pt-3 border-t border-border/40 text-muted-foreground text-sm">
            <button 
              className="cursor-pointer hover:text-red-500 transition-colors p-1 rounded-full hover:bg-red-500/10"
              onClick={(e) => { e.preventDefault(); /* Like function */ }}
            >
              <Heart className="w-4 h-4" />
            </button>
            <button 
              className="cursor-pointer hover:text-primary transition-colors p-1 rounded-full hover:bg-primary/10"
              onClick={(e) => { e.preventDefault(); /* Share function */ }}
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </Card>
    </Link>
  );
};

export default PublishedEventCard;
