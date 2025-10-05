-- Enable pg_cron extension for scheduled tasks
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule daily weight reminder at every hour (the function will check the user's preferred time)
SELECT cron.schedule(
  'send-daily-weight-reminders',
  '0 * * * *', -- Run every hour on the hour
  $$
  SELECT
    net.http_post(
      url:='https://jtiaxjitgnvzgsqhhspp.supabase.co/functions/v1/send-weight-reminder',
      headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp0aWF4aml0Z252emdzcWhoc3BwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk0Njg1NTMsImV4cCI6MjA3NTA0NDU1M30.2gDKKio-Hq90p2eapiS5DywbNAnJtH7N4XAJnRlP6f4"}'::jsonb,
      body:=concat('{"scheduled_run": "', now(), '"}')::jsonb
    ) as request_id;
  $$
);