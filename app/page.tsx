import Experience from '@/components/Experience'
import Header from '@/components/sections/Header'
import Hero from '@/components/sections/Hero'
import Craftsmanship from '@/components/sections/Craftsmanship'
import Movement from '@/components/sections/Movement'
import Collection from '@/components/sections/Collection'
import Heritage from '@/components/sections/Heritage'
import Product from '@/components/sections/Product'
import ClosingCTA from '@/components/sections/ClosingCTA'
import Footer from '@/components/sections/Footer'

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
