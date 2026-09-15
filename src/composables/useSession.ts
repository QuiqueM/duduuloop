import { computed, ref } from 'vue'
import type { Session } from '@supabase/supabase-js'
import { isConfigured, supabase } from '@/lib/supabase'

const session = ref<Session | null>(null)
const userId = computed(() => session.value?.user.id ?? null)
const isSignedIn = computed(() => session.value !== null)

/**
 * Se resuelve cuando ya sabemos si hay sesion guardada o no. El guard del
 * router la espera para no mandar a /login a alguien que si tiene sesion.
 */
const sessionReady: Promise<void> = (async () => {
  if (!isConfigured) return
  const { data } = await supabase.auth.getSession()
  session.value = data.session
  supabase.auth.onAuthStateChange((_event, next) => {
    session.value = next
  })
})()

/** Traduce los errores de Supabase a algo que se entienda en la tienda. */
function friendlyError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('invalid login credentials')) return 'Correo o contraseña incorrectos.'
  if (m.includes('email not confirmed')) return 'Falta confirmar el correo desde la liga que te llegó.'
  if (m.includes('failed to fetch') || m.includes('network')) return 'Sin conexión con el servidor. Revisa tu internet.'
  return message
}

async function signIn(email: string, password: string): Promise<string | null> {
  if (!isConfigured) return 'Faltan las credenciales de Supabase en .env.local.'
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })
  return error ? friendlyError(error.message) : null
}

async function signOut(): Promise<void> {
  await supabase.auth.signOut()
}

export function useSession() {
  return { session, userId, isSignedIn, sessionReady, signIn, signOut }
}

export { isSignedIn, sessionReady, userId }
