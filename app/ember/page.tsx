'use client'

import { useState } from 'react'

const menu = [
  { name: 'House espresso', type: 'Coffee', note: 'Cocoa, toasted almond and a bright finish' },
  { name: 'Honey oat latte', type: 'Coffee', note: 'House espresso, oat milk and wildflower honey' },
  { name: 'Orange cardamom bun', type: 'Bakery', note: 'Layered dough with orange zest and cardamom' },
  { name: 'Sesame morning loaf', type: 'Bakery', note: 'Toasted sesame, brown butter and sea salt' },
] as const

const cafes = [
  { name: 'Market Counter', detail: 'A quick stop for espresso and pastries.', pin: [24, 62] },
  { name: 'Garden Room', detail: 'A quieter café with seating and slower brews.', pin: [73, 30] },
] as const

export default function EmberPage() {
  const [filter, setFilter] = useState('All')
  const [cafe, setCafe] = useState(0)
  const [item, setItem] = useState<string>(menu[0].name)
  const [order, setOrder] = useState<{ item: string; cafe: string } | null>(null)

  return (
    <>
      <header className="ember-header"><a href="#top">Ember Coffee Co.</a><nav aria-label="Sections"><a href="#menu">Menu</a><a href="#origin">Origin</a><a href="#cafes">Cafés</a><a href="#order">Order preview</a></nav></header>
      <main id="top">
        <section className="ember-hero">
          <p>Ember Coffee Co.</p>
          <h1>Make time for the first cup.</h1>
          <a href="#menu">See what’s brewing</a>
        </section>
        <section id="menu" className="ember-section">
          <h2>At the counter</h2>
          <div className="ember-options" role="group" aria-label="Filter menu">
            {['All', 'Coffee', 'Bakery'].map((type) => <button type="button" key={type} aria-pressed={filter === type} onClick={() => setFilter(type)}>{type}</button>)}
          </div>
          <ul className="ember-menu">
            {menu.filter(({ type }) => filter === 'All' || filter === type).map(({ name, note }) => <li key={name}><h3>{name}</h3><p>{note}</p><a href="#order" onClick={() => { setItem(name); setOrder(null) }}>Choose {name.toLowerCase()}</a></li>)}
          </ul>
        </section>
        <section id="origin" className="ember-section ember-origin">
          <h2>From the highlands to the counter</h2>
          <p>In Ember’s fictional sourcing story, the first espresso starts with a washed coffee from Guatemala’s western highlands. A medium roast brings out the cocoa and almond notes without losing the brightness that makes it work as a short shot.</p>
        </section>
        <section id="cafes" className="ember-section">
          <h2>Find your café</h2>
          <p>An illustrative map of Ember’s two fictional cafés.</p>
          <div className="ember-map" role="group" aria-label="Illustrated café map">
            {cafes.map(({ name, pin }, index) => <button type="button" key={name} aria-pressed={cafe === index} style={{ left: `${pin[0]}%`, top: `${pin[1]}%` }} onClick={() => { setCafe(index); setOrder(null) }}>{name}</button>)}
          </div>
          <p aria-live="polite"><strong>{cafes[cafe].name}</strong> · {cafes[cafe].detail}</p>
        </section>
        <section id="order" className="ember-section">
          <h2>Order-ahead preview</h2>
          <form className="ember-form" onSubmit={(event) => { event.preventDefault(); setOrder({ item, cafe: cafes[cafe].name }) }}>
            <div className="ember-form-field"><label htmlFor="ember-menu-item">Menu item</label><select id="ember-menu-item" value={item} onChange={(event) => { setItem(event.currentTarget.value); setOrder(null) }}>{menu.map(({ name }) => <option key={name}>{name}</option>)}</select></div>
            <div className="ember-form-field"><label htmlFor="ember-pickup">Pickup café</label><select id="ember-pickup" value={cafe} onChange={(event) => { setCafe(Number(event.currentTarget.value)); setOrder(null) }}>{cafes.map(({ name }, index) => <option key={name} value={index}>{name}</option>)}</select></div>
            <button type="submit">Preview order</button>
            {order && <p role="status">{order.item} at {order.cafe}. Concept site — nothing was sent or stored.</p>}
          </form>
        </section>
      </main>
      <footer className="ember-section">A Northstar Web Studio concept project for a fictional café.</footer>
    </>
  )
}
