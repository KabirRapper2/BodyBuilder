import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { User, Session } from "@supabase/supabase-js";
import { Dumbbell, Timer, TrendingUp } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import OnboardingQuestionnaire from "@/components/OnboardingQuestionnaire";
import FastingTimer from "@/components/FastingTimer";
import WorkoutLogger from "@/components/WorkoutLogger";
import WeightTracker from "@/components/WeightTracker";
import MealTracker from "@/components/MealTracker";
import BodyMeasurements from "@/components/BodyMeasurements";
import GoalsTracker from "@/components/GoalsTracker";
import PersonalRecords from "@/components/PersonalRecords";
import AICoach from "@/components/AICoach";
import DailyWorkout from "@/components/DailyWorkout";
import FoodScanner from "@/components/FoodScanner";
import NotificationSettings from "@/components/NotificationSettings";

const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [questionnaire, setQuestionnaire] = useState<any>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (!session) {
          navigate("/auth");
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (!session) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (user) {
      loadProfile();
      checkQuestionnaire();
    }
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (error) {
      console.error("Error loading profile:", error);
    } else {
      setProfile(data);
    }
  };

  const checkQuestionnaire = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from("questionnaire_responses")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (error && error.code !== "PGRST116") {
      console.error("Error loading questionnaire:", error);
    } else if (!data) {
      setShowOnboarding(true);
    } else {
      setQuestionnaire(data);
    }
  };

  if (!user) {
    return null;
  }

  if (showOnboarding) {
    return (
      <OnboardingQuestionnaire
        userId={user.id}
        onComplete={() => {
          setShowOnboarding(false);
          checkQuestionnaire();
        }}
      />
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case "daily-workout":
        return <DailyWorkout />;
      case "food-scanner":
        return <FoodScanner />;
      case "settings":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">Settings</h2>
              <p className="text-muted-foreground">Manage your app preferences</p>
            </div>
            <NotificationSettings />
          </div>
        );
      case "nutrition":
        return (
          <div className="space-y-6">
            <MealTracker />
          </div>
        );
      case "progress":
        return (
          <div className="space-y-6">
            <WeightTracker />
            <BodyMeasurements />
          </div>
        );
      case "goals":
        return <GoalsTracker />;
      case "records":
        return <PersonalRecords />;
      case "coach":
        return <AICoach />;
      case "workouts":
        return (
          <div className="space-y-6">
            <WorkoutLogger />
          </div>
        );
      default:
        return (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
              <StatsCard
                icon={<Timer className="w-6 h-6" />}
                title="Total Fasts"
                value="0"
                subtitle="This week"
              />
              <StatsCard
                icon={<Dumbbell className="w-6 h-6" />}
                title="Workouts"
                value="0"
                subtitle="This week"
              />
              <StatsCard
                icon={<TrendingUp className="w-6 h-6" />}
                title="Progress"
                value="0%"
                subtitle="Streak active"
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <FastingTimer />
              <WorkoutLogger />
            </div>

            <div className="mt-6">
              <WeightTracker />
            </div>
          </>
        );
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-hero">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <header className="border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-50">
            <div className="container mx-auto px-4 py-4 flex items-center gap-3">
              <SidebarTrigger />
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-primary">
                  <Dumbbell className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">BodyBuilder</h1>
                  <p className="text-sm text-muted-foreground">
                    Welcome, {profile?.display_name || user.email}
                  </p>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 container mx-auto px-4 py-8">
            {renderContent()}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

interface StatsCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  subtitle: string;
}

const StatsCard = ({ icon, title, value, subtitle }: StatsCardProps) => {
  return (
    <Card className="border-border hover:border-primary/50 transition-colors">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="text-primary">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
      </CardContent>
    </Card>
  );
};

export default Dashboard;
