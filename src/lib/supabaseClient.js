import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://tohplseitmzxdcgrhkyx.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_uQ8121DIAwKzsuTPK2LuJg_WxLIaqMc'

export const supabase = createClient(supabaseUrl, supabaseKey)
