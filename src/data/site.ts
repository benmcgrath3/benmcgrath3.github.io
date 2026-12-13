// Public words shared across the site. Edit here, not in the components.
export const site = {
  name: 'Ben McGrath',
  role: 'Strategic Designer',
  positioning: 'Design that influences behaviour.',
  intro:
    'You know the vision in your head - I help you articulate it to the world. I partner with passionate founders with innovative products to build brands across digital and print media, designing solutions that look incredible and drive real business results.',
  contactLabel: 'Get in touch',
  /** Home page call to action and the contact page link. Both go to LinkedIn. */
  contactCta: 'Reach me on LinkedIn',
  linkedin: 'https://www.linkedin.com/in/ben-mcgrath-0aa04865',
  /** Who can see the site: 'public', 'mixed' or 'signin'. Only Ben sets this. The release check fails while it is null. */
  accessModel: 'public' as 'public' | 'mixed' | 'signin' | null,
  /** Optional. Leave null to offer LinkedIn only (Ben's choice, 13 Dec 2026). */
  publicEmail: null as string | null,
  withdrawal: {
    // "visting" is the live wording. Correct it once Ben signs off the copy.
    greeting: 'Thanks for visting!',
    message: "I've unpublished this page now. Let me know if you're interested in seeing it again.",
    linkLabel: 'Visit my portfolio home page.',
    signOff: 'Ben.',
  },
  error: { title: '404', homeLabel: 'Go home' },
  homeTitle: 'Ben McGrath - Strategic Designer',
  pageTitleSuffix: 'Ben McGrath - Graphic Designer',
  description:
    'Ben McGrath is a strategic designer partnering with founders to build brands across digital and print media.',
} as const
