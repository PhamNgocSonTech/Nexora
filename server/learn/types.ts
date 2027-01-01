export type Source = { label: string; url: string }

export type Chapter = {
  id: string
  title: string
  // The one thing to remember.
  gist: string
  body: string
  sources: Source[]
  // Where this site really uses it. Leave out when it does not.
  nexora?: { text: string; file: string }
  // Keys of DEMOS in app/utils/learnDemos.ts. Every chapter has something to play with.
  demos: string[]
}

export type Stage = { id: string; title: string; goal: string; chapters: Chapter[] }

// One subject, such as Vue. To add another: write its file in tracks/ and list it in index.ts.
export type Track = {
  id: string
  name: string
  question: string
  intro: string
  // The track to finish first.
  after?: string
  // The day every claim was last read against its sources.
  checkedOn: string
  stages: Stage[]
}

export type Change = {
  id: string
  title: string
  gist: string
  kind: 'changed' | 'removed' | 'added'
  // Markdown, one code block each. Something new has no `before`.
  before?: string
  after: string
  note?: string
  sources: Source[]
}

// Two versions, or two ways of writing, of the same thing.
export type Compare = {
  id: string
  track: string
  from: string
  to: string
  question: string
  intro: string
  // The short answer, for someone who reads nothing else.
  verdict: string
  demo?: string
  same: string[]
  changes: Change[]
  steps: { title: string; items: string[] }
  sources: Source[]
  checkedOn: string
}

export type Section = {
  id: string
  title: string
  // Markdown before and after the thing to play with.
  body: string
  demo?: string
  after?: string
  sources: Source[]
}

// A page that explains one chapter through things to drag and press.
export type Lesson = {
  id: string
  track: string
  // The chapter of that track it goes with.
  chapter: string
  title: string
  intro: string
  sections: Section[]
  recap: string[]
  checkedOn: string
}
