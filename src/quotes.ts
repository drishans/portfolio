/**
 * The quote bank behind <Epigraph />. Add a quote by appending an entry;
 * every page that shows an epigraph draws from this one list.
 *
 * The first entry is the one rendered into the HTML (what crawlers, RSS-less
 * readers and no-JS visitors see). With two or more entries, a tiny inline
 * script swaps in a random one on each visit; with one, no script ships.
 *
 * Attribute carefully: `source` names where the words actually appear, and
 * a quote that can't be sourced doesn't go in.
 */
export interface Quote {
  text: string;
  who: string;
  /** Where it appears: a book, a talk, a letter. Optional but preferred. */
  source?: string;
}

export const QUOTES: [Quote, ...Quote[]] = [
  {
    text: 'What I cannot create, I do not understand.',
    who: 'Richard Feynman',
    source: 'his blackboard at Caltech, 1988',
  },
];
