import { Home, Dumbbell, Apple, TrendingUp, Target, Award, MessageSquare, LogOut, Zap, ScanLine, Settings } from "lucide-react";
import { NavLink } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

const menuItems = [
  { title: "Dashboard", url: "/dashboard", icon: Home },
  { title: "Daily Workout", url: "/dashboard?tab=daily-workout", icon: Zap },
  { title: "Food Scanner", url: "/dashboard?tab=food-scanner", icon: ScanLine },
  { title: "Workouts", url: "/dashboard?tab=workouts", icon: Dumbbell },
  { title: "Nutrition", url: "/dashboard?tab=nutrition", icon: Apple },
  { title: "Progress", url: "/dashboard?tab=progress", icon: TrendingUp },
  { title: "Goals", url: "/dashboard?tab=goals", icon: Target },
  { title: "Records", url: "/dashboard?tab=records", icon: Award },
  { title: "AI Coach", url: "/dashboard?tab=coach", icon: MessageSquare },
  { title: "Settings", url: "/dashboard?tab=settings", icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const navigate = useNavigate();
  const { toast } = useToast();
  const collapsed = state === "collapsed";

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      navigate("/");
    }
  };

  return (
    <Sidebar className={collapsed ? "w-14" : "w-60"}>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className={collapsed ? "text-center" : ""}>
            {collapsed ? "BB" : "BodyBuilder"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url}>
                      <item.icon className={collapsed ? "mx-auto" : "mr-2 h-4 w-4"} />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              <SidebarMenuItem>
                <SidebarMenuButton onClick={handleSignOut}>
                  <LogOut className={collapsed ? "mx-auto" : "mr-2 h-4 w-4"} />
                  {!collapsed && <span>Sign Out</span>}
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}