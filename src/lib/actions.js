import { site } from '../data/site'

export const INQUIRY_EVENT = 'gigtrix:inquiry'

/** Smooth-scroll to an in-page anchor like "#about". Works from any route. */
export function scrollToHash(hash) {
  const id = hash.replace(/^#/, '')
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    history.replaceState(null, '', `#${id}`)
    return true
  }
  // Not on the home page (e.g. /privacy) — navigate home with the hash.
  window.location.href = `/#${id}`
  return false
}

/**
 * Open the contact section with a pre-selected inquiry type.
 * @param {'general'|'membership'|'partnership'|'event'|'speaking'} type
 * @param {string} [subject]
 */
export function openContact(type = 'general', subject = '') {
  window.dispatchEvent(new CustomEvent(INQUIRY_EVENT, { detail: { type, subject } }))
  scrollToHash('#contact')
}

/** "Join Community" behaviour — external invite if configured, otherwise the contact form. */
export function joinCommunity() {
  if (site.joinCommunityUrl) {
    window.open(site.joinCommunityUrl, '_blank', 'noopener,noreferrer')
  } else {
    openContact('membership', 'I want to join the GigTrix community')
  }
}
