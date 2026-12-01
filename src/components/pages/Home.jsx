import '../stylesheets/home.css'
import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react'; 
import Header from '../layout/Header';
import Footer from '../layout/Footer';
import Reveal from '../effects/Reveal'
import merchImg from '../../assets/images/merchImg.png'
import merchImg1 from '../../assets/images/merchImg1.png'
import merchImg2 from '../../assets/images/merchImg2.png'
import digiSolImg from '../../assets/images/digiSolImg.png'
import signageImg from '../../assets/images/signageImg.png'
import printProdImg from '../../assets/images/printProdImg.png'
import abstergo from '../../assets/images/abstergo.png'
import templar from '../../assets/images/templar.png'
import assassin from '../../assets/images/assassin.png'
import jedi from '../../assets/images/jedi.png'
import sith from '../../assets/images/sith.png'
import bioshock from '../../assets/images/bioshock.png'
import kingfishers from '../../assets/images/kingfishers.png'
import strategyImage from '../../assets/images/strategyImage.png'
import impactImage from '../../assets/images/impactImage.png'
import designImage from '../../assets/images/designImage.png'
import supportImage from '../../assets/images/supportImage.png'
import { FaAngleLeft, FaAngleRight, FaMagnifyingGlass } from 'react-icons/fa6';
import { FaPalette, FaPuzzlePiece, FaCheckCircle, FaPenNib, FaRegLightbulb } from "react-icons/fa";
import { IoRocket, IoBarChart } from "react-icons/io5";
import { PiHandshakeFill } from "react-icons/pi";

const Home = () => {

  const images = [
    {id: 0, src: merchImg1, alt: 'Branded Opalcon Products'},
    {id: 1, src: digiSolImg, alt: 'Digital Solutions'},
    {id: 2, src: merchImg, alt: 'Branded Opalcon Products'},
    {id: 3, src: printProdImg, alt: 'Print Production'},
    {id: 4, src: merchImg2, alt: 'Branded Customer Products'},
    {id: 5, src: signageImg, alt: 'Signage & Large Format'},
  ]

  const logos = [
    {id: 0, src:abstergo, alt:'abstergo'},
    {id: 1, src:templar, alt:'templar'},
    {id: 2, src:assassin, alt:'assassin'},
    {id: 3, src:jedi, alt:'jedi'},
    {id: 4, src:sith, alt:'sith'},
    {id: 5, src:bioshock, alt:'bioshock'},
    {id: 6, src:kingfishers, alt:'kingfishers'},
  ]

  const values = [
    {id: 0, src: designImage, alt: 'Creative Design', title: 'Creative Design', desc: 'We believe great work starts with bold ideas and thoughtful execution. Every design and solution is crafted with attention to detail, originality, and a commitment to standing out.'},
    {id: 1, src: strategyImage, alt: 'Strategic Branding', title: 'Strategic Branding', desc: 'Creativity works best when guided by purpose. We approach every project with careful thought, understanding your goals and finding effective ways to turn ideas into meaningful results.'},
    {id: 2, src: supportImage, alt: 'Dedicated Support', title: 'Dedicated Support', desc: "We see every project as a collaboration, not just a transaction. By understanding your needs and working closely with you, we create solutions that deliver lasting value and help you move forward."},
    {id: 3, src: impactImage, alt: 'Measurable Impact', title: 'Measurable Impact', desc: 'Every solution is designed with clear goals in mind, creating tangible value, improving experiences, and delivering results that contribute to your growth and long-term success.'},
  ]

  const steps = [
    {id: 0, Icon: FaMagnifyingGlass, rotate: false, title: 'Discovery', desc: 'Every successful project begins with understanding. We take the time to learn about your vision, goals, audience, and expectations so we can build on the right foundation.'},
    {id: 1, Icon: FaPuzzlePiece, rotate: true, title: 'Strategy', desc: 'With a clear understanding of your needs, we develop a focused approach for bringing your ideas to life. We identify the right direction, plan the details, and establish what success should look like.'},
    {id: 2, Icon: FaPenNib, rotate: true, title: 'Creation', desc: 'This is where ideas become reality. We combine creativity, technical expertise, and careful execution to develop solutions that reflect your vision and meet your requirements.'},
    {id: 3, Icon: FaCheckCircle, rotate: false, title: 'Delivery', desc: 'We bring everything together, review the final work, and ensure it meets the agreed expectations. The result is a carefully finished solution, ready for you to put into action.'},
  ]

  const [imageDisplay, setImageDisplay] = useState(0)
  const [imagePageCount, setImagePageCount] = useState(1)
  const [selfSlide, setSelfSlide] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(false);

  const imageRef = useRef(null)
  const isProgrammaticScroll = useRef(false)
  const targetPageRef = useRef(0)

  const goToImagePage = (page) => {
    const slider = imageRef.current
    if (!slider) return

    const pageCount = images.length;

    const nextPage = (page + pageCount) % pageCount

    targetPageRef.current = nextPage
    setImageDisplay(nextPage)

    const maxScroll = slider.scrollWidth - slider.clientWidth

    const targetPosition =
      nextPage === pageCount - 1
        ? maxScroll
        : Math.min(nextPage * slider.clientWidth, maxScroll)

    isProgrammaticScroll.current = true

    slider.scrollTo({
      left: targetPosition,
      behavior: reducedMotion ? 'instant' : 'smooth'
    })
  }
  const moveRightSelf = () => {
    goToImagePage(targetPageRef.current + 1)
  }
  const moveRight = () => {
    goToImagePage(targetPageRef.current + 1)

    if (selfSlide) {
      setSelfSlide(false)
    }
  }
  const moveLeft = () => {
    goToImagePage(targetPageRef.current - 1)
    
    if (selfSlide) {
      setSelfSlide(false)
    }
  }

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    )

    setReducedMotion(mediaQuery.matches)

    const handleChange = (event) => {
      setReducedMotion(event.matches)
    }

    mediaQuery.addEventListener('change', handleChange)

    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [])
  useEffect(() => {
    const slider = imageRef.current
    if (!slider) return

    let scrollTimer

    const updatePageCount = () => {
      const count = Math.max(1, Math.ceil(slider.scrollWidth / slider.clientWidth) )

      setImagePageCount(count)

      if (targetPageRef.current >= count) {
        targetPageRef.current = count - 1
        setImageDisplay(count - 1)
      }
    }

const handleScroll = () => {
  const currentPage = Math.min(
    images.length - 1,
    Math.max(0, Math.round(slider.scrollLeft / slider.clientWidth))
  );

  if (!isProgrammaticScroll.current) {
    setImageDisplay(currentPage);
  }

  clearTimeout(scrollTimer);

  scrollTimer = setTimeout(() => {
    const finalPage = Math.min(
      images.length - 1,
      Math.max(0, Math.round(slider.scrollLeft / slider.clientWidth))
    );

    setImageDisplay(finalPage);
    targetPageRef.current = finalPage;
    isProgrammaticScroll.current = false;
  }, 200);
};

    updatePageCount();

    const observer = new ResizeObserver(updatePageCount);
    observer.observe(slider);

    window.addEventListener('resize', updatePageCount);
    slider.addEventListener('scroll', handleScroll);

    return () => {
      clearTimeout(scrollTimer);
      observer.disconnect();
      window.removeEventListener('resize', updatePageCount);
      slider.removeEventListener('scroll', handleScroll);
    };
  }, [imagePageCount])
  useEffect(() => {
      // 1. Set up the interval
      const intervalId = setInterval(() => {
        if (selfSlide) {
          moveRightSelf()
        }
      }, 5000)

      // 2. Clean up the interval
      return () => clearInterval(intervalId);
  }, [selfSlide, reducedMotion]) // Empty array ensures this runs only once on mount
  useEffect(()=>{
    window.scrollTo(0,0)
  }, [])
 
  const linkstyle = {
    textDecoration:"none"
  }

  return (
    <div className='Home'>
      <Header title="Opalcon Limited"/>
      <div className='homeContainer'>
        <Reveal className='HomeLayerOne'>
          <div className='leftside'>
            <div className='Overline'>
              <div className='overlineDash'></div>
              <div className='overlineText txtColor_Rev'>
                <div>STRATEGY</div>
                <div>·</div>
                <div>CREATIVITY</div>
                <div>·</div>
                <div>IMPACT</div>
              </div>
            </div>
            <div className="TopLine">
              <div className="ToplineText">
                  <div className='txtColor_Rev'>Build a Brand That</div>
                  <div className='homeTxtColorRGB_Rev'>Stands Out</div>
              </div>
            </div>      
            <div className="lineTwo">
              <p className="txtColor_Rev">From brand identity and design to printing and production,<br/>We make an Impact bringing your ideas to life.</p>        
            </div>

            <div className='sidebutton'>
              <Link to={'/services'} style={linkstyle}>
                <button className='toServiceButton homebuttoncolorgrad'>
                  <div className='seeWork'>
                      <div className='btnWords'>Explore Our Services</div>
                      <div className='btnIcon'>&#x2192;</div>
                  </div>                      
                </button>
              </Link>
            </div>
          </div>
          
          <div className="rightside">            
            <div className='homeImgCont' ref={imageRef}>
              {images.map((image)=>(
                <img key={image.id} src={image.src} className="homeImg" alt={image.alt} onClick={()=>{setSelfSlide(!selfSlide)}}/> 
              ))}        
              <div className='imgNav'>
                <button className='imgNavBtn' onClick={moveLeft}>
                  <FaAngleLeft size={20} color='#fafafa'/>
                </button>
                <button className='imgNavBtn' onClick={moveRight}>
                  <FaAngleRight size={20} color='#fafafa'/>
                </button>                      
              </div>    
            </div>
            <div className='scrollPointsHome'> 
              {images.map((image, index) => (
                <div
                  key={image.id}
                  onClick={() => {
                    setSelfSlide(false);
                    goToImagePage(index);
                  }}
                  className={
                    imageDisplay === index
                      ? 'imageScrollHere'
                      : 'imageScrollThere'
                  }
                />
              ))}
            </div>        
          </div> 
        </Reveal>

        <Reveal className='HomeLayerTwo'>
          <div className='homeValuesOverline'>
            <div className='homeValuesDash'></div>
            <h2 className='homeValuesHeadLine'>Creativity and Excellence</h2>
            <div className='homeValuesDash'></div>
          </div> <div className='homeValuesGrid'>
            {values.map((value) => (
              <div key={value.id} className='homeValueCard'>
                <div className='homeValueImgWrap'>
                  <img src={value.src} className='homeValueImg' alt={value.alt}/>
                </div>
                <p className='homeValueTitle txtColor'>{value.title}</p>
                <p className='homeValueDesc'>{value.desc}</p>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal className='HomeLayerThree'>
          <div className='processCard'>
            <p className='processEyebrow'>Our Process</p>
            <h2 className='processHeadLine txtColor'>How We Bring Brands To Life</h2>
            <p className='processSubLine'>From understanding your vision to delivering the final result, we make every step purposeful, collaborative, and focused on quality.</p>
            <div className='processList'>
              {steps.map((step) => (
                <div key={step.id} className='processStep'>
                  <div className='processStepTop'>
                    <div className='processStepImg'>
                      <step.Icon className='processStepIcon' style={step.rotate ? {transform: 'rotate(270deg)'} : undefined}/>
                    </div>
                    <h3 className='processStepHead txtColor'>{step.title}</h3>
                  </div>
                  <div className='processStepText'>
                    <p className='processStepDesc'>{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal className='HomeLayerFour'>
          <div className='layerFourTop'>
            <div className='homeBrandsDash'></div>    
            <p className="LayerFourHeadLine txtColor">BRANDS WE'VE WORKED WITH</p> 
            <div className='homeBrandsDash'></div>               
          </div>
          <div className='brandLogoList'>
            {logos.map((logo)=>(
              <img className='brandLogo' key={logo.id} src={logo.src} alt={logo.alt}/>
            ))}
          </div>
        </Reveal>

        <Reveal className='HomeLayerFive'>
          <div className='layerFive'>
            <div className='layerFiveText'>
              <p className='fiveTextHead txtColor_Rev'>Ready to Build a Brand that Cuts Through the Noise?</p>
              <p className='fiveTextDesc txtColor_Rev'>Let's turn your ideas into reality</p>
            </div>
            <div className='layerFiveButton'>                
              <Link to={'/contact'} style={linkstyle}>
                <button className='layerFiveCTAButton'>
                  <div className='layerFiveCTASeeWork'>
                      <div className='layerFiveCTABtnWords'>Get In Touch</div>
                      <div className='layerFiveCTABtnIcon'>&#x2192;</div>
                  </div>                      
                </button>
              </Link>
            </div>
          </div>
        </Reveal>        
      </div>
      <Footer/>
    </div>
  )
}

export default Home
