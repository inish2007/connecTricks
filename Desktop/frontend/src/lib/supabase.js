import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://mxbclrmoemxiedvqinzy.supabase.co';
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im14YmNscm1vZW14aWVkdnFpbnp5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcyNDM1NzksImV4cCI6MjEwMjgxOTU3OX0.Gm4CTDIMBKdGVhywc0YONeBACJBLOyE77KctDvddAmA';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

