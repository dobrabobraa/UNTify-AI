import {createClient} from '@supabase/supabase-js'
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const client=url && key ? createClient(url,key):null
export async function logout(){
 const {error}=await client.auth.signOut({scope:'local'})
 if(error){alert('Ошибка выхода / Шығу қатесі / Sign-out error');return}
 location.replace('/')
}
