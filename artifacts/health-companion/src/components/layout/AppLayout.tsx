import { Link, useLocation } from "wouter";
import { 
  Activity, 
  AlertCircle, 
  Calendar, 
  ClipboardList, 
  HeartPulse, 
  LayoutDashboard, 
  MapPin, 
  Pill, 
  Users 
} from "lucide-react";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider } from "@/components/ui/sidebar";

const NAV_ITEMS = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Appointments", url: "/appointments", icon: Calendar },
  { title: "Lab Results", url: "/labs", icon: ClipboardList },
  { title: "Prescriptions", url: "/prescriptions", icon: Pill },
  { title: "Adherence", url: "/adherence", icon: Activity },
  { title: "Pharmacies", url: "/pharmacies", icon: MapPin },
  { title: "Care Team", url: "/care-team", icon: Users },
  { title: "Emergency", url: "/emergency", icon: AlertCircle },
  { title: "Metrics", url: "/metrics", icon: HeartPulse },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <Sidebar>
          <SidebarContent>
            <div className="p-4">
              <h2 className="text-xl font-bold text-primary flex items-center gap-2">
                <HeartPulse className="w-6 h-6" />
                Health Companion
              </h2>
            </div>
            <SidebarGroup>
              <SidebarGroupLabel>Menu</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {NAV_ITEMS.map((item) => (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton asChild isActive={location === item.url}>
                        <Link href={item.url} className="flex items-center gap-2">
                          <item.icon className="w-4 h-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <main className="flex-1 overflow-auto bg-background p-6">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
