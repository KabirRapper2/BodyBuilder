import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Zap, Sparkles, CheckCircle2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

const DailyWorkout = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [mood, setMood] = useState("");
  const [energy, setEnergy] = useState([50]);
  const [generatedWorkout, setGeneratedWorkout] = useState<string | null>(null);
  const [workoutCompleted, setWorkoutCompleted] = useState(false);

  const generateWorkout = async () => {
    if (!mood.trim()) {
      toast({
        title: "Missing Information",
        description: "Please describe your mood",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setWorkoutCompleted(false);

    try {
      const { data, error } = await supabase.functions.invoke("fitness-coach", {
        body: {
          message: `Generate a workout routine for today based on:
- Mood: ${mood}
- Energy Level: ${energy[0]}/100

Please provide a specific workout with exercises, sets, reps, and rest periods. Make it match my energy level and mood. Keep it practical and achievable.`,
          context: {},
        },
      });

      if (error) throw error;

      setGeneratedWorkout(data.response);
      toast({
        title: "Workout Generated!",
        description: "Your personalized workout is ready",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const completeWorkout = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.from("workouts").insert({
        user_id: user.id,
        workout_type: "Daily AI Workout",
        notes: `Mood: ${mood}\nEnergy: ${energy[0]}/100\n\n${generatedWorkout}`,
        duration_minutes: 45,
      });

      if (error) throw error;

      setWorkoutCompleted(true);
      toast({
        title: "Workout Completed! 💪",
        description: "Great job! Keep crushing it!",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const energyLabels = ["Low Energy", "Moderate Energy", "High Energy", "Peak Energy"];
  const getEnergyLabel = (value: number) => {
    if (value < 25) return energyLabels[0];
    if (value < 50) return energyLabels[1];
    if (value < 75) return energyLabels[2];
    return energyLabels[3];
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Daily Workout</h2>
        <p className="text-muted-foreground">
          Get a personalized AI-generated workout based on your current mood and energy
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            AI Workout Generator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="mood">How are you feeling today?</Label>
            <Textarea
              id="mood"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              placeholder="e.g., motivated, tired, stressed, pumped, lazy..."
              rows={3}
            />
          </div>

          <div className="space-y-3">
            <Label>Energy Level: {energy[0]}%</Label>
            <Slider
              value={energy}
              onValueChange={setEnergy}
              max={100}
              step={5}
              className="w-full"
            />
            <p className="text-sm text-muted-foreground">{getEnergyLabel(energy[0])}</p>
          </div>

          <Button
            onClick={generateWorkout}
            disabled={loading || !mood.trim()}
            className="w-full"
            size="lg"
          >
            <Zap className="w-4 h-4 mr-2" />
            {loading ? "Generating..." : "Generate My Workout"}
          </Button>
        </CardContent>
      </Card>

      {generatedWorkout && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Your Workout for Today
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="whitespace-pre-wrap bg-muted p-4 rounded-lg">
              {generatedWorkout}
            </div>

            {!workoutCompleted ? (
              <Button onClick={completeWorkout} className="w-full" size="lg">
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Mark as Completed
              </Button>
            ) : (
              <div className="bg-primary/10 border border-primary/20 text-primary p-4 rounded-lg text-center">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2" />
                <p className="font-semibold">Workout Completed! 🎉</p>
                <p className="text-sm">You're crushing it! Come back tomorrow for another workout.</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DailyWorkout;
