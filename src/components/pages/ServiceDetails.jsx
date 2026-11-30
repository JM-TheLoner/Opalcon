import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import '../stylesheets/servicedetails.css'
import Header from '../layout/Header';
import Footer from '../layout/Footer';
import Categories from '../../data/Categories'
import SubServices from '../../data/SubServices'
import Images from '../../data/Images'
import OptionGroup from '../services/OptionGroup';
import { LuChevronLeft, LuChevronRight, LuClock, LuShoppingCart, LuImage, LuTag, LuPlus } from 'react-icons/lu'

const OPTION_LIMIT = 3 // pills shown in an option group before "Show more"

// "paperSizes" -> "Paper Sizes"
const formatKey = (key) =>
  key.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase())

const ServiceDetails = () => {

  const { categoryId } = useParams()
  const { hash } = useLocation()

  const [openGroups, setOpenGroups] = useState([]) // "serviceId:optionKey" for groups showing everything

  const stripRefs = useRef({})

  const category = Categories.find((c) => c.id === categoryId)

  // A hash (/services/cat_print#logo-design) scrolls to that service card while no hash means the page opens at the top.
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (target) {
        target.scrollIntoView()
        return
      }
    }
    window.scrollTo(0, 0)
  }, [hash, categoryId])

  const toggleGroup = (groupKey) => {
    setOpenGroups((current) =>
      current.includes(groupKey)
        ? current.filter((key) => key !== groupKey)
        : [...current, groupKey]
    )
  }

  const scrollStrip = (serviceId, direction) => {
    const strip = stripRefs.current[serviceId]
    if (!strip) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    strip.scrollBy({
      left: direction * strip.clientWidth * 0.8,
      behavior: reduced ? 'auto' : 'smooth',
    })
  }

  const linkstyle = {
    textDecoration: 'none'
  }

  if (!category) {console.log('no category')}

  // An id that isn't a category goes back to the services page.
  if (!category) return <Navigate to='/services' replace/>

  const services = SubServices.filter((s) => s.categoryId === category.id)

  return (
    <div className='ServiceDetails'>
      <Header title='Opalcon Limited'/>
      <div className='detailsContainer detailsFadeIn'>

        <div className='detailsHero'>          
          <h1 className='detailsHeadLine txtColor'>{category.title}</h1>
          <p className='detailsSubLine'>{category.description}</p>
        </div>

        <div className='detailsList'>
          {services.map((service) => {

            const images = Images.filter((image) => image.serviceIds.includes(service.id))
            const options = Object.entries(service.options ?? {}).filter(
              ([, values]) => Array.isArray(values) && values.length > 0
            )

            return (
              <div key={service.id} id={service.id} className='detailCard'>
                <img src={service.image} className='detailLead' alt={service.title}/>
                {/* {service.image ? (
                  <img src={service.image} className='detailLead' alt={service.title}/>
                ) : (
                  <div className='detailLead detailLeadFallback'>
                    <LuImage/>
                  </div>
                )} */}
                {/* to use in case of images not being present */}

                <div className='detailBody'>
                  <div className='detailTop'>
                    <h2 className='detailTitle txtColor'>{service.title}</h2>
                    <Link to={`/get-a-quote/add?service=${service.id}`} style={linkstyle} className='detailRequest'>
                      <LuPlus/>
                      <span>Get Quote</span>
                    </Link>
                  </div>
                  <p className='detailDesc'>{service.description}</p>
                  <div className='detailCardBorderSeparator'></div>
                  {(service.turnAround || service.minOrder) && (
                    <div className='detailFacts'>
                      {service.turnAround && (
                        <div className='detailFact'>
                          <LuClock className='detailFactIcon' aria-hidden='true'/>
                          <div>
                            <div className='detailFactValue txtColor'>{service.turnAround}</div>
                            <div className='detailFactLabel'>(estimated)</div>
                          </div>
                        </div>
                      )}
                      {service.turnAround && service.minOrder && <div className='detailFactDivider'></div>}
                      {service.minOrder && (
                        <div className='detailFact'>
                          <LuShoppingCart className='detailFactIcon' aria-hidden='true'/>
                          <div>
                            <div className='detailFactLabel'>Min. Order</div>
                            <div className='detailFactValue txtColor'>{service.minOrder}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {options.map(([key, values]) => {
                    const groupKey = `${service.id}:${key}`
                    const isOpen = openGroups.includes(groupKey)
                    const shown = isOpen ? values : values.slice(0, OPTION_LIMIT)

                    return (
                      <div key={key} className='detailGroup'>
                        <div className='detailGroupTitle txtColor'>{formatKey(key)}:</div>
                        <div className='detailPills'>
                          {shown.map((value) => (
                            <span key={value} className='detailPill'>{value}</span>
                          ))}
                          {values.length > OPTION_LIMIT && (
                            <button
                              type='button'
                              className='detailPill detailMore'
                              onClick={() => toggleGroup(groupKey)}
                              aria-expanded={isOpen}
                            >
                              {isOpen ? 'Show less' : 'Show more'}
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}

                  {images.length > 0 && (
                    <>
                      {images.length > 1 && (
                        <div className='detailStripHead'>
                          <button
                            type='button'
                            className='detailNavBtn'
                            onClick={() => scrollStrip(service.id, -1)}
                            aria-label={`Scroll ${service.title} images left`}
                          >
                            <LuChevronLeft/>
                          </button>
                          <button
                            type='button'
                            className='detailNavBtn'
                            onClick={() => scrollStrip(service.id, 1)}
                            aria-label={`Scroll ${service.title} images right`}
                          >
                            <LuChevronRight/>
                          </button>
                        </div>
                      )}
                      <div
                        className='detailStrip'
                        ref={(el) => {
                          stripRefs.current[service.id] = el
                        }}
                      >
                        {images.map((image) => (
                          <img
                            key={image.id}
                            src={image.src}
                            className='detailThumb'
                            alt={image.alt}
                            loading='lazy'
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className='detailsCta'>
          <LuTag className='detailsCtaIcon' aria-hidden='true'/>
          <div className='detailsCtaText'>
            <h2 className='detailsCtaHead txtColor_Rev'>Don't see what you need?</h2>
            <p className='detailsCtaDesc txtColor_Rev'>Request a custom quote and we'll bring your vision to life.</p>
          </div>
          <Link
            to={`/get-a-quote/add?category=${category.id}&service=other`}
            style={linkstyle}
            className='detailsCtaButton'
          >
            <span>Request a Custom Quote</span>
            <span>&#x2192;</span>
          </Link>
        </div>

      </div>
      <Footer/>
    </div>
  )
}

export default ServiceDetails
