// THE ONE SETTING that turns Arabic on or off for the whole parents' site.
//
//   NEXT_PUBLIC_ARABIC_ENABLED=true   -> the English | العربية switch is shown
//   anything else / not set           -> Arabic is OFF completely: no switch button,
//                                        a stored or ?lang=ar choice is ignored,
//                                        the page stays English, left-to-right.
//
// It is read at BUILD time (Next inlines NEXT_PUBLIC_ values), so change it in the
// build environment on the Mac, rebuild, redeploy. Leave it unset for now.
export const ARABIC_ENABLED: boolean = process.env.NEXT_PUBLIC_ARABIC_ENABLED === 'true'
