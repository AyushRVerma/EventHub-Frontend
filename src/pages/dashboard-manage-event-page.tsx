import NavBar from "@/components/nav-bar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  CreateEventRequest,
  CreateTicketTypeRequest,
  EventDetails,
  EventStatusEnum,
  UpdateEventRequest,
  UpdateTicketTypeRequest,
} from "@/domain/domain";
import { createEvent, getEvent, updateEvent } from "@/lib/api";
import { format } from "date-fns";
import {
  AlertCircle,
  CalendarIcon,
  Edit,
  Plus,
  Ticket,
  Trash,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";
import { useNavigate, useParams } from "react-router";

interface DateTimeSelectProperties {
  date: Date | undefined;
  setDate: (date: Date) => void;
  time: string | undefined;
  setTime: (time: string) => void;
  enabled: boolean;
  setEnabled: (isEnabled: boolean) => void;
}

const DateTimeSelect: React.FC<DateTimeSelectProperties> = ({
  date,
  setDate,
  time,
  setTime,
  enabled,
  setEnabled,
}) => {
  return (
    <div className="flex gap-3 items-center py-1">
      <Switch checked={enabled} onCheckedChange={setEnabled} className="cursor-pointer" />

      {enabled && (
        <div className="w-full flex gap-3">
          {/* Date */}
          <Popover>
            <PopoverTrigger asChild>
              <Button className="bg-background border-border border text-foreground rounded-xl flex gap-2 items-center hover:bg-muted font-medium cursor-pointer">
                <CalendarIcon className="w-4 h-4 text-primary" />
                {date ? format(date, "PPP") : <span>Pick a Date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-card border-border shadow-2xl rounded-2xl" align="start">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(selectedDate) => {
                  if (!selectedDate) {
                    return;
                  }
                  const displayedYear = selectedDate.getFullYear();
                  const displayedMonth = selectedDate.getMonth();
                  const displayedDay = selectedDate.getDate();

                  const correctedDate = new Date(
                    Date.UTC(displayedYear, displayedMonth, displayedDay),
                  );

                  setDate(correctedDate);
                }}
                className="rounded-2xl border-0"
              />
            </PopoverContent>
          </Popover>
          {/* Time */}
          <div className="flex gap-2 items-center">
            <Input
              type="time"
              className="w-[100px] bg-background text-foreground border-border border rounded-xl [&::-webkit-calendar-picker-indicator]:invert focus-visible:ring-primary focus-visible:border-primary"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

const generateTempId = () => `temp_${crypto.randomUUID()}`;
const isTempId = (id: string | undefined) => id && id.startsWith("temp_");

interface TicketTypeData {
  id: string | undefined;
  name: string;
  price: number;
  totalAvailable?: number;
  description: string;
}

interface EventData {
  id: string | undefined;
  name: string;
  startDate: Date | undefined;
  startTime: string | undefined;
  endDate: Date | undefined;
  endTime: string | undefined;
  venueDetails: string;
  salesStartDate: Date | undefined;
  salesStartTime: string | undefined;
  salesEndDate: Date | undefined;
  salesEndTime: string | undefined;
  ticketTypes: TicketTypeData[];
  status: EventStatusEnum;
  createdAt: Date | undefined;
  updatedAt: Date | undefined;
}

const DashboardManageEventPage: React.FC = () => {
  const { isLoading, user } = useAuth();
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();

  const [eventData, setEventData] = useState<EventData>({
    id: undefined,
    name: "",
    startDate: undefined,
    startTime: undefined,
    endDate: undefined,
    endTime: undefined,
    venueDetails: "",
    salesStartDate: undefined,
    salesStartTime: undefined,
    salesEndDate: undefined,
    salesEndTime: undefined,
    ticketTypes: [],
    status: EventStatusEnum.DRAFT,
    createdAt: undefined,
    updatedAt: undefined,
  });

  const [currentTicketType, setCurrentTicketType] = useState<
    TicketTypeData | undefined
  >();

  const [dialogOpen, setDialogOpen] = useState(false);

  const [eventDateEnabled, setEventDateEnabled] = useState(false);
  const [eventSalesDateEnabled, setEventSalesDateEnabled] = useState(false);

  const [error, setError] = useState<string | undefined>();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updateField = (field: keyof EventData, value: any) => {
    setEventData((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    if (isEditMode && !isLoading && user?.access_token) {
      const fetchEvent = async () => {
        const event: EventDetails = await getEvent(user.access_token, id);
        setEventData({
          id: event.id,
          name: event.name,
          startDate: event.start,
          startTime: event.start
            ? formatTimeFromDate(new Date(event.start))
            : undefined,
          endDate: event.end,
          endTime: event.end
            ? formatTimeFromDate(new Date(event.end))
            : undefined,
          venueDetails: event.venue,
          salesStartDate: event.salesStart,
          salesStartTime: event.salesStart
            ? formatTimeFromDate(new Date(event.salesStart))
            : undefined,
          salesEndDate: event.salesEnd,
          salesEndTime: event.salesEnd
            ? formatTimeFromDate(new Date(event.salesEnd))
            : undefined,
          status: event.status,
          ticketTypes: event.ticketTypes.map((ticket) => ({
            id: ticket.id,
            name: ticket.name,
            description: ticket.description,
            price: ticket.price,
            totalAvailable: ticket.totalAvailable,
          })),
          createdAt: event.createdAt,
          updatedAt: event.updatedAt,
        });
        setEventDateEnabled(!!(event.start || event.end));
        setEventSalesDateEnabled(!!(event.salesStart || event.salesEnd));
      };
      fetchEvent();
    }
  }, [id, user]);

  const formatTimeFromDate = (date: Date): string => {
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  const combineDateTime = (date: Date, time: string): Date => {
    const [hours, minutes] = time
      .split(":")
      .map((num) => Number.parseInt(num, 10));

    const combinedDateTime = new Date(date);
    combinedDateTime.setHours(hours);
    combinedDateTime.setMinutes(minutes);
    combinedDateTime.setSeconds(0);

    const utcResult = new Date(
      Date.UTC(
        combinedDateTime.getFullYear(),
        combinedDateTime.getMonth(),
        combinedDateTime.getDate(),
        hours,
        minutes,
        0,
        0,
      ),
    );

    return utcResult;
  };

  const handleEventUpdateSubmit = async (accessToken: string, id: string) => {
    const ticketTypes: UpdateTicketTypeRequest[] = eventData.ticketTypes.map(
      (ticketType) => {
        return {
          id: isTempId(ticketType.id) ? undefined : ticketType.id,
          name: ticketType.name,
          price: ticketType.price,
          description: ticketType.description,
          totalAvailable: ticketType.totalAvailable,
        };
      },
    );

    const request: UpdateEventRequest = {
      id: id,
      name: eventData.name,
      start:
        eventData.startDate && eventData.startTime
          ? combineDateTime(eventData.startDate, eventData.startTime)
          : undefined,
      end:
        eventData.endDate && eventData.endTime
          ? combineDateTime(eventData.endDate, eventData.endTime)
          : undefined,
      venue: eventData.venueDetails,
      salesStart:
        eventData.salesStartDate && eventData.salesStartTime
          ? combineDateTime(eventData.salesStartDate, eventData.salesStartTime)
          : undefined,
      salesEnd:
        eventData.salesEndDate && eventData.salesEndTime
          ? combineDateTime(eventData.salesEndDate, eventData.salesEndTime)
          : undefined,
      status: eventData.status,
      ticketTypes: ticketTypes,
    };

    try {
      await updateEvent(accessToken, id, request);
      navigate("/dashboard/events");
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

  const handleEventCreateSubmit = async (accessToken: string) => {
    const ticketTypes: CreateTicketTypeRequest[] = eventData.ticketTypes.map(
      (ticketType) => {
        return {
          name: ticketType.name,
          price: ticketType.price,
          description: ticketType.description,
          totalAvailable: ticketType.totalAvailable,
        };
      },
    );

    const request: CreateEventRequest = {
      name: eventData.name,
      start:
        eventData.startDate && eventData.startTime
          ? combineDateTime(eventData.startDate, eventData.startTime)
          : undefined,
      end:
        eventData.endDate && eventData.endTime
          ? combineDateTime(eventData.endDate, eventData.endTime)
          : undefined,
      venue: eventData.venueDetails,
      salesStart:
        eventData.salesStartDate && eventData.salesStartTime
          ? combineDateTime(eventData.salesStartDate, eventData.salesStartTime)
          : undefined,
      salesEnd:
        eventData.salesEndDate && eventData.salesEndTime
          ? combineDateTime(eventData.salesEndDate, eventData.salesEndTime)
          : undefined,
      status: eventData.status,
      ticketTypes: ticketTypes,
    };

    try {
      await createEvent(accessToken, request);
      navigate("/dashboard/events");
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

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(undefined);

    if (isLoading || !user || !user.access_token) {
      console.error("User not found!");
      return;
    }

    if (isEditMode) {
      if (!eventData.id) {
        setError("Event does not have an ID");
        return;
      }
      await handleEventUpdateSubmit(user.access_token, eventData.id);
    } else {
      await handleEventCreateSubmit(user.access_token);
    }
  };

  const handleAddTicketType = () => {
    setCurrentTicketType({
      id: undefined,
      name: "",
      price: 0,
      totalAvailable: 0,
      description: "",
    });
    setDialogOpen(true);
  };

  const handleSaveTicketType = () => {
    if (!currentTicketType) {
      return;
    }

    const newTicketTypes = [...eventData.ticketTypes];

    if (currentTicketType.id) {
      const index = newTicketTypes.findIndex(
        (t) => t.id === currentTicketType.id,
      );
      if (index !== -1) {
        newTicketTypes[index] = currentTicketType;
      }
    } else {
      newTicketTypes.push({
        ...currentTicketType,
        id: generateTempId(),
      });
    }

    updateField("ticketTypes", newTicketTypes);
    setDialogOpen(false);
  };

  const handleEditTicketType = (ticketType: TicketTypeData) => {
    setCurrentTicketType(ticketType);
    setDialogOpen(true);
  };

  const handleDeleteTicketType = (id: string | undefined) => {
    if (!id) {
      return;
    }
    updateField(
      "ticketTypes",
      eventData.ticketTypes.filter((t) => t.id !== id),
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-12">
      <NavBar />
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-8 space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent inline-block">
            {isEditMode ? "Edit Event" : "Create a New Event"}
          </h1>
          {isEditMode ? (
            <div className="space-y-1 pt-2 border-t border-border/40 text-xs text-muted-foreground font-medium">
              {eventData.id && (
                <p>ID: <span className="font-mono">{eventData.id}</span></p>
              )}
              {eventData.createdAt && (
                <p>
                  Created At: {format(eventData.createdAt, "PPP")}
                </p>
              )}
              {eventData.updatedAt && (
                <p>
                  Updated At: {format(eventData.updatedAt, "PPP")}
                </p>
              )}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">Fill out the form below to launch your event</p>
          )}
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-6 bg-card/20 border border-border/60 rounded-3xl p-6 md:p-8 backdrop-blur-md shadow-xl">
          {/* Event Name */}
          <div className="space-y-1.5">
            <label htmlFor="event-name" className="text-sm font-semibold tracking-wide">
              Event Name
            </label>
            <Input
              id="event-name"
              className="bg-background/60 border-border text-foreground rounded-xl h-11 focus-visible:ring-primary focus-visible:border-primary"
              placeholder="e.g. Summer Music Festival 2026"
              value={eventData.name}
              onChange={(e) => updateField("name", e.target.value)}
              required
            />
            <p className="text-muted-foreground text-xs font-medium">
              This is the public name of your event.
            </p>
          </div>

          {/* Event Start Date Time */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold tracking-wide block">Event Start</label>
            <DateTimeSelect
              date={eventData.startDate}
              setDate={(date) => updateField("startDate", date)}
              time={eventData.startTime}
              setTime={(time) => updateField("startTime", time)}
              enabled={eventDateEnabled}
              setEnabled={setEventDateEnabled}
            />
            <p className="text-muted-foreground text-xs font-medium">
              The date and time that the event starts.
            </p>
          </div>

          {/* Event End Date Time */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold tracking-wide block">Event End</label>
            <DateTimeSelect
              date={eventData.endDate}
              setDate={(date) => updateField("endDate", date)}
              time={eventData.endTime}
              setTime={(time) => updateField("endTime", time)}
              enabled={eventDateEnabled}
              setEnabled={setEventDateEnabled}
            />
            <p className="text-muted-foreground text-xs font-medium">
              The date and time that the event ends.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="venue-details" className="text-sm font-semibold tracking-wide">
              Venue Details
            </label>
            <Textarea
              id="venue-details"
              className="bg-background/60 border-border min-h-[100px] rounded-xl focus-visible:ring-primary focus-visible:border-primary"
              value={eventData.venueDetails}
              placeholder="e.g. Grand Plaza Arena, Room 304, San Francisco, CA"
              onChange={(e) => updateField("venueDetails", e.target.value)}
            />
            <p className="text-muted-foreground text-xs font-medium">
              Details about the venue, please include as much detail as possible.
            </p>
          </div>

          {/* Event Sales Start Date Time */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold tracking-wide block">Event Sales Start</label>
            <DateTimeSelect
              date={eventData.salesStartDate}
              setDate={(date) => updateField("salesStartDate", date)}
              time={eventData.salesStartTime}
              setTime={(time) => updateField("salesStartTime", time)}
              enabled={eventSalesDateEnabled}
              setEnabled={setEventSalesDateEnabled}
            />
            <p className="text-muted-foreground text-xs font-medium">
              The date and time that tickets are available to purchase for the event.
            </p>
          </div>

          {/* Event Sales End Date Time */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold tracking-wide block">Event Sales End</label>
            <DateTimeSelect
              date={eventData.salesEndDate}
              setDate={(date) => updateField("salesEndDate", date)}
              time={eventData.salesEndTime}
              setTime={(time) => updateField("salesEndTime", time)}
              enabled={eventSalesDateEnabled}
              setEnabled={setEventSalesDateEnabled}
            />
            <p className="text-muted-foreground text-xs font-medium">
              The date and time that tickets cease to be available.
            </p>
          </div>

          {/* Ticket Types */}
          <div>
            <Card className="bg-card/40 border-border text-foreground rounded-2xl overflow-hidden shadow-lg">
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <CardHeader className="pb-3 border-b border-border/40">
                  <div className="flex justify-between items-center">
                    <CardTitle className="flex gap-2 items-center text-sm font-bold">
                      <Ticket className="w-4 h-4 text-primary" />
                      Ticket Tiers
                    </CardTitle>
                    <Button
                      type="button"
                      onClick={() => handleAddTicketType()}
                      className="bg-secondary text-secondary-foreground border border-border/80 rounded-lg cursor-pointer h-9 text-xs"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Ticket Type
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 pt-4">
                  {eventData.ticketTypes.length === 0 ? (
                    <p className="text-center py-4 text-xs text-muted-foreground font-medium">No ticket types added yet. Please add at least one.</p>
                  ) : (
                    eventData.ticketTypes.map((ticketType) => {
                      return (
                        <div key={ticketType.id} className="bg-muted/40 w-full p-4 rounded-xl border border-border/40 flex justify-between items-center">
                          <div>
                            <div className="flex gap-3 items-center">
                              <p className="text-sm font-semibold">
                                {ticketType.name}
                              </p>
                              <Badge
                                variant="outline"
                                className="border-primary/30 text-primary bg-primary/5 font-semibold text-[10px]"
                              >
                                ${ticketType.price}
                              </Badge>
                            </div>
                            {ticketType.totalAvailable && (
                              <p className="text-muted-foreground text-xs mt-1">
                                {ticketType.totalAvailable} tickets available
                              </p>
                            )}
                          </div>
                          <div className="flex gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              className="h-8 w-8 p-0 cursor-pointer rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
                              onClick={() => handleEditTicketType(ticketType)}
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              className="h-8 w-8 p-0 cursor-pointer rounded-md hover:bg-destructive/10 text-destructive hover:text-destructive"
                              onClick={() =>
                                handleDeleteTicketType(ticketType.id)
                              }
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </CardContent>
                <DialogContent className="bg-card border-border text-foreground rounded-2xl max-w-md p-6">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-extrabold">Add Ticket Type</DialogTitle>
                    <DialogDescription className="text-muted-foreground">
                      Enter details of the ticket type tier.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4 py-2">
                    {/* Ticket Type Name */}
                    <div className="space-y-1.5">
                      <Label htmlFor="ticket-type-name" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Name</Label>
                      <Input
                        id="ticket-type-name"
                        className="bg-background/60 border-border focus-visible:ring-primary focus-visible:border-primary rounded-xl"
                        value={currentTicketType?.name}
                        onChange={(e) =>
                          setCurrentTicketType(
                            currentTicketType
                              ? { ...currentTicketType, name: e.target.value }
                              : undefined,
                          )
                        }
                        placeholder="e.g. General Admission, VIP"
                      />
                    </div>

                    <div className="flex gap-4">
                      {/* Price */}
                      <div className="space-y-1.5 w-full">
                        <Label htmlFor="ticket-type-price" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Price ($)</Label>
                        <Input
                          id="ticket-type-price"
                          type="number"
                          value={currentTicketType?.price}
                          onChange={(e) =>
                            setCurrentTicketType(
                              currentTicketType
                                ? {
                                    ...currentTicketType,
                                    price: Number.parseFloat(e.target.value),
                                  }
                                : undefined,
                            )
                          }
                          className="bg-background/60 border-border focus-visible:ring-primary focus-visible:border-primary rounded-xl"
                        />
                      </div>

                      {/* Total Available */}
                      <div className="space-y-1.5 w-full">
                        <Label htmlFor="ticket-type-total-available" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quantity</Label>
                        <Input
                          id="ticket-type-total-available"
                          type="number"
                          value={currentTicketType?.totalAvailable}
                          onChange={(e) =>
                            setCurrentTicketType(
                              currentTicketType
                                ? {
                                    ...currentTicketType,
                                    totalAvailable: Number.parseFloat(
                                      e.target.value,
                                    ),
                                  }
                                : undefined,
                            )
                          }
                          className="bg-background/60 border-border focus-visible:ring-primary focus-visible:border-primary rounded-xl"
                        />
                      </div>
                    </div>

                    {/* Ticket Type Description */}
                    <div className="space-y-1.5">
                      <Label htmlFor="ticket-type-description" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Description</Label>
                      <Textarea
                        id="ticket-type-description"
                        className="bg-background/60 border-border focus-visible:ring-primary focus-visible:border-primary rounded-xl min-h-[80px]"
                        value={currentTicketType?.description}
                        placeholder="Detail access benefits, entry times, or age limits..."
                        onChange={(e) =>
                          setCurrentTicketType(
                            currentTicketType
                              ? {
                                  ...currentTicketType,
                                  description: e.target.value,
                                }
                              : undefined,
                          )
                        }
                      />
                    </div>
                  </div>
                  <DialogFooter className="pt-2">
                    <Button
                      className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-bold px-6 rounded-xl hover:opacity-95 shadow-md shadow-primary/10 transition-all cursor-pointer w-full"
                      onClick={handleSaveTicketType}
                    >
                      Save Tier
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </Card>
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <Label className="text-sm font-semibold tracking-wide">Status</Label>
            <Select
              value={eventData.status}
              onValueChange={(value) => updateField("status", value)}
            >
              <SelectTrigger className="w-[180px] bg-background/60 border-border text-foreground rounded-xl focus:ring-primary focus:border-primary">
                <SelectValue placeholder="Select Event Status" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border text-foreground rounded-xl">
                <SelectItem value={EventStatusEnum.DRAFT} className="cursor-pointer">Draft</SelectItem>
                <SelectItem value={EventStatusEnum.PUBLISHED} className="cursor-pointer">Published</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-muted-foreground text-xs font-medium">
              Draft events are only visible to you. Published events are live on the search board.
            </p>
          </div>

          {error && (
            <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive rounded-xl">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="pt-2">
            <Button onClick={handleFormSubmit} className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-extrabold px-8 py-6 rounded-xl hover:opacity-95 shadow-lg shadow-primary/15 transition-all cursor-pointer hover:scale-[1.01] active:scale-[0.99] w-full sm:w-auto">
              {isEditMode ? "Update Event" : "Submit Event"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DashboardManageEventPage;
