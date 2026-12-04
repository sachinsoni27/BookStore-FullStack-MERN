import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import bannerImg from "../../assets/banner.png"
import { apstats, words } from "../../assets/dummydata"
import { container, glassBox, wordWrapper, wordClass, headerText, paragraphText, formContainer, inputWrapper, inputField, searchButton, statsContainer, statBox, statNumber, statLabel, imageSection, imageWrapper, imageStyle, overlayEffect, scrollTextSection, scrollText } from "../../assets/dummystyles"

const Banner = () => {
  const [wordIndex, setWordIndex] = useState(0)
  const [searchTerm, setSearchTerm] = useState("")
  const navigate = useNavigate()

  useEffect(() => {
    const timer = window.setInterval(() => {
      setWordIndex((current) => (current + 1) % words.length)
    }, 2600)
    return () => window.clearInterval(timer)
  }, [])

  const handleSearch = (event) => {
    event.preventDefault()
    const query = searchTerm.trim()
    navigate(query ? `/books?search=${encodeURIComponent(query)}` : "/books")
  }

  return (
    <section className="relative overflow-hidden bg-[#F4F7F6] px-4 py-10 md:px-8 md:py-16">
      <div className={container}>
        <div className={glassBox}>
          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.05fr_.95fr]">
            <div>
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-[#43C6AC]">Curated for curious minds</p>
              <h1 className={headerText}>
                Discover stories worth
                <span className={wordWrapper}>
                  <span key={words[wordIndex]} className={wordClass}>{words[wordIndex]}</span>
                </span>
              </h1>
              <p className={paragraphText}>
                Explore handpicked new releases, enduring classics, and books that stay with you long after the final page.
              </p>
              <form className={`${formContainer} mt-8`} onSubmit={handleSearch}>
                <div className={inputWrapper}>
                  <label htmlFor="hero-search" className="sr-only">Search for a book</label>
                  <input
                    id="hero-search"
                    type="search"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search by title or author"
                    className={inputField}
                  />
                </div>
                <button type="submit" className={searchButton}>Explore books</button>
              </form>
              <div className={statsContainer}>
                {apstats.slice(0, 3).map((stat) => (
                  <div key={stat.label} className={statBox}>
                    <p className={statNumber}>{stat.value}</p>
                    <p className={statLabel}>{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className={imageSection}>
              <div className={imageWrapper}>
                <img src={bannerImg} alt="A curated collection of books" className={imageStyle} />
                <div className={overlayEffect} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={scrollTextSection}>
        <p className={scrollText}>A new chapter is waiting</p>
      </div>
    </section>
  )
}

export default Banner