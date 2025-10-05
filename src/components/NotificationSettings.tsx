import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Bell, BellOff, Save } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";

const NotificationSettings = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [email, setEmail] = useState("");
  const [time, setTime] = useState("08:00");
  const [hasPreferences, setHasPreferences] = useState(false);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      setEmail(user.email || "");

      const { data, error } = await supabase
        .from("notification_preferences")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setHasPreferences(true);
        setEnabled(data.daily_weigh_in_enabled);
        setEmail(data.email);
        // Convert HH:MM:SS to HH:MM for input
        setTime(data.notification_time.substring(0, 5));
      }
    } catch (error: any) {
      console.error("Error loading preferences:", error);
    }
  };

  const savePreferences = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please sign in to save preferences",
          variant: "destructive",
        });
        return;
      }

      if (!email) {
        toast({
          title: "Email Required",
          description: "Please enter your email address",
          variant: "destructive",
        });
        return;
      }

      const preferences = {
        user_id: user.id,
        daily_weigh_in_enabled: enabled,
        notification_time: `${time}:00`,
        email,
      };

      const { error } = hasPreferences
        ? await supabase
            .from("notification_preferences")
            .update(preferences)
            .eq("user_id", user.id)
        : await supabase
            .from("notification_preferences")
            .insert(preferences);

      if (error) throw error;

      setHasPreferences(true);
      toast({
        title: "Settings Saved!",
        description: enabled 
          ? `You'll receive daily reminders at ${time}` 
          : "Daily reminders are disabled",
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Notification Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="daily-reminder" className="text-base">
              Daily Weight Reminder
            </Label>
            <p className="text-sm text-muted-foreground">
              Get a daily email reminder to log your weight
            </p>
          </div>
          <Switch
            id="daily-reminder"
            checked={enabled}
            onCheckedChange={setEnabled}
          />
        </div>

        {enabled && (
          <>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
              />
              <p className="text-xs text-muted-foreground">
                Make sure this email is verified in Resend
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="time">Reminder Time (UTC)</Label>
              <Input
                id="time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                You'll receive a reminder at this time every day
              </p>
            </div>
          </>
        )}

        <Button onClick={savePreferences} disabled={loading} className="w-full">
          <Save className="w-4 h-4 mr-2" />
          {loading ? "Saving..." : "Save Settings"}
        </Button>

        {!enabled && (
          <div className="bg-muted p-4 rounded-lg flex items-start gap-3">
            <BellOff className="w-5 h-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm font-medium">Notifications Disabled</p>
              <p className="text-xs text-muted-foreground">
                Enable notifications to get daily reminders
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default NotificationSettings;
