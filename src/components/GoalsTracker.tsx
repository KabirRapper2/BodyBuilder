import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Target, Trash2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const GoalsTracker = () => {
  const { toast } = useToast();
  const [goals, setGoals] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    goalType: "",
    targetValue: "",
    currentValue: "",
    targetDate: "",
  });

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("fitness_goals")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading goals:", error);
    } else {
      setGoals(data || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("fitness_goals").insert({
      user_id: user.id,
      goal_type: formData.goalType,
      target_value: parseFloat(formData.targetValue),
      current_value: formData.currentValue ? parseFloat(formData.currentValue) : null,
      target_date: formData.targetDate || null,
    });

    setLoading(false);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Goal set!",
        description: "Your fitness goal has been recorded.",
      });
      setFormData({
        goalType: "",
        targetValue: "",
        currentValue: "",
        targetDate: "",
      });
      loadGoals();
    }
  };

  const deleteGoal = async (id: string) => {
    const { error } = await supabase.from("fitness_goals").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Deleted", description: "Goal removed." });
      loadGoals();
    }
  };

  const getProgress = (goal: any) => {
    if (!goal.current_value || !goal.target_value) return 0;
    return Math.min((goal.current_value / goal.target_value) * 100, 100);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5" />
          Fitness Goals
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Goal Type</Label>
              <Select value={formData.goalType} onValueChange={(value) => setFormData({ ...formData, goalType: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select goal type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weight_loss_kg">Weight Loss (kg)</SelectItem>
                  <SelectItem value="muscle_gain_kg">Muscle Gain (kg)</SelectItem>
                  <SelectItem value="body_fat_percentage">Body Fat %</SelectItem>
                  <SelectItem value="bench_press_kg">Bench Press (kg)</SelectItem>
                  <SelectItem value="squat_kg">Squat (kg)</SelectItem>
                  <SelectItem value="deadlift_kg">Deadlift (kg)</SelectItem>
                  <SelectItem value="run_5k_time">5K Run Time (min)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Target Value</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.targetValue}
                onChange={(e) => setFormData({ ...formData, targetValue: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Current Value (Optional)</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.currentValue}
                onChange={(e) => setFormData({ ...formData, currentValue: e.target.value })}
              />
            </div>
            <div>
              <Label>Target Date (Optional)</Label>
              <Input
                type="date"
                value={formData.targetDate}
                onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
              />
            </div>
          </div>

          <Button type="submit" disabled={loading}>Set Goal</Button>
        </form>

        <div className="space-y-4">
          <h3 className="font-semibold mb-2">Active Goals</h3>
          {goals.filter(g => g.status === 'active').map((goal) => (
            <div key={goal.id} className="p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-medium">{goal.goal_type.replace(/_/g, ' ').toUpperCase()}</p>
                  <p className="text-sm text-muted-foreground">
                    Target: {goal.target_value} {goal.target_date && `by ${new Date(goal.target_date).toLocaleDateString()}`}
                  </p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => deleteGoal(goal.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              {goal.current_value && (
                <div className="mt-2">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Progress</span>
                    <span>{getProgress(goal).toFixed(1)}%</span>
                  </div>
                  <Progress value={getProgress(goal)} />
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default GoalsTracker;