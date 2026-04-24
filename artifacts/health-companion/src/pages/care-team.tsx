import { useListCareTeam } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Phone, MapPin, Building, UserCircle } from "lucide-react";

export default function CareTeam() {
  const { data: providers = [], isLoading } = useListCareTeam();

  if (isLoading) return <div className="p-6">Loading care team...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Care Team</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {providers.map((provider) => (
          <Card key={provider.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-start gap-3">
                <div className="p-2 bg-muted rounded-full">
                  <UserCircle className="w-6 h-6 text-muted-foreground" />
                </div>
                <div>
                  <div className="font-semibold">{provider.name}</div>
                  <div className="text-sm font-normal text-muted-foreground">{provider.specialty}</div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 mt-4 text-sm">
              <div className="flex items-center text-muted-foreground">
                <Building className="w-4 h-4 mr-2" />
                {provider.clinicName}
              </div>
              <div className="flex items-center text-muted-foreground">
                <Phone className="w-4 h-4 mr-2" />
                {provider.phone}
              </div>
              <div className="flex items-center text-muted-foreground">
                <MapPin className="w-4 h-4 mr-2" />
                {provider.city}, {provider.state}
              </div>
            </CardContent>
          </Card>
        ))}
        {providers.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            No care team providers found.
          </div>
        )}
      </div>
    </div>
  );
}
