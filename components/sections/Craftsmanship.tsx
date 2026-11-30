const CHAPTERS = [
  {
    n: 'I',
    title: 'The Case',
    body: 'Forty millimetres, milled from a single block and finished in alternating planes — vertical brushing on the flanks, a mirror bevel where the light should break.',
    stat: '68 finishing steps',
  },
  {
    n: 'II',
    title: 'The Dial',
    body: 'A sunburst cut radially from the centre, so the dial shifts from silver to shadow as the wrist turns. Applied indices are set by hand, one at a time.',
    stat: '12 applied indices',
  },
  {
    n: 'III',
    title: 'The Movement',
    body: 'Côtes de Genève across the bridges, polished screw heads, rubies set into gold chatons. Visible through the sapphire caseback, because it deserves to be seen.',
    stat: '31 jewels',
  },
  {
    n: 'IV',
    title: 'The Crown',
    body: 'Knurled for grip, signed in gold, screwed down against the case with a triple gasket. Setting the time should feel like closing a well-made door.',
    stat: 'Triple-sealed',
  },
  {
    n: 'V',
    title: 'The Strap',
    body: 'Full-grain leather, saddle-stitched with waxed linen and edge-painted in seven layers — or a five-link bracelet that drapes like fabric.',
    stat: '7 layers of edge paint',
  },
]

export default function Craftsmanship() {
  return (
    <section id="craft" data-scene="craft" aria-labelledby="craft-title" className="pointer-events-none relative">
      <h2 id="craft-title" className="sr-only">
        Craftsmanship
      </h2>
      {CHAPTERS.map((c) => (
        <div key={c.n} className="relative flex h-svh min-h-[620px] items-end md:items-center md:justify-end">
          <div className="scrim-right absolute inset-y-0 right-0 hidden w-[58%] md:block" />
          <div className="scrim-bottom absolute inset-x-0 bottom-0 h-[52%] md:hidden" />
          <article className="relative w-full px-6 pb-14 sm:px-10 md:w-[44%] md:pb-0 lg:pr-20">
            <p data-reveal className="eyebrow">
              Craftsmanship · {c.n}
            </p>
            <h3 data-reveal data-delay="0.05" className="font-display mt-5 text-5xl font-light sm:text-6xl lg:text-7xl">
              {c.title}
            </h3>
            <p data-reveal data-delay="0.1" className="mt-6 max-w-md text-sm leading-relaxed text-silver/80 sm:text-base">
              {c.body}
            </p>
            <div data-reveal data-delay="0.15" className="mt-8 flex items-center gap-4">
              <span className="hairline w-12" />
              <span className="text-[0.68rem] tracking-[0.32em] text-gold-soft uppercase">{c.stat}</span>
            </div>
          </article>
        </div>
      ))}
    </section>
  )
}
