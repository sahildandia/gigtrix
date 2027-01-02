import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  Award,
  CircleAlert,
  CircleCheck,
  Handshake,
  LoaderCircle,
  Mail,
  MessageSquare,
  Send,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react'
import { site } from '../data/site'
import { consumePendingInquiry, INQUIRY_EVENT } from '../lib/actions'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { cn } from '../lib/cn'
import { Button } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { SocialIcon } from '../components/ui/SocialIcon'

const inquiryTypes = [
  { id: 'general', label: 'General', icon: MessageSquare },
  { id: 'membership', label: 'Join community', icon: Users },
  { id: 'ambassador', label: 'Ambassador', icon: Award },
  { id: 'partnership', label: 'Partnership', icon: Handshake },
  { id: 'event', label: 'Event / collab', icon: Ticket },
  { id: 'speaking', label: 'Speak / mentor', icon: Sparkles },
]

const initialForm = {
  type: 'general',
  name: '',
  email: '',
  whatsapp: '',
  organization: '',
  subject: '',
  message: '',
}

function validate(data) {
  const errors = {}
  if (!data.name.trim() || data.name.trim().length < 2) {
    errors.name = 'Please enter your name.'
  }
  if (!data.email.trim()) {
    errors.email = 'Please enter your email address.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }
  if (data.type === 'partnership' && !data.organization.trim()) {
    errors.organization = 'Please enter your company, college or organisation name.'
  }
  if (!data.subject.trim() || data.subject.trim().length < 3) {
    errors.subject = 'Please add a short subject.'
  }
  if (!data.message.trim() || data.message.trim().length < 10) {
    errors.message = 'Please share a bit more detail (at least 10 characters).'
  }
  return errors
}

const fieldBase =
  'w-full rounded-xl border bg-white/[0.04] px-4 py-3 text-base text-white placeholder:text-ink-500 outline-none transition-all duration-300 focus:bg-white/[0.07] focus:ring-2 sm:rounded-2xl sm:text-[0.95rem]'

export function Contact({ index = '07', headingAs = 'h2' }) {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | submitting | sent | mailto | error
  const [serverError, setServerError] = useState('')

  // Apply any pre-filled inquiry queued before navigating to /contact, and listen for live triggers.
  useEffect(() => {
    const apply = (detail) => {
      const { type = 'general', subject = '' } = detail || {}
      setForm((prev) => ({
        ...prev,
        type,
        subject: subject || prev.subject,
      }))
      setErrors({})
      setStatus('idle')
      setServerError('')
    }

    const pending = consumePendingInquiry()
    if (pending) apply(pending)

    const onInquiry = (e) => apply(e.detail)
    window.addEventListener(INQUIRY_EVENT, onInquiry)
    return () => window.removeEventListener(INQUIRY_EVENT, onInquiry)
  }, [])

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setStatus('submitting')
    setServerError('')

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.from('contact_inquiries').insert({
          inquiry_type: form.type,
          name: form.name.trim(),
          email: form.email.trim(),
          whatsapp: form.whatsapp.trim(),
          organization: form.organization.trim() || null,
          subject: form.subject.trim(),
          message: form.message.trim(),
        })
        if (error) {
          throw new Error(error.message || 'Submission failed. Please try again.')
        }
        setStatus('sent')
        setForm({ ...initialForm, type: form.type })
        return
      } catch (err) {
        setServerError(err.message || 'Could not submit your message right now. Please try emailing us directly.')
        setStatus('error')
        return
      }
    }

    // Fallback: open pre-filled email client to official GigTrix email
    const recipient = form.type === 'partnership' ? site.partnershipsEmail : site.email
    const body = [
      `Inquiry type: ${inquiryTypes.find((t) => t.id === form.type)?.label || form.type}`,
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      form.whatsapp.trim() ? `WhatsApp: ${form.whatsapp.trim()}` : null,
      form.organization.trim() ? `Organisation: ${form.organization.trim()}` : null,
      '',
      form.message.trim(),
    ]
      .filter(Boolean)
      .join('\n')

    const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(
      `[GigTrix] ${form.subject.trim()}`,
    )}&body=${encodeURIComponent(body)}`
    window.location.href = mailtoUrl
    setStatus('mailto')
  }

  const isPartnership = form.type === 'partnership'

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden bg-ink-950 py-16 text-white sm:py-24 lg:py-28">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid mask-radial opacity-40" />
      <div aria-hidden className="pointer-events-none absolute top-1/4 left-1/2 h-[32rem] w-[52rem] -translate-x-1/2 rounded-full bg-white/[0.03] blur-[130px]" />

      <Container className="relative">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column — contact details */}
          <div className="lg:col-span-5">
            <SectionHeading
              index={index}
              as={headingAs}
              eyebrow="Contact Us"
              tone="dark"
              title={
                <span id="contact-title">
                  Let&apos;s build something <span className="text-gradient">together.</span>
                </span>
              }
              description="Have a question, want to join GigTrix, or exploring a partnership for your company or campus? Reach out — we’d love to hear from you."
            />

            <Reveal delay={0.12} className="mt-10 space-y-4">
              {site.partnershipsEmail && site.partnershipsEmail !== site.email ? (
                <>
                  <a
                    href={`mailto:${site.email}`}
                    className="group glass flex items-center justify-between rounded-2xl p-4 transition-all duration-300 hover:border-electric-400/40 hover:bg-white/[0.07] sm:rounded-3xl sm:p-5"
                  >
                    <div className="flex items-center gap-4">
                      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand shadow-glow sm:size-12">
                        <Mail className="size-5 text-white" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[0.68rem] tracking-[0.18em] text-ink-400 uppercase">General inquiries</p>
                        <p className="mt-0.5 truncate text-sm font-medium text-white sm:text-base">{site.email}</p>
                      </div>
                    </div>
                    <ArrowUpRight className="size-5 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                  </a>

                  <a
                    href={`mailto:${site.partnershipsEmail}`}
                    className="group glass flex items-center justify-between rounded-2xl p-4 transition-all duration-300 hover:border-plasma-400/40 hover:bg-white/[0.07] sm:rounded-3xl sm:p-5"
                  >
                    <div className="flex items-center gap-4">
                      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-plasma-500 to-electric-500 shadow-glow sm:size-12">
                        <Handshake className="size-5 text-white" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[0.68rem] tracking-[0.18em] text-ink-400 uppercase">Partnerships &amp; sponsors</p>
                        <p className="mt-0.5 truncate text-sm font-medium text-white sm:text-base">{site.partnershipsEmail}</p>
                      </div>
                    </div>
                    <ArrowUpRight className="size-5 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                  </a>
                </>
              ) : (
                <a
                  href={`mailto:${site.email}`}
                  className="group glass flex items-center justify-between rounded-2xl p-4 transition-all duration-300 hover:border-electric-400/40 hover:bg-white/[0.07] sm:rounded-3xl sm:p-5"
                >
                  <div className="flex items-center gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand shadow-glow sm:size-12">
                      <Mail className="size-5 text-white" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[0.68rem] tracking-[0.18em] text-ink-400 uppercase">General &amp; partnership inquiries</p>
                      <p className="mt-0.5 truncate text-sm font-medium text-white sm:text-base">{site.email}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="size-5 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                </a>
              )}
            </Reveal>

            <Reveal delay={0.18} className="mt-10">
              <p className="font-mono text-[0.68rem] tracking-[0.18em] text-ink-400 uppercase">Follow GigTrix</p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {site.socials.map((s) => (
                  <a
                    key={s.name}
                    href={s.href}
                    aria-label={`GigTrix on ${s.name}`}
                    target={s.href.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="grid size-11 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-ink-300 transition hover:-translate-y-0.5 hover:border-electric-400/40 hover:bg-white/[0.08] hover:text-white"
                  >
                    <SocialIcon name={s.icon} />
                  </a>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Right column — interactive form */}
          <Reveal delay={0.1} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="border-gradient glass relative overflow-hidden rounded-3xl p-5 sm:rounded-[2rem] sm:p-8 lg:p-10"
            >
              <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-white/[0.03] blur-[90px]" />

              <div className="relative">
                {/* Inquiry type selector */}
                <fieldset>
                  <legend className="font-mono text-[0.7rem] font-medium tracking-[0.18em] text-ink-400 uppercase">
                    What is this about?
                  </legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {inquiryTypes.map((t) => {
                      const active = form.type === t.id
                      const Ico = t.icon
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => update('type', t.id)}
                          className={cn(
                            'inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium transition-all sm:px-3.5 sm:text-sm',
                            active
                              ? 'bg-brand text-white shadow-glow'
                              : 'border border-white/10 bg-white/[0.03] text-ink-300 hover:border-white/25 hover:text-white',
                          )}
                        >
                          <Ico className="size-3.5" />
                          {t.label}
                        </button>
                      )
                    })}
                  </div>
                </fieldset>

                {isPartnership && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-5 flex items-start gap-3 rounded-2xl border border-plasma-400/30 bg-plasma-500/10 p-4 text-sm text-plasma-200"
                  >
                    <Handshake className="mt-0.5 size-4 shrink-0 text-plasma-300" />
                    <p>
                      Partnership inquiry selected — tell us about your organisation, goals and timeline, and our
                      partnerships team will follow up.
                    </p>
                  </motion.div>
                )}

                <div className="mt-7 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="mb-2 block text-sm font-medium text-ink-300">
                      Name <span className="text-electric-400">*</span>
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => update('name', e.target.value)}
                      placeholder="Your full name"
                      aria-invalid={Boolean(errors.name)}
                      className={cn(
                        fieldBase,
                        errors.name
                          ? 'border-rose-400/60 focus:ring-rose-400/40'
                          : 'border-white/10 focus:border-electric-400/60 focus:ring-electric-500/30',
                      )}
                    />
                    {errors.name && <p className="mt-1.5 text-xs text-rose-300">{errors.name}</p>}
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="mb-2 block text-sm font-medium text-ink-300">
                      Email <span className="text-electric-400">*</span>
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => update('email', e.target.value)}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      className={cn(
                        fieldBase,
                        errors.email
                          ? 'border-rose-400/60 focus:ring-rose-400/40'
                          : 'border-white/10 focus:border-electric-400/60 focus:ring-electric-500/30',
                      )}
                    />
                    {errors.email && <p className="mt-1.5 text-xs text-rose-300">{errors.email}</p>}
                  </div>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-whatsapp" className="mb-2 block text-sm font-medium text-ink-300">
                      WhatsApp Number <span className="text-ink-500">(optional)</span>
                    </label>
                    <input
                      id="contact-whatsapp"
                      name="whatsapp"
                      type="tel"
                      autoComplete="tel"
                      value={form.whatsapp}
                      onChange={(e) => update('whatsapp', e.target.value)}
                      placeholder="+91 98765 43210"
                      className={cn(
                        fieldBase,
                        'border-white/10 focus:border-electric-400/60 focus:ring-electric-500/30',
                      )}
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-org" className="mb-2 block text-sm font-medium text-ink-300">
                      Organisation {isPartnership ? <span className="text-electric-400">*</span> : <span className="text-ink-500">(optional)</span>}
                    </label>
                    <input
                      id="contact-org"
                      name="organization"
                      type="text"
                      autoComplete="organization"
                      value={form.organization}
                      onChange={(e) => update('organization', e.target.value)}
                      placeholder="College, company or community"
                      aria-invalid={Boolean(errors.organization)}
                      className={cn(
                        fieldBase,
                        errors.organization
                          ? 'border-rose-400/60 focus:ring-rose-400/40'
                          : 'border-white/10 focus:border-electric-400/60 focus:ring-electric-500/30',
                      )}
                    />
                    {errors.organization && <p className="mt-1.5 text-xs text-rose-300">{errors.organization}</p>}
                  </div>
                </div>

                <div className="mt-5">
                  <label htmlFor="contact-subject" className="mb-2 block text-sm font-medium text-ink-300">
                    Subject <span className="text-electric-400">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={form.subject}
                    onChange={(e) => update('subject', e.target.value)}
                    placeholder={isPartnership ? 'e.g. Hackathon sponsorship' : 'How can we help?'}
                    aria-invalid={Boolean(errors.subject)}
                    className={cn(
                      fieldBase,
                      errors.subject
                        ? 'border-rose-400/60 focus:ring-rose-400/40'
                        : 'border-white/10 focus:border-electric-400/60 focus:ring-electric-500/30',
                    )}
                  />
                  {errors.subject && <p className="mt-1.5 text-xs text-rose-300">{errors.subject}</p>}
                </div>

                <div className="mt-5">
                  <label htmlFor="contact-message" className="mb-2 block text-sm font-medium text-ink-300">
                    Message <span className="text-electric-400">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    value={form.message}
                    onChange={(e) => update('message', e.target.value)}
                    placeholder={
                      isPartnership
                        ? 'Share your partnership idea, target audience, event dates or goals...'
                        : 'Write your message here...'
                    }
                    aria-invalid={Boolean(errors.message)}
                    className={cn(
                      fieldBase,
                      'resize-y',
                      errors.message
                        ? 'border-rose-400/60 focus:ring-rose-400/40'
                        : 'border-white/10 focus:border-electric-400/60 focus:ring-electric-500/30',
                    )}
                  />
                  {errors.message && <p className="mt-1.5 text-xs text-rose-300">{errors.message}</p>}
                </div>

                {/* Status feedback */}
                {status === 'sent' && (
                  <div role="status" className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
                    <CircleCheck className="mt-0.5 size-5 shrink-0 text-emerald-400" />
                    <p>Message sent! Thank you for reaching out to GigTrix — we&apos;ll get back to you soon.</p>
                  </div>
                )}

                {status === 'mailto' && (
                  <div role="status" className="mt-5 flex items-start gap-3 rounded-2xl border border-electric-400/30 bg-electric-500/10 p-4 text-sm text-electric-200">
                    <CircleCheck className="mt-0.5 size-5 shrink-0 text-electric-300" />
                    <p>
                      Your email app should open with a pre-filled message addressed to{' '}
                      <strong>{isPartnership ? site.partnershipsEmail : site.email}</strong>. If it didn&apos;t open,
                      please email us directly.
                    </p>
                  </div>
                )}

                {status === 'error' && (
                  <div role="alert" className="mt-5 flex items-start gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-200">
                    <CircleAlert className="mt-0.5 size-5 shrink-0 text-rose-400" />
                    <p>{serverError}</p>
                  </div>
                )}

                <div className="mt-7 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <p className="text-xs text-ink-400">
                    By sending this message, you agree to our{' '}
                    <a href="/privacy" className="underline decoration-white/25 underline-offset-4 hover:text-white">
                      Privacy Policy
                    </a>
                    .
                  </p>
                  <Button type="submit" size="lg" disabled={status === 'submitting'} className="w-full sm:w-auto">
                    {status === 'submitting' ? (
                      <>
                        <LoaderCircle className="size-4 animate-spin" /> Sending…
                      </>
                    ) : (
                      <>
                        Send Message <Send className="size-4" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </form>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
