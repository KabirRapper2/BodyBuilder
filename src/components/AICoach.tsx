import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, Send } from "lucide-react";

const AICoach = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [conversation, setConversation] = useState<Array<{ role: string; content: string }>>([]);
  const [userContext, setUserContext] = useState<any>(null);

  useEffect(() => {
    loadUserContext();
  }, []);

  const loadUserContext = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("questionnaire_responses")
      .select("*")
      .eq("user_id", user.id)
      .single();

    setUserContext(data);
  };

  const handleSend = async () => {
    if (!message.trim()) return;

    const userMessage = { role: "user", content: message };
    setConversation(prev => [...prev, userMessage]);
    setMessage("");
    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("fitness-coach", {
        body: {
          message,
          context: {
            fitnessGoal: userContext?.fitness_goal,
            experienceLevel: userContext?.experience_level,
            workoutFrequency: userContext?.workout_frequency,
            preferredWorkouts: userContext?.preferred_workout_types,
            dietaryPreferences: userContext?.dietary_preferences,
          },
        },
      });

      if (error) throw error;

      const aiMessage = { role: "assistant", content: data.response };
      setConversation(prev => [...prev, aiMessage]);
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

  const quickQuestions = [
    "What's a good workout split for building muscle?",
    "How can I improve my bench press?",
    "What should I eat post-workout?",
    "Create a weekly meal plan for weight loss",
  ];

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          AI Fitness Coach
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {conversation.length === 0 && (
            <div className="space-y-2">
              <p className="text-muted-foreground mb-4">
                Ask me anything about fitness, nutrition, or training! Here are some ideas:
              </p>
              <div className="grid grid-cols-1 gap-2">
                {quickQuestions.map((q, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    onClick={() => setMessage(q)}
                    className="text-left justify-start h-auto py-3"
                  >
                    {q}
                  </Button>
                ))}
              </div>
            </div>
          )}
          {conversation.map((msg, i) => (
            <div
              key={i}
              className={`p-4 rounded-lg ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground ml-8"
                  : "bg-muted mr-8"
              }`}
            >
              <p className="text-sm font-semibold mb-1">
                {msg.role === "user" ? "You" : "AI Coach"}
              </p>
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          ))}
          {loading && (
            <div className="p-4 rounded-lg bg-muted mr-8">
              <p className="text-sm font-semibold mb-1">AI Coach</p>
              <p className="animate-pulse">Thinking...</p>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask your fitness question..."
            className="resize-none"
            rows={2}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          <Button onClick={handleSend} disabled={loading || !message.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default AICoach;