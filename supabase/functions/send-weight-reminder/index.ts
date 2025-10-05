import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");



const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get current UTC time
    const now = new Date();
    const currentHour = now.getUTCHours();
    const currentMinute = now.getUTCMinutes();

    console.log(`Running at ${currentHour}:${currentMinute} UTC`);

    // Get all users who have notifications enabled
    // We'll check for notifications within the current hour
    const { data: preferences, error: prefError } = await supabase
      .from('notification_preferences')
      .select('*')
      .eq('daily_weigh_in_enabled', true);

    if (prefError) {
      console.error('Error fetching preferences:', prefError);
      throw prefError;
    }

    if (!preferences || preferences.length === 0) {
      console.log('No users with notifications enabled');
      return new Response(
        JSON.stringify({ message: 'No notifications to send' }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    console.log(`Found ${preferences.length} users with notifications enabled`);

    const emailPromises = preferences.map(async (pref) => {
      // Parse the notification time (stored as HH:MM:SS)
      const [hour, minute] = pref.notification_time.split(':').map(Number);
      
      // Check if it's time to send (within current hour)
      if (hour === currentHour) {
        console.log(`Sending notification to ${pref.email}`);
        
        try {
          // Use Resend API directly via fetch
          const emailResponse = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${RESEND_API_KEY}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: "BodyBuilder <onboarding@resend.dev>",
              to: [pref.email],
              subject: "⚖️ Time to Log Your Weight!",
              html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                  <h1 style="color: #333;">Daily Weight Check-In</h1>
                  <p style="font-size: 16px; color: #666;">
                    Hey there! 💪
                  </p>
                  <p style="font-size: 16px; color: #666;">
                    It's time to log your weight for today. Consistency is key to tracking your fitness journey!
                  </p>
                  <div style="text-align: center; margin: 30px 0;">
                    <a href="${supabaseUrl.replace('.supabase.co', '.lovable.app')}/dashboard?tab=progress" 
                       style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                      Log My Weight
                    </a>
                  </div>
                  <p style="font-size: 14px; color: #999;">
                    Don't want these reminders? You can turn them off in your notification settings.
                  </p>
                </div>
              `,
            }),
          });

          if (!emailResponse.ok) {
            throw new Error(`Resend API error: ${emailResponse.status}`);
          }

          const emailData = await emailResponse.json();
          console.log(`Email sent to ${pref.email}:`, emailData);
          return { email: pref.email, success: true };
        } catch (emailError) {
          console.error(`Failed to send email to ${pref.email}:`, emailError);
          return { email: pref.email, success: false, error: emailError };
        }
      } else {
        console.log(`Skipping ${pref.email} - scheduled for ${hour}:${minute}, current time is ${currentHour}:${currentMinute}`);
        return { email: pref.email, skipped: true };
      }
    });

    const results = await Promise.all(emailPromises);
    const sent = results.filter(r => r.success).length;
    const failed = results.filter(r => r.success === false).length;
    const skipped = results.filter(r => r.skipped).length;

    console.log(`Notification run complete: ${sent} sent, ${failed} failed, ${skipped} skipped`);

    return new Response(
      JSON.stringify({ 
        sent, 
        failed, 
        skipped,
        results 
      }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" }, 
        status: 200 
      }
    );

  } catch (error: any) {
    console.error("Error in send-weight-reminder function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});
