import { useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Camera, Upload, Loader2, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface NutritionData {
  meal_name: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  confidence: string;
  items: string[];
}

const FoodScanner = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [nutritionData, setNutritionData] = useState<NutritionData | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [saved, setSaved] = useState(false);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File",
        description: "Please upload an image file",
        variant: "destructive",
      });
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
      analyzeFood(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const analyzeFood = async (imageData: string) => {
    setLoading(true);
    setSaved(false);
    setNutritionData(null);

    try {
      const { data, error } = await supabase.functions.invoke("food-scanner", {
        body: { imageData },
      });

      if (error) throw error;

      if (data.nutritionData) {
        setNutritionData(data.nutritionData);
        toast({
          title: "Food Analyzed!",
          description: `Found: ${data.nutritionData.meal_name}`,
        });
      }
    } catch (error: any) {
      console.error('Error analyzing food:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to analyze food",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const saveMeal = async () => {
    if (!nutritionData) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please sign in to save meals",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase.from("meals").insert({
        user_id: user.id,
        meal_type: "snack",
        meal_name: nutritionData.meal_name,
        calories: nutritionData.calories,
        protein_g: nutritionData.protein_g,
        carbs_g: nutritionData.carbs_g,
        fat_g: nutritionData.fat_g,
        notes: `AI Scanned - Confidence: ${nutritionData.confidence}\nItems: ${nutritionData.items.join(', ')}`,
      });

      if (error) throw error;

      setSaved(true);
      toast({
        title: "Meal Saved! 🍽️",
        description: "Nutrition data logged successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const reset = () => {
    setImagePreview(null);
    setNutritionData(null);
    setSaved(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">AI Food Scanner</h2>
        <p className="text-muted-foreground">
          Take a photo or upload an image of your food to get instant nutrition info
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="w-5 h-5" />
            Scan Your Food
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!imagePreview ? (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-4">
                  Upload a photo of your food to analyze
                </p>
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="food-upload"
                />
                <Label htmlFor="food-upload">
                  <Button asChild>
                    <span className="cursor-pointer">
                      <Upload className="w-4 h-4 mr-2" />
                      Choose Image
                    </span>
                  </Button>
                </Label>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative rounded-lg overflow-hidden">
                <img
                  src={imagePreview}
                  alt="Food to analyze"
                  className="w-full h-64 object-cover"
                />
              </div>

              {loading && (
                <div className="text-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                  <p className="text-muted-foreground">Analyzing your food...</p>
                </div>
              )}

              {nutritionData && !loading && (
                <Card className="bg-muted/50">
                  <CardHeader>
                    <CardTitle className="text-lg">{nutritionData.meal_name}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Confidence: <span className="font-medium capitalize">{nutritionData.confidence}</span>
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Calories</p>
                        <p className="text-2xl font-bold">{nutritionData.calories}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Protein</p>
                        <p className="text-2xl font-bold">{nutritionData.protein_g}g</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Carbs</p>
                        <p className="text-2xl font-bold">{nutritionData.carbs_g}g</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Fat</p>
                        <p className="text-2xl font-bold">{nutritionData.fat_g}g</p>
                      </div>
                    </div>

                    {nutritionData.items.length > 0 && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Detected Items:</p>
                        <div className="flex flex-wrap gap-2">
                          {nutritionData.items.map((item, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 bg-background rounded-full text-sm"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              <div className="flex gap-2">
                {nutritionData && !saved && (
                  <Button onClick={saveMeal} className="flex-1" size="lg">
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Save to Food Log
                  </Button>
                )}
                {saved && (
                  <div className="flex-1 bg-primary/10 border border-primary/20 text-primary p-3 rounded-lg text-center">
                    <CheckCircle2 className="w-5 h-5 inline mr-2" />
                    <span className="font-semibold">Saved!</span>
                  </div>
                )}
                <Button onClick={reset} variant="outline" size="lg">
                  Scan Another
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default FoodScanner;
