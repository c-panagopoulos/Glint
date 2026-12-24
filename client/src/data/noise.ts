/** Invented subjects for the flood of emails. */
const SUBJECTS = [
  "Your weekly digest is here", "Last chance: 40% off shoes", "Someone viewed your profile",
  "This offer ends tonight", "We updated our privacy policy", "Your order has shipped",
  "Rate your recent purchase", "5 new jobs for you", "You have 12 new notifications",
  "Black Friday starts early", "New articles for you", "Your friend posted a photo",
  "Complete your profile", "Webinar: grow your audience", "Your invoice is ready",
  "The news of the week", "New sign-in tips", "We miss you",
  "Free delivery this weekend", "Your monthly summary", "Meet the new collection",
  "Win a trip for two", "Top stories today", "Your storage is almost full",
  "Invite a friend, get 10 €", "Survey: 2 minutes of your time", "Release notes 4.12",
  "You were mentioned", "See what you missed", "Your cart is waiting",
  "Trending near you", "Community update", "Double points until Sunday",
  "Your trial has started", "Thanks for signing up", "Sale: up to 60% off",
  "Course recommendations", "New follower", "Password tips for 2027",
  "Your table is still free", "Renew your subscription", "Daily puzzle",
  "Season tickets on sale", "What our editors read",
]

export interface NoiseEmail {
  subject: string
  /** Position in percent of the screen. */
  left: number
  top: number
  /** 0 is far away, 1 is close to the eyes. */
  near: number
  /** Scroll progress at which it appears. */
  from: number
}

/** A seeded generator: the flood looks the same on every visit. */
function createRandom(seed: number) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}

const random = createRandom(11)

export const NOISE: NoiseEmail[] = SUBJECTS.map((subject, index) => {
  const near = random()
  return {
    subject,
    near,
    left: (index % 3) * 33 - 5 + random() * 17,
    top: 11 + Math.floor(index / 3) * 5.7 + random() * 3.4,
    from: 0.08 + random() * 0.25,
  }
})
