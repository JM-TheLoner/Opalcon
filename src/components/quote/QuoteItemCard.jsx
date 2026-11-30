import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import '../stylesheets/quoteComponents.css'
import { LuPrinter, LuShirt, LuSignpost, LuPenTool, LuGlobe, LuLightbulb, LuPencil, LuTrash2, LuChevronDown} from 'react-icons/lu'

const categoryIcons = {
  'cat_print': LuPrinter,
  'cat_apparel': LuShirt,
  'cat_signage': LuSignpost,
  'cat_design': LuPenTool,
  'cat_digital': LuGlobe,
}

const QuoteItemCard = ({
  id,
  number,
  categoryId,
  categoryTitle,
  serviceTitle,
  details,
  onEdit,
  onRemove,
}) => {

  const [expanded, setExpanded] = useState(false) // drives the 'show more' button label and aria
  const [clamped, setClamped] = useState(true) // the 2-line clamp for when the 'show more' is necessary, only on while fully closed
  const [overflows, setOverflows] = useState(false)

  const detailsRef = useRef(null)
  const collapsedHeight = useRef(0)
  const detailsId = useId() //to prevent repeated ids

  const CategoryIcon = categoryIcons[categoryId] ?? LuLightbulb
  const hasDetails = Boolean(details && details.trim())
  const numberLabel = String(number).padStart(2, '0') //to make the number go from '01' instead of '1'

  // Only offer "Show more" when the clamped text is actually cut off.
  useEffect(() => {
    const element = detailsRef.current
    if (!element) return

    const checkOverflow = () => {
      if (!expanded) setOverflows(element.scrollHeight > element.clientHeight + 1)
    }

    checkOverflow()
    const observer = new ResizeObserver(checkOverflow)
    observer.observe(element)

    return () => observer.disconnect()
  }, [details, expanded])

  // Locks the current height as the start point, then flips the state.
  const toggle = () => {
    const element = detailsRef.current
    if (!element) return
    if (clamped) collapsedHeight.current = element.offsetHeight
    element.style.height = `${element.offsetHeight}px`
    if (!expanded) setClamped(false) // unclamp now so the full text can be measured
    setExpanded((open) => !open)
  }

  // Animates the height from the locked start point to the new size.
  //useLayoutEffect is essentially a useeffect that does'nt halts load to make the changes to view before allowing it only after it's done
  //useEffect Runs after the browser paints the screen. If you change how something looks inside useEffect, the user might briefly see the "old" look flash before it snaps into the "new" look.
  // Always start with useEffect because pausing the screen can make your app feel sluggish. Only switch to useLayoutEffect if you notice your UI flickering or jumping around when it loads.
  useLayoutEffect(() => {
    const element = detailsRef.current
    if (!element || !element.style.height) return // only when toggle() started an animation

    void element.offsetHeight // commit the start height before changing it
    element.style.height = expanded
      ? `${element.scrollHeight}px`
      : `${collapsedHeight.current}px`

    const done = (e) => {
      if (e.target !== element || e.propertyName !== 'height') return
      element.style.height = '' // back to auto so later resizes still fit
      if (!expanded) setClamped(true) // re-clamp only once fully closed
    }
    element.addEventListener('transitionend', done)
    return () => element.removeEventListener('transitionend', done)
  }, [expanded])

  const detailsClass =
    'qCardDetails' +
    (clamped ? '' : ' qCardDetailsOpen') +
    (hasDetails ? '' : ' qCardDetailsEmpty')

  return (
    <article className='qCard'>
      <div className='qCardNumber'>{numberLabel}</div>

      <div className='qCardBody'>
        <div className='cardChipCont'>
            <div className='qCardChip' title={categoryTitle}>
                <CategoryIcon className='qCardChipIcon' aria-hidden='true'/>
                <span className='qCardChipLabel'>{categoryTitle}</span>
            </div>
        </div>

        <h3 className='qCardTitle txtColor'>{serviceTitle}</h3>

        <p id={detailsId} ref={detailsRef} className={detailsClass}>
          {hasDetails ? details : 'No details available'}
        </p>

        {(overflows || expanded) && (
          <button
            type='button'
            className='qCardToggle'
            onClick={toggle}
            aria-expanded={expanded}
            aria-controls={detailsId}
          >
            <LuChevronDown
              className={'qCardChevron' + (expanded ? ' qCardChevronFlipped' : '')}
              aria-hidden='true'
            />
            <span>{expanded ? 'Show less' : 'Show more'}</span>
          </button>
        )}
      </div>

      <div className='qCardActions'>
        <button
          type='button'
          className='qCardBtn'
          onClick={() => onEdit?.(id)}
          aria-label={`Edit ${serviceTitle}`}
          title='Edit'
        >
          <LuPencil aria-hidden='true'/>
        </button>
        <button
          type='button'
          className='qCardBtn qCardBtnDanger'
          onClick={() => onRemove?.(id)}
          aria-label={`Remove ${serviceTitle}`}
          title='Remove'
        >
          <LuTrash2 aria-hidden='true'/>
        </button>
      </div>
    </article>
  )
}

export default QuoteItemCard