import { site } from '../data/site'

export const INQUIRY_EVENT = 'gigtrix:inquiry'
export const NAVIGATE_EVENT = 'gigtrix:navigate'

let pendingInquiry = null

const HASH_TO_ROUTE = {
  home: '/',
  about: '/about',
  opportunities: '/opportunities',
  events: '/events',
  community: '/community',
  ambassador: '/ambassador',
  partnerships: '/partnerships',
  contact: '/contact',
}

/** Read and clear any queued inquiry prefill (used when landing on /contact). */
export function consumePendingInquiry() {
  const data = pendingInquiry
  pendingInquiry = null
  return data
}

/** Navigate to a route inside the SPA via react-router. */
export function navigateTo(path) {
  window.dispatchEvent(new CustomEvent(NAVIGATE_EVENT, { detail: { path } }))
}

/** Smooth-scroll to an in-page anchor like "#about", or route to its dedicated page. */
export function scrollToHash(hash) {
  const id = hash.replace(/^#/, '')
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return true
  }
  const route = HASH_TO_ROUTE[id]
  if (route) {
    navigateTo(route)
    return false
  }
  navigateTo(`/#${id}`)
  return false
}

/**
 * Open the contact page/section with a pre-selected inquiry type.
 * @param {'general'|'membership'|'partnership'|'event'|'speaking'} type
 * @param {string} [subject]
 */
export function openContact(type = 'general', subject = '') {
  const detail = { type, subject }
  const el = document.getElementById('contact')
  if (el) {
    window.dispatchEvent(new CustomEvent(INQUIRY_EVENT, { detail }))
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  pendingInquiry = detail
  navigateTo('/contact')
}

/** "Join Community" behaviour — external invite if configured, otherwise the contact form. */
export function joinCommunity() {
  if (site.joinCommunityUrl) {
    window.open(site.joinCommunityUrl, '_blank', 'noopener,noreferrer')
  } else {
    openContact('membership', 'I want to join the GigTrix community')
  }
}
