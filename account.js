// Log in and sign up on patchflow.io. Passwords go straight to Supabase over HTTPS.
// The session is then handed to the app in the address's # part, which browsers never
// send to a server. It's the same way the app's own email links sign people in.
{
  const AUTH = 'https://mwlkwhjychrnidohhatx.supabase.co/auth/v1'
  const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im13bGt3aGp5Y2hybmlkb2hoYXR4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU4NTk2NjQsImV4cCI6MjA5MTQzNTY2NH0.VJwwo7QeUjk0rAeQxWIOT0gFFoLZEPMVphEVP3FvtiQ' // public by design, as in the app
  const APP = 'https://app.patchflow.io/auth'
  const $ = (id) => document.getElementById(id)
  const box = $('account')
  let mode = 'login'
  let busy = false

  const note = (text, bad = true) => { $('note').hidden = !text; $('note').textContent = text || ''; $('note').classList.toggle('bad', bad) }
  function show(next) {
    mode = next
    const fresh = mode === 'signup'
    $('account-title').textContent = fresh ? 'Create your account.' : 'Welcome back.'
    $('account-under').textContent = fresh ? 'Free during the beta. No card needed.' : 'Log in to your team’s workspace.'
    $('f-name').hidden = !fresh; $('name').required = fresh; $('legal').hidden = !fresh; $('forgot').hidden = fresh
    $('password').autocomplete = fresh ? 'new-password' : 'current-password'
    if (fresh) $('password').minLength = 8; else $('password').removeAttribute('minlength')
    $('password').placeholder = fresh ? 'At least 8 characters' : ''
    $('go').textContent = fresh ? 'Create account' : 'Log in'
    $('swap-text').textContent = fresh ? 'Already have an account?' : 'New to PatchFlow?'
    $('swap').textContent = fresh ? 'Log in' : 'Create an account'
    note('')
  }
  function open(next) {
    show(next)
    if (!box.open) box.showModal()
    $(next === 'signup' ? 'name' : 'email').focus()
  }

  async function ask(path, body) {
    const answer = await fetch(`${AUTH}/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify(body) })
    const said = await answer.json().catch(() => ({}))
    if (!answer.ok) throw Object.assign(new Error('refused'), { code: said.error_code || said.code, status: answer.status })
    return said
  }
  const SAID = {
    invalid_credentials: 'That email and password don’t match. Check them, or reset your password.',
    email_not_confirmed: 'Open the link we emailed you to confirm your address, then log in.',
    user_already_exists: 'There’s already an account with that email. Log in instead.',
    email_exists: 'There’s already an account with that email. Log in instead.',
    signup_disabled: 'New accounts are paused right now. Email hello@patchflow.io and we’ll set you up.',
    weak_password: 'That password is easy to guess. Try a longer one.',
    email_address_invalid: 'That email address doesn’t look right. Check it and try again.',
  }
  const inWords = (error) => SAID[error.code] || (error.status === 429 ? 'Too many tries in a row. Wait a minute, then try again.' : error.status ? 'That didn’t go through. Try again, or email hello@patchflow.io.' : 'Couldn’t reach PatchFlow. Check your connection and try again.')

  function enter(session) {
    const part = new URLSearchParams({ access_token: session.access_token, refresh_token: session.refresh_token, expires_in: session.expires_in, token_type: 'bearer' })
    if (session.expires_at) part.set('expires_at', session.expires_at)
    location.assign(`${APP}#${part}`)
  }
  async function work(run, label) {
    if (busy) return
    busy = true; $('go').disabled = true; note('')
    const was = $('go').textContent
    $('go').textContent = label
    try { await run() } catch (error) { note(inWords(error)) }
    busy = false; $('go').disabled = false; $('go').textContent = was
  }

  $('join').addEventListener('submit', (event) => {
    event.preventDefault()
    const [email, password, name] = [$('email').value.trim(), $('password').value, $('name').value.trim()]
    if (mode === 'login') return void work(async () => enter(await ask('token?grant_type=password', { email, password })), 'Logging in')
    void work(async () => {
      const made = await ask(`signup?redirect_to=${encodeURIComponent(APP)}`, { email, password, data: { full_name: name } })
      $('password').value = ''
      if (made.access_token) return enter(made)
      note(`Check ${email} for a link to finish signing up. If you already have an account, log in instead.`, false)
    }, 'Creating your account')
  })
  $('forgot').addEventListener('click', () => {
    const email = $('email')
    if (!email.value.trim() || !email.checkValidity()) { note('Enter your email address first.'); email.focus(); return }
    void work(async () => { await ask(`recover?redirect_to=${encodeURIComponent(APP)}`, { email: email.value.trim() }); note('Check your inbox for a password reset link.', false) }, 'Sending')
  })
  $('swap').addEventListener('click', () => open(mode === 'login' ? 'signup' : 'login'))
  document.querySelector('.peek').addEventListener('click', (event) => {
    const shown = $('password').type === 'text'
    $('password').type = shown ? 'password' : 'text'
    event.target.textContent = shown ? 'Show' : 'Hide'; event.target.setAttribute('aria-label', shown ? 'Show password' : 'Hide password')
  })
  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-account]')
    if (link && !event.metaKey && !event.ctrlKey) { event.preventDefault(); open(link.dataset.account) }
  })
  box.querySelector('.shut').addEventListener('click', () => box.close())
  // Pressing outside closes it, but dragging a selection out of a field doesn't.
  box.addEventListener('pointerdown', (event) => { const r = box.getBoundingClientRect(); if (event.target === box && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) box.close() })
  box.addEventListener('close', () => { $('password').value = ''; if (/^#(login|signup)$/.test(location.hash)) history.replaceState(null, '', location.pathname) })
  const fromAddress = () => { const want = location.hash.slice(1); if (want === 'login' || want === 'signup') open(want) }
  addEventListener('hashchange', fromAddress); fromAddress()
}
