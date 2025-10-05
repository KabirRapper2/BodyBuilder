import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2 } from "lucide-react";

const MealTracker = () => {
  const { toast } = useToast();
  const [meals, setMeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    mealType: "breakfast",
    mealName: "",
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
    notes: "",
  });

  useEffect(() => {
    loadMeals();
  }, []);

  const loadMeals = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("meals")
      .select("*")
      .eq("user_id", user.id)
      .order("logged_at", { ascending: false })
      .limit(10);

    if (error) {
      console.error("Error loading meals:", error);
    } else {
      setMeals(data || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("meals").insert({
      user_id: user.id,
      meal_type: formData.mealType,
      meal_name: formData.mealName,
      calories: formData.calories ? parseInt(formData.calories) : null,
      protein_g: formData.protein ? parseFloat(formData.protein) : null,
      carbs_g: formData.carbs ? parseFloat(formData.carbs) : null,
      fat_g: formData.fat ? parseFloat(formData.fat) : null,
      notes: formData.notes,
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
        title: "Meal logged!",
        description: "Your meal has been recorded.",
      });
      setFormData({
        mealType: "breakfast",
        mealName: "",
        calories: "",
        protein: "",
        carbs: "",
        fat: "",
        notes: "",
      });
      loadMeals();
    }
  };

  const deleteMeal = async (id: string) => {
    const { error } = await supabase.from("meals").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Deleted", description: "Meal removed." });
      loadMeals();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Meal Tracker
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Meal Type</Label>
              <Select value={formData.mealType} onValueChange={(value) => setFormData({ ...formData, mealType: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="breakfast">Breakfast</SelectItem>
                  <SelectItem value="lunch">Lunch</SelectItem>
                  <SelectItem value="dinner">Dinner</SelectItem>
                  <SelectItem value="snack">Snack</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Meal Name</Label>
              <Input
                value={formData.mealName}
                onChange={(e) => setFormData({ ...formData, mealName: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <div>
              <Label>Calories</Label>
              <Input
                type="number"
                value={formData.calories}
                onChange={(e) => setFormData({ ...formData, calories: e.target.value })}
              />
            </div>
            <div>
              <Label>Protein (g)</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.protein}
                onChange={(e) => setFormData({ ...formData, protein: e.target.value })}
              />
            </div>
            <div>
              <Label>Carbs (g)</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.carbs}
                onChange={(e) => setFormData({ ...formData, carbs: e.target.value })}
              />
            </div>
            <div>
              <Label>Fat (g)</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.fat}
                onChange={(e) => setFormData({ ...formData, fat: e.target.value })}
              />
            </div>
          </div>

          <div>
            <Label>Notes</Label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <Button type="submit" disabled={loading}>Log Meal</Button>
        </form>

        <div className="space-y-2">
          <h3 className="font-semibold mb-2">Recent Meals</h3>
          {meals.map((meal) => (
            <div key={meal.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div>
                <p className="font-medium">{meal.meal_name}</p>
                <p className="text-sm text-muted-foreground">
                  {meal.meal_type} • {meal.calories || 0} cal
                  {meal.protein_g && ` • ${meal.protein_g}g protein`}
                </p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => deleteMeal(meal.id)}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default MealTracker;