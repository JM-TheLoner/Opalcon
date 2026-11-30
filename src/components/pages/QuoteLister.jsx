import '../stylesheets/quoteComponents.css'
import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import Header from '../layout/Header'
import Footer from '../layout/Footer'
import QuoteItemCard from '../quote/QuoteItemCard'
import CustomerInfoForm from '../quote/CustomerInfoForm'
import { useQuote } from '../../context/QuoteContext'
import Categories from '../../data/Categories'
import SubServices from '../../data/SubServices'
import { LuLayers, LuPlus, LuTrash2, LuFileText, LuCheck } from 'react-icons/lu'

const QuoteLister = () => {

  const navigate = useNavigate()
  const { items, removeItem, clearQuote } = useQuote()

  const [confirm, setConfirm] = useState(null) // { type: 'remove', id, title } or { type: 'clear' }
  const [sent, setSent] = useState(null) // { name, email } after a successful send
  const [leaving, setLeaving] = useState([]) // ids fading out before they're removed

  const dialogRef = useRef(null)

  // Turn each saved item ({ id, categoryId, serviceId, details }) into what the card shows.
  // Items with no serviceId are "Other" requests.
  const cards = items.map((item) => {
    const category = Categories.find((c) => c.id === item.categoryId)
    const service = item.serviceId
      ? SubServices.find((s) => s.id === item.serviceId)
      : null

    return {
      id: item.id,
      categoryId: item.categoryId,
      categoryTitle: category?.title ?? 'Other',
      serviceTitle: item.serviceId
        ? (service?.title ?? 'Service no longer available')
        : 'Custom request',
      details: item.details,
    }
  })

  const count = cards.length

  const askRemove = (card) => {
    setConfirm({ type: 'remove', id: card.id, title: card.serviceTitle })
  }
  const askClear = () => {
    if (count === 0) return // nothing to clear, so the button does nothing
    setConfirm({ type: 'clear' })
  }
  const handleConfirm = () => {
    // A removed item fades out first; finishRemove takes it off the list when the animation ends.
    if (confirm?.type === 'remove') setLeaving((ids) => [...ids, confirm.id])
    if (confirm?.type === 'clear') clearQuote()
    setConfirm(null)
  }
  const finishRemove = (id) => {
    setLeaving((ids) => ids.filter((x) => x !== id))
    removeItem(id)
  }
  const handleSent = (customer) => {
    setSent(customer)
    clearQuote()
    window.scrollTo(0, 0)
  }

  // Keeps the native <dialog> in step with the confirm state.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (confirm && !dialog.open) dialog.showModal()
    if (!confirm && dialog.open) dialog.close()
  }, [confirm])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const linkstyle = {
    textDecoration: 'none'
  }

  // After a successful send, the confirmation replaces the form.
  if (sent) {
    return (
      <div className='QuoteLister'>
        <Header title='Opalcon Limited'/>
        <div className='quoteContainer'>
          <div className='quoteDone'>
            <div className='quoteDoneIcon'>
              <LuCheck/>
            </div>
            <h1 className='quoteDoneHead txtColor'>Request sent</h1>
            <p className='quoteDoneText'>
              Thanks{sent.name ? `, ${sent.name.split(' ')[0]}` : ''}. Your request is with us and a quote will be on its way to {sent.email} in a few days.
            </p>
            <div className='quoteDoneButtons'>
              <Link to={'/'} style={linkstyle} className='quoteAddButton'>Back Home</Link>
              <Link to={'/services'} style={linkstyle} className='quoteClearButton'>Browse Services</Link>
            </div>
          </div>
        </div>
        <Footer/>
      </div>
    )
  }

  return (
    <div className='QuoteLister'>
      <Header/>
      <div className='quoteContainer'>

        <div className='quoteHeadSection'>
          <div className='quoteEyebrow'>LET'S GET STARTED</div>
          <h1 className='quoteHeadLine txtColor'>Tell Us What You Need</h1>
          <p className='quoteSubLine txtColor'>
            Have something in mind?<br/>
            Tell us what you need and we'll get back to you
          </p>
        </div>

        <div className='quoteGrid'>
          <div className='quoteListCard'>
            <div className='quoteCardHead'>
              <div className='quoteHeadIcon'>
                <LuLayers/>
              </div>
              <div className='quoteHeadText'>
                <h2 className='quoteCardTitle txtColor'>Your Quote List</h2>
                <p className='quoteCardDesc txtColor'>Review the {items.length} {items.length === 1 ? 'service' : 'services'} you've added.</p>
              </div>
              <div className='quoteHeadButtons'>
                <Link to={'/get-a-quote/add'} style={linkstyle} className='quoteAddButton'>
                  <LuPlus/>
                  <span>Add a Service</span>
                </Link>
                <button type='button' className='quoteClearButton' onClick={askClear}>
                  <LuTrash2/>
                  <span>Clear All</span>
                </button>
              </div>
            </div>

            {count === 0 ? (
              <div className='quoteEmpty'>
                <div className='quoteEmptyArt'>
                  <LuFileText className='quoteEmptyDoc'/>
                  <div className='quoteEmptyPlus'>
                    <LuPlus/>
                  </div>
                </div>
                <p className='quoteEmptyHead txtColor'>No services chosen.</p>
                <p className='quoteEmptyDesc txtColor'>Add services to get started.</p>
              </div>
            ) : (
              <ul className='quoteItems'>
                {cards.map((card, index) => {
                  const isLeaving = leaving.includes(card.id)
                  return (
                    <li
                      key={card.id}
                      className={'quoteItem' + (isLeaving ? ' quoteItemLeaving' : '')}
                      onTransitionEnd={(e) => {
                        // target check ignores the card's own transitions bubbling up
                        if (isLeaving && e.target === e.currentTarget && e.propertyName === 'grid-template-rows') {
                          finishRemove(card.id)
                        }
                      }}
                    >
                      <div className='quoteItemInner'>
                        <QuoteItemCard
                          id={card.id}
                          number={index + 1}
                          categoryId={card.categoryId}
                          categoryTitle={card.categoryTitle}
                          serviceTitle={card.serviceTitle}
                          details={card.details}
                          onEdit={(id) => navigate(`/get-a-quote/add?edit=${id}`)}
                          onRemove={() => askRemove(card)}
                        />
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          {/* Renders the contact card and the Send Quote button as two siblings, so both land in this grid. */}
          <CustomerInfoForm items={cards} onSent={handleSent}/>
        </div>

      </div>
      <Footer/>

      <dialog
        ref={dialogRef}
        className='quoteDialog'
        aria-labelledby='quoteDialogTitle'
        onClose={() => setConfirm(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setConfirm(null)
        }}
      >
        <h2 id='quoteDialogTitle' className='quoteDialogHead txtColor'>
          {confirm?.type === 'clear' ? 'Clear your whole quote?' : 'Remove this service?'}
        </h2>
        <p className='quoteDialogText'>
          {confirm?.type === 'clear'
            ? 'All services will be taken off your quote request.'
            : `${confirm?.title ?? 'This service'} will be taken off your quote request.`}
        </p>
        <div className='quoteDialogButtons'>
          <button type='button' className='quoteDialogCancel' onClick={() => setConfirm(null)}>
            Cancel
          </button>
          <button type='button' className='quoteDialogConfirm' onClick={handleConfirm}>
            {confirm?.type === 'clear' ? 'Clear All' : 'Remove'}
          </button>
        </div>
      </dialog>
    </div>
  )
}

export default QuoteLister