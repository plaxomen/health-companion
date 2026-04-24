import { useGetEmergencyProfile } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Emergency() {
  const { data: profile, isLoading } = useGetEmergencyProfile();

  if (isLoading) return <div className="p-6">Loading emergency profile...</div>;

  if (!profile) return <div className="p-6">No emergency profile configured.</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight text-destructive">Emergency Profile</h1>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-destructive/20 shadow-sm">
          <CardHeader className="bg-destructive/5 pb-4">
            <CardTitle className="text-destructive">Critical Information</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div>
              <div className="text-sm text-muted-foreground font-medium mb-1">Blood Type</div>
              <div className="text-xl font-bold text-red-600">{profile.bloodType || 'Unknown'}</div>
            </div>
            
            <div>
              <div className="text-sm text-muted-foreground font-medium mb-2">Allergies</div>
              <div className="flex flex-wrap gap-2">
                {profile.allergies?.map((allergy, i) => (
                  <Badge key={i} variant="destructive">{allergy}</Badge>
                )) || <span className="text-sm">None recorded</span>}
              </div>
            </div>
            
            <div>
              <div className="text-sm text-muted-foreground font-medium mb-2">Current Conditions</div>
              <div className="flex flex-wrap gap-2">
                {profile.currentConditions?.map((condition, i) => (
                  <Badge key={i} variant="secondary">{condition}</Badge>
                )) || <span className="text-sm">None recorded</span>}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Emergency Contacts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-2">
              {profile.emergencyContacts?.map((contact, i) => (
                <div key={i} className="flex justify-between items-center py-2 border-b last:border-0">
                  <div>
                    <div className="font-medium">{contact.name}</div>
                    <div className="text-xs text-muted-foreground">{contact.relationship}</div>
                  </div>
                  <div className="font-medium">{contact.phone}</div>
                </div>
              )) || <div className="text-sm text-muted-foreground">No contacts added</div>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Insurance Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pt-2 text-sm">
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Provider:</span>
                <span className="font-medium">{profile.insuranceProvider || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Member ID:</span>
                <span className="font-medium">{profile.insuranceMemberId || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Group ID:</span>
                <span className="font-medium">{profile.insuranceGroupId || 'N/A'}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
