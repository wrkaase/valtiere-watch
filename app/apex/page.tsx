'use client'

import { useState } from 'react'

const packages = [
  { name: 'Maintenance wash', description: 'A careful exterior wash, wheel clean and interior reset.' },
  { name: 'Paint correction', description: 'A multi-stage polish that reduces visible swirls and restores gloss.' },
  { name: 'Ceramic protection', description: 'Paint preparation and a ceramic coating for easier routine cleaning.' },
] as const

export default function ApexPage() {
  const [comparison, setComparison] = useState(50)
  const [service, setService] = useState<string>(packages[0].name)
  const [submitted, setSubmitted] = useState(false)

  return (
    <>
      <header className="apex-header">
        <a href="#top">Apex Auto Detailing</a>
        <nav aria-label="Sections"><a href="#services">Services</a><a href="#finish">Finish comparison</a><a href="#book">Booking</a></nav>
      </header>
      <main id="top">
        <section className="apex-hero">
          <p className="apex-kicker">Exterior care · Paint correction · Protection</p>
          <h1>Bring the finish back.</h1>
          <p>Start with the condition of your paint. Choose the level of care that fits how you drive.</p>
          <a className="apex-button" href="#services">Explore services</a>
        </section>
        <section id="services" className="apex-section">
          <h2>Detailing services</h2>
          <ul className="apex-packages">
            {packages.map((item) => (
              <li key={item.name}>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <a href="#book" onClick={() => { setService(item.name); setSubmitted(false) }}>Request {item.name.toLowerCase()}</a>
              </li>
            ))}
          </ul>
        </section>
        <section id="finish" className="apex-section">
          <h2>See what correction changes</h2>
          <p>Move the comparison to see an illustration of hazy paint and a polished finish.</p>
          <div className="apex-paint" aria-hidden="true">
            <div className="apex-polished" style={{ clipPath: `inset(0 ${100 - comparison}% 0 0)` }} />
            <div className="apex-divider" style={{ left: `${comparison}%` }} />
          </div>
          <div className="apex-comparison">
            <label htmlFor="apex-comparison">Polished surface shown</label>
            <output htmlFor="apex-comparison">{comparison}%</output>
            <input id="apex-comparison" type="range" min="0" max="100" value={comparison} onChange={(event) => setComparison(event.currentTarget.valueAsNumber)} />
          </div>
        </section>
        <section id="book" className="apex-section">
          <h2>Request a booking</h2>
          <form className="apex-form" onSubmit={(event) => { event.preventDefault(); setSubmitted(true) }}>
            <div className="apex-form-field"><label htmlFor="apex-service">Service</label><select id="apex-service" value={service} onChange={(event) => { setService(event.currentTarget.value); setSubmitted(false) }}>
              {packages.map(({ name }) => <option key={name}>{name}</option>)}
            </select></div>
            <label>Vehicle make and model<input required maxLength={100} /></label>
            <label>Preferred date<input type="date" required /></label>
            <button type="submit" className="apex-button">Preview booking request</button>
            {submitted && <p role="status">Concept site — nothing was sent or stored.</p>}
          </form>
        </section>
      </main>
      <footer className="apex-section">A Northstar Web Studio concept project for a fictional detailing studio.</footer>
    </>
  )
}
