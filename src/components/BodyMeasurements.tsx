import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Ruler } from "lucide-react";

const BodyMeasurements = () => {
  const { toast } = useToast();
  const [measurements, setMeasurements] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    chest: "",
    waist: "",
    hips: "",
    biceps: "",
    thighs: "",
    calves: "",
  });

  useEffect(() => {
    loadMeasurements();
  }, []);

  const loadMeasurements = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("body_measurements")
      .select("*")
      .eq("user_id", user.id)
      .order("measured_at", { ascending: false })
      .limit(5);

    if (error) {
      console.error("Error loading measurements:", error);
    } else {
      setMeasurements(data || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("body_measurements").insert({
      user_id: user.id,
      chest_cm: formData.chest ? parseFloat(formData.chest) : null,
      waist_cm: formData.waist ? parseFloat(formData.waist) : null,
      hips_cm: formData.hips ? parseFloat(formData.hips) : null,
      biceps_cm: formData.biceps ? parseFloat(formData.biceps) : null,
      thighs_cm: formData.thighs ? parseFloat(formData.thighs) : null,
      calves_cm: formData.calves ? parseFloat(formData.calves) : null,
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
        title: "Measurements saved!",
        description: "Your body measurements have been recorded.",
      });
      setFormData({
        chest: "",
        waist: "",
        hips: "",
        biceps: "",
        thighs: "",
        calves: "",
      });
      loadMeasurements();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Ruler className="w-5 h-5" />
          Body Measurements
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Chest (cm)</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.chest}
                onChange={(e) => setFormData({ ...formData, chest: e.target.value })}
              />
            </div>
            <div>
              <Label>Waist (cm)</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.waist}
                onChange={(e) => setFormData({ ...formData, waist: e.target.value })}
              />
            </div>
            <div>
              <Label>Hips (cm)</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.hips}
                onChange={(e) => setFormData({ ...formData, hips: e.target.value })}
              />
            </div>
            <div>
              <Label>Biceps (cm)</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.biceps}
                onChange={(e) => setFormData({ ...formData, biceps: e.target.value })}
              />
            </div>
            <div>
              <Label>Thighs (cm)</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.thighs}
                onChange={(e) => setFormData({ ...formData, thighs: e.target.value })}
              />
            </div>
            <div>
              <Label>Calves (cm)</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.calves}
                onChange={(e) => setFormData({ ...formData, calves: e.target.value })}
              />
            </div>
          </div>

          <Button type="submit" disabled={loading}>Record Measurements</Button>
        </form>

        <div className="space-y-2">
          <h3 className="font-semibold mb-2">Recent Measurements</h3>
          {measurements.map((m) => (
            <div key={m.id} className="p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">
                {new Date(m.measured_at).toLocaleDateString()}
              </p>
              <div className="grid grid-cols-3 gap-2 text-sm">
                {m.chest_cm && <span>Chest: {m.chest_cm}cm</span>}
                {m.waist_cm && <span>Waist: {m.waist_cm}cm</span>}
                {m.hips_cm && <span>Hips: {m.hips_cm}cm</span>}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default BodyMeasurements;