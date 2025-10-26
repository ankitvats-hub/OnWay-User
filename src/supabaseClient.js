import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://hextwqbjuzunqubcaqqx.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhleHR3cWJqdXp1bnF1YmNhcXF4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAwMzI1NDQsImV4cCI6MjA3NTYwODU0NH0.scSXxQzskTVcDaOzgzx1PRZx9olNxxUAdf1xrllyqNw";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
