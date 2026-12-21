import 'server-only'

/**
 * Envoi d'emails transactionnels via l'API REST de Resend (https://resend.com).
 * Variables : RESEND_API_KEY, EMAIL_FROM (ex. « JoeLyrics <no-reply@votre-domaine> »).
 * Sans clé : en développement le contenu est écrit dans la console, en production l'envoi échoue.
 */

interface EmailMessage {
  to: string
  subject: string
  html: string
  text: string
}

const SEND_TIMEOUT_MS = 10_000

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)
}

export async function sendEmail(message: EmailMessage): Promise<void> {
  if (!isEmailConfigured()) {
    if (process.env.NODE_ENV !== 'production') {
      console.info(`[email:dev] À: ${message.to}\nSujet: ${message.subject}\n\n${message.text}`)
      return
    }
    throw new Error('Envoi d\'email non configuré (RESEND_API_KEY / EMAIL_FROM manquants)')
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, ...message }),
    signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
  })

  if (!response.ok) {
    throw new Error(`Resend a répondu ${response.status}`)
  }
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c)

export function passwordResetEmail(nom: string, resetUrl: string): Omit<EmailMessage, 'to'> {
  const safeNom = escapeHtml(nom)
  return {
    subject: 'Réinitialisation de votre mot de passe JoeLyrics',
    text: `Bonjour ${nom},\n\nPour choisir un nouveau mot de passe, ouvrez ce lien (valable 1 heure) :\n${resetUrl}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet email.\n\nL'équipe JoeLyrics`,
    html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#1E293B">
  <h2 style="color:#0F766E">JoeLyrics</h2>
  <p>Bonjour ${safeNom},</p>
  <p>Pour choisir un nouveau mot de passe, cliquez sur le bouton ci-dessous. Le lien est valable <strong>1 heure</strong>.</p>
  <p style="text-align:center;margin:32px 0">
    <a href="${escapeHtml(resetUrl)}" style="background:#0D9488;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">Choisir un nouveau mot de passe</a>
  </p>
  <p style="font-size:13px;color:#64748B">Si vous n'êtes pas à l'origine de cette demande, ignorez cet email : votre mot de passe reste inchangé.</p>
</div>`,
  }
}

/** Avertissement envoyé à l'ANCIENNE adresse après un changement d'email (SEC-13) */
export function emailChangedEmail(nom: string, newEmail: string): Omit<EmailMessage, 'to'> {
  const safeNom = escapeHtml(nom)
  const safeEmail = escapeHtml(newEmail)
  return {
    subject: 'Votre adresse email JoeLyrics a été modifiée',
    text: `Bonjour ${nom},\n\nL'adresse email de votre compte JoeLyrics vient d'être remplacée par : ${newEmail}\n\nSi vous n'êtes pas à l'origine de ce changement, répondez à cet email ou contactez-nous immédiatement : votre compte est peut-être compromis.\n\nL'équipe JoeLyrics`,
    html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#1E293B">
  <h2 style="color:#0F766E">JoeLyrics</h2>
  <p>Bonjour ${safeNom},</p>
  <p>L'adresse email de votre compte vient d'être remplacée par : <strong>${safeEmail}</strong></p>
  <p style="font-size:13px;color:#64748B">Si vous n'êtes pas à l'origine de ce changement, répondez à cet email ou contactez-nous immédiatement : votre compte est peut-être compromis.</p>
</div>`,
  }
}

/** Lien de confirmation d'adresse (inscription, changement d'email) */
export function emailVerificationEmail(nom: string, verifyUrl: string): Omit<EmailMessage, 'to'> {
  const safeNom = escapeHtml(nom)
  return {
    subject: 'Confirmez votre adresse email JoeLyrics',
    text: `Bonjour ${nom},\n\nPour confirmer votre adresse email, ouvrez ce lien (valable 24 heures) :\n${verifyUrl}\n\nSi vous n'avez pas créé de compte JoeLyrics, ignorez cet email.\n\nL'équipe JoeLyrics`,
    html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#1E293B">
  <h2 style="color:#0F766E">JoeLyrics</h2>
  <p>Bonjour ${safeNom},</p>
  <p>Pour confirmer votre adresse email, cliquez sur le bouton ci-dessous. Le lien est valable <strong>24 heures</strong>.</p>
  <p style="text-align:center;margin:32px 0">
    <a href="${escapeHtml(verifyUrl)}" style="background:#0D9488;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">Confirmer mon adresse</a>
  </p>
  <p style="font-size:13px;color:#64748B">Si vous n'avez pas créé de compte JoeLyrics, ignorez cet email.</p>
</div>`,
  }
}
