import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ycsudtomourlvrbimkcu.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inljc3VkdG9tb3VybHZyYmlta2N1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYzNTc0NTIsImV4cCI6MjA5MTkzMzQ1Mn0.h1eK5mUjYNsrtv73lYlxcNNcNDNz8S8gKjb-SJtduJE'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
