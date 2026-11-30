import Experience from '@/demos/watches/components/Experience'
import Header from '@/demos/watches/components/sections/Header'
import Hero from '@/demos/watches/components/sections/Hero'
import Craftsmanship from '@/demos/watches/components/sections/Craftsmanship'
import Movement from '@/demos/watches/components/sections/Movement'
import Collection from '@/demos/watches/components/sections/Collection'
import Heritage from '@/demos/watches/components/sections/Heritage'
import Product from '@/demos/watches/components/sections/Product'
import ClosingCTA from '@/demos/watches/components/sections/ClosingCTA'
import Footer from '@/demos/watches/components/sections/Footer'

export default function Home() {
  return (
    <>
      <Experience />
      <Header />
      <main className="pointer-events-none relative z-10">
        <Hero />
        <Craftsmanship />
        <Movement />
        <Collection />
        <Heritage />
        <Product />
        <ClosingCTA />
      </main>
      <Footer />
    </>
  )
}
