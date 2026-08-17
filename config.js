// KNG DATABASE — Supabase configuration
//
// Fill these in with your own project's values from
// Supabase → Project Settings → API.
//
// The anon key is a PUBLIC key — it's meant to be visible in browser code
// and safe to commit/deploy. Access control is enforced by the Row Level
// Security policies on the `students` table and by Supabase Auth, not by
// hiding this key.
window.KNG_CONFIG = {
  SUPABASE_URL: 'https://rbkrborvmwsomltwpklz.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJia3Jib3J2bXdzb21sdHdwa2x6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY2NDk4NzYsImV4cCI6MjEwMjIyNTg3Nn0.H8Aa7HxEKnTeQOvIuqojXVOBYhpFi2x5D2-4-vhKeLM',
  // The single shared "editor" account used for the site's password gate.
  // Create this user in Supabase → Authentication → Users (see SETUP.md).
  // The email itself is never shown to visitors — only the password is.
  AUTH_EMAIL: 'killroad736@gmail.com',
};