import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface OnboardingQuestionnaireProps {
  userId: string;
  onComplete: () => void;
}

const OnboardingQuestionnaire = ({ userId, onComplete }: OnboardingQuestionnaireProps) => {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fitnessGoal: "",
    experienceLevel: "",
    workoutFrequency: "",
    preferredWorkoutTypes: [] as string[],
    dietaryPreferences: "",
    healthConditions: "",
  });

  const handleSubmit = async () => {
    try {
      const { error } = await supabase
        .from("questionnaire_responses")
        .insert({
          user_id: userId,
          fitness_goal: formData.fitnessGoal,
          experience_level: formData.experienceLevel,
          workout_frequency: formData.workoutFrequency,
          preferred_workout_types: formData.preferredWorkoutTypes,
          dietary_preferences: formData.dietaryPreferences,
          health_conditions: formData.healthConditions,
        });

      if (error) throw error;

      toast({
        title: "Profile Complete!",
        description: "Your fitness journey begins now.",
      });
      onComplete();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const workoutTypes = [
    "Weightlifting",
    "Cardio",
    "HIIT",
    "Yoga",
    "Pilates",
    "Swimming",
    "Cycling",
    "Running",
  ];

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">Let's Personalize Your Fitness Journey</CardTitle>
          <p className="text-muted-foreground">Step {step} of 4</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <Label className="text-lg font-semibold">What's your primary fitness goal?</Label>
              <RadioGroup value={formData.fitnessGoal} onValueChange={(value) => setFormData({ ...formData, fitnessGoal: value })}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="weight_loss" id="weight_loss" />
                  <Label htmlFor="weight_loss">Weight Loss</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="muscle_gain" id="muscle_gain" />
                  <Label htmlFor="muscle_gain">Muscle Gain</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="strength" id="strength" />
                  <Label htmlFor="strength">Build Strength</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="endurance" id="endurance" />
                  <Label htmlFor="endurance">Improve Endurance</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="general_fitness" id="general_fitness" />
                  <Label htmlFor="general_fitness">General Fitness</Label>
                </div>
              </RadioGroup>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <Label className="text-lg font-semibold">What's your experience level?</Label>
              <RadioGroup value={formData.experienceLevel} onValueChange={(value) => setFormData({ ...formData, experienceLevel: value })}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="beginner" id="beginner" />
                  <Label htmlFor="beginner">Beginner - Just starting out</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="intermediate" id="intermediate" />
                  <Label htmlFor="intermediate">Intermediate - Some experience</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="advanced" id="advanced" />
                  <Label htmlFor="advanced">Advanced - Experienced athlete</Label>
                </div>
              </RadioGroup>

              <Label className="text-lg font-semibold mt-6">How often can you work out?</Label>
              <RadioGroup value={formData.workoutFrequency} onValueChange={(value) => setFormData({ ...formData, workoutFrequency: value })}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="1-2" id="1-2" />
                  <Label htmlFor="1-2">1-2 times per week</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="3-4" id="3-4" />
                  <Label htmlFor="3-4">3-4 times per week</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="5+" id="5+" />
                  <Label htmlFor="5+">5+ times per week</Label>
                </div>
              </RadioGroup>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <Label className="text-lg font-semibold">What types of workouts do you enjoy?</Label>
              <div className="grid grid-cols-2 gap-4">
                {workoutTypes.map((type) => (
                  <div key={type} className="flex items-center space-x-2">
                    <Checkbox
                      id={type}
                      checked={formData.preferredWorkoutTypes.includes(type)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setFormData({
                            ...formData,
                            preferredWorkoutTypes: [...formData.preferredWorkoutTypes, type],
                          });
                        } else {
                          setFormData({
                            ...formData,
                            preferredWorkoutTypes: formData.preferredWorkoutTypes.filter((t) => t !== type),
                          });
                        }
                      }}
                    />
                    <Label htmlFor={type}>{type}</Label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="dietary" className="text-lg font-semibold">Dietary Preferences (Optional)</Label>
                <Textarea
                  id="dietary"
                  placeholder="E.g., vegetarian, vegan, keto, no restrictions..."
                  value={formData.dietaryPreferences}
                  onChange={(e) => setFormData({ ...formData, dietaryPreferences: e.target.value })}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="health" className="text-lg font-semibold">Health Conditions or Injuries (Optional)</Label>
                <Textarea
                  id="health"
                  placeholder="Any injuries or health conditions we should know about..."
                  value={formData.healthConditions}
                  onChange={(e) => setFormData({ ...formData, healthConditions: e.target.value })}
                  className="mt-2"
                />
              </div>
            </div>
          )}

          <div className="flex justify-between pt-4">
            {step > 1 && (
              <Button variant="outline" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            )}
            {step < 4 ? (
              <Button
                onClick={() => setStep(step + 1)}
                disabled={
                  (step === 1 && !formData.fitnessGoal) ||
                  (step === 2 && (!formData.experienceLevel || !formData.workoutFrequency))
                }
                className="ml-auto"
              >
                Next
              </Button>
            ) : (
              <Button onClick={handleSubmit} className="ml-auto">
                Complete Setup
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OnboardingQuestionnaire;