import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Dumbbell, Plus } from "lucide-react";

const WorkoutLogger = () => {
  const [workoutType, setWorkoutType] = useState("");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("workouts")
      .insert({
        user_id: user.id,
        workout_type: workoutType,
        duration_minutes: parseInt(duration) || null,
        notes,
      });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to log workout",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Workout logged!",
        description: "Keep crushing it!",
      });
      setWorkoutType("");
      setDuration("");
      setNotes("");
    }

    setLoading(false);
  };

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Dumbbell className="w-5 h-5 text-accent" />
          Quick Workout Log
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="workoutType">Workout Type</Label>
            <Input
              id="workoutType"
              placeholder="e.g., Chest & Triceps"
              value={workoutType}
              onChange={(e) => setWorkoutType(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="duration">Duration (minutes)</Label>
            <Input
              id="duration"
              type="number"
              placeholder="60"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="How did it go? Any PRs?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          <Button
            type="submit"
            variant="accent"
            className="w-full"
            disabled={loading}
          >
            <Plus className="w-4 h-4 mr-2" />
            {loading ? "Logging..." : "Log Workout"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default WorkoutLogger;
