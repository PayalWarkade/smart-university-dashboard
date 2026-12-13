import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

console.log("Supabase URL available:", Boolean(supabaseUrl));
console.log("Supabase Key available:", Boolean(supabaseKey));

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);