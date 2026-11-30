import '../stylesheets/services.css'
import Header from '../layout/Header';
import Footer from '../layout/Footer';
import { Link } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import Categories from '../../data/Categories'
import SubServices from '../../data/SubServices'
import Images from '../../data/Images'
import servicesHeroImg from '../../assets/images/servicesPageHeroImg.png'
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu'


const PILL_LIMIT = 3 

const Services = () => {
  
 
  const [search, setsearch] = useState('')
  const [expanded, setExpanded] = useState([])

  const stripRefs = useRef({})

  const toggleExpanded = (categoryId) => {
    setExpanded((current) =>
      current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId]
    )
  }

  const scrollStrip = (categoryId, direction) => {
    const strip = stripRefs.current[categoryId]
    if (!strip) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    strip.scrollBy({
      left: direction * strip.clientWidth * 0.8,
      behavior: reduced ? 'auto' : 'smooth',
    })
  }

  const stop = (e) => e.stopPropagation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const linkstyle = {
    textDecoration: 'none'
  }


 return (
    <div className='Services'>
      <Header/>
      <div className='servicesContainer servicesFadeIn'>

        <div className='servicesHero'>
          <div className='servicesHeroText'>
            <div className='servicesEyebrow'>
              <div className='servicesEyebrowDash'></div>
              <span>WHAT WE DO</span>
              <div className='servicesEyebrowDash'></div>
            </div>
            <h1 className='servicesHeadLine txtColor'>Our Services</h1>
            <p className='servicesSubLine'>
              From print and production to creative design
              and digital solutions, discover the services that
              help bring your ideas to life.
            </p>
          </div>
          <div className='servicesHeroImgCont'>
            <img src={servicesHeroImg} className='servicesHeroImg' alt='Opalcon branded print and merchandise'/>
          </div>
        </div>

        <div className='servicesList'>
          {Categories.map((category) => {

            const services = SubServices.filter((s) => s.categoryId === category.id)
            
            const shownSrcs = []
            const images = []
            services.forEach((service) => {
              Images.forEach((image) => {
                if (image.serviceIds.includes(service.id) && !shownSrcs.includes(image.src)) {
                  shownSrcs.push(image.src)
                  images.push(image)
                }
              })
            })

            const isOpen = expanded.includes(category.id)
            const pills = isOpen ? services : services.slice(0, PILL_LIMIT)
            const hiddenCount = services.length - PILL_LIMIT

            return (
              <div key={category.id} className='serviceCard'>
                <img src={category.image} className='serviceLead' alt={category.title}/>

                <div className='serviceBody'>
                  <h2 className='serviceTitle txtColor'>{category.title}</h2>
                  <p className='serviceDesc'>{category.description}</p>
                  
                  <div className='servicePills'>
                    {pills.map((service) => (
                      <Link
                        key={service.id}
                        to={`/services/${category.id}#${service.id}`}
                        style={linkstyle}
                        className='servicePill'
                      >
                        {service.title}
                      </Link>
                    ))}
                    {hiddenCount > 0 && (
                      <button
                        type='button'
                        className='servicePill servicePillMore'
                        onClick={() => toggleExpanded(category.id)}
                        aria-expanded={isOpen}
                      >
                        {isOpen ? 'Show less' : `+${hiddenCount} more`}
                      </button>
                    )}
                  </div>

                  <div className='serviceStripHead'>
                    <Link to={`/services/${category.id}`} className='serviceExplore' style={linkstyle}>Explore {category.title} &#x2192;</Link>
                    {images.length > 1 && (
                      <div className='serviceStripNav' onClick={stop}>
                        <button
                          type='button'
                          className='serviceNavBtn'
                          onClick={() => scrollStrip(category.id, -1)}
                          aria-label={`Scroll ${category.title} images left`}
                        >
                          <LuChevronLeft/>
                        </button>
                        <button
                          type='button'
                          className='serviceNavBtn'
                          onClick={() => scrollStrip(category.id, 1)}
                          aria-label={`Scroll ${category.title} images right`}
                        >
                          <LuChevronRight/>
                        </button>
                      </div>
                    )}
                  </div>

                  {images.length > 0 && (
                    <div
                      className='serviceStrip'
                      ref={(el) => {
                        stripRefs.current[category.id] = el
                      }}
                    >
                      {images.map((image) => (
                        <img
                          key={image.id}
                          src={image.src}
                          className='serviceThumb'
                          alt={image.alt}
                          loading='lazy'
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className='servicesCta'>
          <div className='servicesCtaText'>
            <h2 className='servicesCtaHead txtColor_Rev'>Don't see what you need?</h2>
            <p className='servicesCtaDesc txtColor_Rev'>Tell us about your project and we'll build a quote around it.</p>
          </div>
          {/* The builder will read ?category=other and implement it */}
          <Link to={'/get-a-quote/add?category=other'} style={linkstyle} className='servicesCtaButton'>
            <span>Request a Custom Quote</span>
            <span>&#x2192;</span>
          </Link>
        </div>

      </div>
      <Footer/>
    </div>
  )
}

export default Services