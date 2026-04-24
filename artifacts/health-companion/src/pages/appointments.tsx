import { useListAppointments } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Clock, MapPin, User } from "lucide-react";

export default function Appointments() {
  const { data: appointments = [], isLoading } = useListAppointments();

  if (isLoading) return <div className="p-6">Loading appointments...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {appointments.map((apt) => (
          <Card key={apt.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex justify-between items-start">
                <span className="font-semibold">{apt.specialty}</span>
                <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full capitalize">
                  {apt.status}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center text-sm text-muted-foreground">
                <User className="w-4 h-4 mr-2" />
                {apt.providerName}
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <CalendarIcon className="w-4 h-4 mr-2" />
                {format(new Date(apt.dateTime), "MMM d, yyyy")}
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <Clock className="w-4 h-4 mr-2" />
                {format(new Date(apt.dateTime), "h:mm a")}
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 mr-2" />
                {apt.location}
              </div>
            </CardContent>
          </Card>
        ))}
        {appointments.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            No appointments found.
          </div>
        )}
      </div>
    </div>
  );
}
