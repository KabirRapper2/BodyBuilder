import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Award, Trophy } from "lucide-react";

const PersonalRecords = () => {
  const { toast } = useToast();
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    exerciseName: "",
    recordType: "max_weight",
    value: "",
    unit: "kg",
  });

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("personal_records")
      .select("*")
      .eq("user_id", user.id)
      .order("achieved_at", { ascending: false });

    if (error) {
      console.error("Error loading records:", error);
    } else {
      setRecords(data || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("personal_records").insert({
      user_id: user.id,
      exercise_name: formData.exerciseName,
      record_type: formData.recordType,
      value: parseFloat(formData.value),
      unit: formData.unit,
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
        title: "Personal Record!",
        description: "Your achievement has been recorded.",
      });
      setFormData({
        exerciseName: "",
        recordType: "max_weight",
        value: "",
        unit: "kg",
      });
      loadRecords();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="w-5 h-5" />
          Personal Records
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Exercise</Label>
              <Input
                value={formData.exerciseName}
                onChange={(e) => setFormData({ ...formData, exerciseName: e.target.value })}
                placeholder="e.g., Bench Press"
                required
              />
            </div>
            <div>
              <Label>Record Type</Label>
              <Select value={formData.recordType} onValueChange={(value) => setFormData({ ...formData, recordType: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="max_weight">Max Weight</SelectItem>
                  <SelectItem value="max_reps">Max Reps</SelectItem>
                  <SelectItem value="fastest_time">Fastest Time</SelectItem>
                  <SelectItem value="longest_distance">Longest Distance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Value</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Unit</Label>
              <Select value={formData.unit} onValueChange={(value) => setFormData({ ...formData, unit: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kg">kg</SelectItem>
                  <SelectItem value="lbs">lbs</SelectItem>
                  <SelectItem value="reps">reps</SelectItem>
                  <SelectItem value="seconds">seconds</SelectItem>
                  <SelectItem value="minutes">minutes</SelectItem>
                  <SelectItem value="km">km</SelectItem>
                  <SelectItem value="miles">miles</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button type="submit" disabled={loading}>Record PR</Button>
        </form>

        <div className="space-y-2">
          <h3 className="font-semibold mb-2">Your Achievements</h3>
          {records.map((record) => (
            <div key={record.id} className="flex items-center justify-between p-3 bg-gradient-primary rounded-lg">
              <div className="flex items-center gap-3">
                <Trophy className="w-5 h-5 text-accent" />
                <div>
                  <p className="font-medium">{record.exercise_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {record.record_type.replace(/_/g, ' ')} • {record.value} {record.unit}
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {new Date(record.achieved_at).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default PersonalRecords;