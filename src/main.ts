import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js'
import './style.css'

const status = document.querySelector<HTMLParagraphElement>('#status')!
const message = document.querySelector<HTMLParagraphElement>('#message')!
const form = document.querySelector<HTMLFormElement>('#sign-in')!
const email = document.querySelector<HTMLInputElement>('#email')!
const password = document.querySelector<HTMLInputElement>('#password')!
const submit = document.querySelector<HTMLButtonElement>('#submit')!
const account = document.querySelector<HTMLElement>('#account')!
const guestEmail = document.querySelector<HTMLElement>('#guest-email')!
const signOut = document.querySelector<HTMLButtonElement>('#sign-out')!

function showError(text: string) {
  message.textContent = text
  message.hidden = text === ''
}

function renderSession(session: Session | null) {
  status.hidden = true
  form.hidden = session !== null
  account.hidden = session === null
  guestEmail.textContent = session?.user.email ?? ''
  if (session) password.value = ''
}

function connect(client: SupabaseClient) {
  // Supabase restores the stored session and reports subsequent changes.
  client.auth.onAuthStateChange((_event, session) => renderSession(session))

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (submit.disabled || !form.reportValidity()) return

    showError('')
    submit.disabled = true
    submit.textContent = 'Signing in…'
    try {
      const { error } = await client.auth.signInWithPassword({
        email: email.value.trim(),
        password: password.value,
      })
      if (error) {
        showError(error.code === 'invalid_credentials'
          ? 'Check your email address and password and try again.'
          : 'We couldn’t sign you in. Please try again.')
      }
    } catch {
      showError('We couldn’t sign you in. Please try again.')
    } finally {
      submit.disabled = false
      submit.textContent = 'Sign in'
    }
  })

  signOut.addEventListener('click', async () => {
    if (signOut.disabled) return

    showError('')
    signOut.disabled = true
    signOut.textContent = 'Signing out…'
    try {
      const { error } = await client.auth.signOut({ scope: 'local' })
      if (error) showError('We couldn’t sign you out. Please try again.')
    } catch {
      showError('We couldn’t sign you out. Please try again.')
    } finally {
      signOut.disabled = false
      signOut.textContent = 'Sign out'
    }
  })
}

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

try {
  if (!url || !key || url === 'https://your-project-ref.supabase.co' || !key.startsWith('sb_publishable_') || key === 'sb_publishable_replace_me') {
    throw new Error('Supabase configuration is missing or invalid')
  }

  connect(createClient(url, key))
} catch {
  status.hidden = true
  showError('Guest sign-in is unavailable until Supabase is configured.')
}
