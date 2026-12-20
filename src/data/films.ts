// Only short excerpts are bundled. A public watchUrl can point to YouTube
// or to a separately shared, view-only copy of the completed film.
export interface Clip {
  id: string
  title: string
  intro: string
  runtime?: string
  seconds: number
  watchUrl?: string
  note?: string
  credits?: string
}

interface Series {
  slug: string
  title: string
  genre: string
  intro: string
  cover: string
  episodes: (Clip & { runtime: string })[]
  inProduction?: string
}

export const series: Series[] = [
  {
    slug: 'treasure-island-hijinx', title: 'Treasure Island Hijinx', genre: 'Adventure comedy', cover: 'pub',
    intro: 'Jim Hawkins works at a pub a few thousand feet above the clouds. He wants to see the world. Long John Silver is about to take the whole pub along for the ride.',
    episodes: [
      { id:'pub', title:'The Great Pub Robbery', runtime:'3:43', seconds:18, intro:'Jim sends breakfast to an airship on a rope. Even the toast gets to travel. Then a pirate takes an interest in the winch.' },
      { id:'pie', title:'The Pie Tin', runtime:'3:53', seconds:16, intro:'Jim has until six to tell Mum he’s signed on with the Hispaniola. First they have to catch the last apple for her pie.' },
      { id:'mail', title:'The Night Mail', runtime:'3:24', seconds:13, intro:'How do you find an island that keeps moving? Jim addresses a letter to it and follows the postman into the fog.' },
      { id:'minute', title:'Back in a Minute', runtime:'3:25', seconds:19, intro:'Jim promises Ben the first place aboard. When the luggage cart loses its brake, the only man who can stop it is the last man Ben trusts.' },
      { id:'ring', title:'Ring for Service', runtime:'3:00', seconds:24, intro:'A sky kraken hunts by sound. The airship crew cuts the engines. Jim Hawkins goes looking for the biggest bell on the island.' },
    ],
  },
  {
    slug: 'ahabs-whale-watch', title: 'Ahab’s Whale Watch', genre: 'Mockumentary', cover: 'ahab',
    intro: 'Captain Ahab promises a whale sighting or your money back. Ruth has figured out how to get three hours on the water, a cup of tea and a full refund.',
    episodes: [
      { id:'ahab', title:'Two Knocks', runtime:'3:46', seconds:14, intro:'Ruth wants a documentary crew to save Captain Ahab’s whale watching business. Her one condition? Don’t tell him she wrote.' },
    ],
  },
  {
    slug: 'alice-chase', title: 'Alice Chase', genre: 'Fantasy mystery', cover: 'murder',
    intro: 'Alice picks up a pair of glasses and discovers a second city hiding inside her own. Wonderland has a busy criminal court. What it needs is a detective.',
    episodes: [
      { id:'murder', title:'Murder in Wonderland', runtime:'3:33', seconds:15, intro:'A routine trip to the optician puts a true crime podcaster on the wrong side of a murder investigation.' },
      { id:'lost', title:'Lost in Wonderland', runtime:'3:10', seconds:12, intro:'The White Rabbit hands Alice a ticking parcel. She has until thirteen o’clock to deliver it to the tallest mushroom in Wonderland.' },
      { id:'hour', title:'The Stolen Hour', runtime:'4:07', seconds:14, intro:'The clock skips an hour. The Queen knows exactly who can stop time. Unfortunately for Alice, he’s a friend.' },
      { id:'glasses', title:'Before the Glasses', runtime:'2:59', seconds:18, intro:'Someone took a photograph of Alice before she could see Wonderland. The shop in the picture now fits on a counter.' },
      { id:'tea', title:'The Tea Party Alibi', runtime:'3:23', seconds:18, intro:'Someone at the tea party stole the Queen’s ruby. Alice can hear every suspect at the table. Without her glasses, she can’t see a single one.' },
    ],
  },
  {
    slug: 'dont-tell-the-dog', title: 'Don’t Tell the Dog', genre: 'Country house comedy', cover: 'dog',
    intro: 'A magician arrives at a birthday party through an upstairs window. Two hundred guests are about to meet him for the first time. Biscuit already knows the squeak of his shoe.',
    inProduction: 'The First Visit', episodes: [],
  },
]

export const musicVideos: (Clip & { tag: string; still?: string })[] = [
  {
    id:'running', title:'Running', tag:'Electronic · 128 BPM', runtime:'4:00', seconds:23,
    still:'running-petals',
    intro:'At 128 beats a minute, four bars last exactly 7½ seconds. Count eight bars from the start and watch the ocean turn to desert.',
    credits:'/films/running-credits.txt',
  },
  {
    id:'riding', title:'Riding', tag:'Medieval Drum Dance · 6/8', runtime:'2:17', seconds:17,
    intro:'Watch the hoof. It leaves a mountain stream in the Altai and lands in the dust of Macedon. One gallop carries us through 23 eras.',
    credits:'/films/riding-credits.txt',
  },
  {
    id:'rolling', title:'Rolling', tag:'Illustrated storyboard', seconds:16,
    intro:'Watch the hub as a wagon wheel becomes a locomotive wheel. The last wheel in the story belongs to a child on her first solo ride.',
    note:'This storyboard preview pairs the drawings with the original Rolling instrumental.',
    credits:'/films/rolling-credits.txt',
  },
]

export const upcomingMusic = { id:'rising', title:'Rising', status:'In production' }

interface Highlight { clip: Clip; show?: Series; number?: number; pitch?: string }
const featuredEpisodes = ['ring','ahab','tea'].map(id => {
  const show = series.find(item => item.episodes.some(ep => ep.id === id))!
  const number = show.episodes.findIndex(ep => ep.id === id) + 1
  return { show, number, clip: show.episodes[number - 1] }
})

export const highlights: Highlight[] = [
  { clip:musicVideos[0], pitch:'A whale clears a road in the middle of the ocean. A few bars later, wild horses join the run. The same beat carries us through 20 impossible worlds.' },
  ...featuredEpisodes,
]

export const previewUrl = (clip: Clip) => '/films/' + clip.id + '.mp4'
export const posterUrl = (id: string, small = true) => '/films/' + id + (small && highlights.some(entry => entry.clip.id === id) ? '-small' : '') + '.webp'
export const previewTime = (clip: Clip) => '0:' + String(clip.seconds).padStart(2,'0')
export const featurePath = (id: string) => '/films/?feature=' + id
