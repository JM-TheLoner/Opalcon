import { useRef, useState } from 'react'
import '../stylesheets/quoteComponents.css'
import emailjs from '@emailjs/browser'
import { LuMail, LuUser, LuMapPin, LuMessageSquare, LuSend } from 'react-icons/lu'

// Fill these in when your EmailJS account is ready. Until then, sending shows the error message.
const SERVICE_ID = ''
const TEMPLATE_ID = ''
const PUBLIC_KEY = ''

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/ // [^\s@]+ means 'everything except the @ symbol and a whitespace (/s). the first ^ and the last $ are to make sure that the address is all that's in the field not just in a sentence in the field
const FIELD_ORDER = ['name', 'email', 'location']
const FORM_ID = 'contactInfoForm'
const EMPTY_FORM = { name: '', email: '', location: '', info: '' }

const validate = (form) => {
  const found = {}
  if (!form.name.trim()) found.name = true
  if (!form.email.trim()) found.email = true
  else if (!EMAIL_RE.test(form.email.trim())) found.email = 'Enter a valid email address.'
  if (!form.location.trim()) found.location = true
  return found
}

const CustomerInfoForm = ({ items, onSent }) => {

  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | error | empty

  const fieldRefs = useRef({})

  const sending = status === 'sending'

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (sending) return

    const found = validate(form)
    setErrors(found)

    const noServices = items.length === 0
    if (noServices) setStatus('empty')

    const firstInvalid = FIELD_ORDER.find((key) => found[key])
    if (firstInvalid) {
      fieldRefs.current[firstInvalid]?.focus()
      return
    }
    if (noServices) return

    setStatus('sending')

    const customer = {
      name: form.name.trim(),
      email: form.email.trim(),
      location: form.location.trim(),
      info: form.info.trim(),
    }

    try {
      if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
        throw new Error("EmailJS isn't configured yet (service ID, template ID or public key is blank).")
      }

      // Plain-text list of services. In the EmailJS template, put {{services}}
      // inside an element with `white-space: pre-line` so the line breaks show.
      const services = items.map( (item, i) =>
        `${i + 1}. ${item.serviceTitle} (${item.categoryTitle})\n ${item.details?.trim() || 'No details added'}`
      ).join('\n\n')

      // Template variables: {{customer_name}}, {{customer_email}}, {{customer_location}},
      // {{additional_info}}, {{service_count}}, {{services}}, {{reply_to}}
      await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
          customer_name: customer.name,
          customer_email: customer.email,
          customer_location: customer.location,
          additional_info: customer.info || 'None given',
          service_count: String(items.length),
          services,
          reply_to: customer.email,
        },
        { publicKey: PUBLIC_KEY }
      )

      onSent?.({ name: customer.name, email: customer.email })
    } catch (err) {
      console.error(err)
      setStatus('error')
    }
  }

  // Props shared by the three required inputs.
  const fieldProps = (key, label) => ({
    id: `contact-${key}`,
    name: key,
    value: form[key],
    onChange: handleChange,
    ref: (el) => {
      fieldRefs.current[key] = el
    },
    'aria-label': label,
    'aria-required': 'true',
    'aria-invalid': errors[key] ? 'true' : undefined,
    'aria-describedby': typeof errors[key] === 'string' ? `contact-${key}-error` : undefined,  })

  const fieldClass = (key) => 'contactField' + (errors[key] ? ' contactFieldError' : '')

  return (
    <>
      <form id={FORM_ID} className='contactCard' onSubmit={handleSubmit} noValidate>
        <div className='contactCardHead'>
          <div className='contactHeadIcon'>
            <LuMail/>
          </div>
          <div className='contactHeadText'>
            <h2 className='contactCardTitle txtColor'>Contact Info</h2>
            <p className='contactCardDesc'>We'll get back to you with a quote.</p>
          </div>
        </div>

        <div className='contactFields'>
          <div className={fieldClass('name')}>
            <div className='contactFieldIcon'><LuUser/></div>
            <input type='text' placeholder='Name' autoComplete='name' {...fieldProps('name', 'Full name')}/>
          </div>
          {errors.name === 'string' && <p id='contact-name-error' className='contactError'>{errors.name}</p>}

          <div className={fieldClass('email')}>
            <div className='contactFieldIcon'><LuMail/></div>
            <input type='email' placeholder='Email' autoComplete='email' {...fieldProps('email', 'Email address')}/>
          </div>
          {errors.email === 'string' && <p id='contact-email-error' className='contactError'>{errors.email}</p>}

          <div className={fieldClass('location')}>
            <div className='contactFieldIcon'><LuMapPin/></div>
            <input type='text' placeholder='Location' {...fieldProps('location', 'Location')}/>
          </div>
          {errors.location === 'string' && <p id='contact-location-error' className='contactError'>{errors.location}</p>}

          <div className='contactField contactFieldArea'>
            <div className='contactFieldIcon'><LuMessageSquare/></div>
            <textarea
              id='contact-info'
              name='info'
              rows={3}
              value={form.info}
              onChange={handleChange}
              aria-label='Additional information, for example a deadline or special requests'
            />
            {!form.info && (
              <div className='contactAreaHint' aria-hidden='true'>
                <span className='contactAreaHintMain'>Additional Information</span>
                <span className='contactAreaHintSub'>e.g. deadline, special requests, etc.</span>
              </div>
            )}
          </div>
        </div>
      </form>

      {/* Sits outside the card so it can span the full width under both cards. It submits the form above through the form attribute. */}
      <div className='sendRow'>
        {status === 'error' && (
          <p className='sendError' role='alert'>
            Couldn't send your request. Check your connection and try again.
          </p>
        )}
        {status === 'empty' && items.length === 0 && (
          <p className='sendError' role='alert'>
            Add at least one service to your quote before sending.
          </p>
        )}
        <button type='submit' form={FORM_ID} className='sendButton' disabled={sending}>
          <LuSend/>
          <span>{sending ? 'Sending…' : 'Send Quote'}</span>
        </button>
      </div>
    </>
  )
}

export default CustomerInfoForm