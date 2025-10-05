import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Play, Pause, Square } from "lucide-react";

const FastingTimer = () => {
  const [isActive, setIsActive] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentFastId, setCurrentFastId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadActiveFast();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isActive && startTime) {
      interval = setInterval(() => {
        const now = new Date();
        const diff = Math.floor((now.getTime() - startTime.getTime()) / 1000);
        setElapsedTime(diff);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isActive, startTime]);

  const loadActiveFast = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("fasting_logs")
      .select("*")
      .eq("user_id", user.id)
      .is("ended_at", null)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("Error loading active fast:", error);
      return;
    }

    if (data) {
      setCurrentFastId(data.id);
      setStartTime(new Date(data.started_at));
      setIsActive(true);
      const now = new Date();
      const diff = Math.floor((now.getTime() - new Date(data.started_at).getTime()) / 1000);
      setElapsedTime(diff);
    }
  };

  const startFast = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const now = new Date();
    const { data, error } = await supabase
      .from("fasting_logs")
      .insert({
        user_id: user.id,
        started_at: now.toISOString(),
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Error",
        description: "Failed to start fast",
        variant: "destructive",
      });
      return;
    }

    setCurrentFastId(data.id);
    setStartTime(now);
    setIsActive(true);
    setElapsedTime(0);
    
    toast({
      title: "Fast started!",
      description: "Your fasting timer is now running.",
    });
  };

  const endFast = async () => {
    if (!currentFastId) return;

    const now = new Date();
    const durationHours = elapsedTime / 3600;

    const { error } = await supabase
      .from("fasting_logs")
      .update({
        ended_at: now.toISOString(),
        duration_hours: durationHours,
      })
      .eq("id", currentFastId);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to end fast",
        variant: "destructive",
      });
      return;
    }

    setIsActive(false);
    setStartTime(null);
    setElapsedTime(0);
    setCurrentFastId(null);
    
    toast({
      title: "Fast completed!",
      description: `You fasted for ${Math.floor(durationHours)} hours and ${Math.floor((durationHours % 1) * 60)} minutes.`,
    });
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Play className="w-5 h-5 text-primary" />
          Fasting Timer
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center">
          <div className={`text-6xl font-bold font-mono ${isActive ? "text-primary animate-pulse-slow" : "text-muted-foreground"}`}>
            {formatTime(elapsedTime)}
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {isActive ? "Fast in progress" : "Ready to start"}
          </p>
        </div>

        <div className="flex gap-3">
          {!isActive ? (
            <Button
              onClick={startFast}
              variant="hero"
              className="flex-1"
            >
              <Play className="w-4 h-4 mr-2" />
              Start Fast
            </Button>
          ) : (
            <Button
              onClick={endFast}
              variant="destructive"
              className="flex-1"
            >
              <Square className="w-4 h-4 mr-2" />
              End Fast
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default FastingTimer;
