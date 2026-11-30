import '../stylesheets/quoteBuilder.css'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import Header from '../layout/Header'
import Footer from '../layout/Footer'
import { useQuote, OTHER_ID } from '../../context/QuoteContext'
import Categories from '../../data/Categories'
import SubServices from '../../data/SubServices'
import { LuLayoutGrid, LuTag, LuListChecks, LuChevronDown, LuInfo, LuSend, LuSave } from 'react-icons/lu'

// The form's starting values.
// Edit mode (?edit=<id>) loads the saved item. Otherwise ?service=<id> or ?category=<id>
// can preselect the dropdowns, for links from the services pages.
const startingForm = (editing, searchParams) => {
  if (editing) {
    return {
      categoryId: editing.categoryId,
      serviceId: editing.serviceId || OTHER_ID,
      details: editing.details,
    }
  }
//   ?category=other                  -> category Others (the service becomes Others too)
//   ?service=<id>                    -> that service and its category
//   ?category=<id>&service=other     -> that category, service Others
//   ?category=<id>                   -> that category only
  const categoryParam = searchParams.get('category')
  const serviceParam = searchParams.get('service')

  if (categoryParam === 'other') {
    return { categoryId: OTHER_ID, serviceId: OTHER_ID, details: '' }
  }

  const service = SubServices.find((s) => s.id === searchParams.get('service'))
  if (service) return { 
    categoryId: service.categoryId, 
    serviceId: service.id, 
    details: '' 
  }

  const category = Categories.find((c) => c.id === searchParams.get('category'))
  if (category) return { 
    categoryId: category.id, 
    serviceId: serviceParam === 'other' ? OTHER_ID : '', 
    details: '' 
  }

  return { categoryId: '', serviceId: '', details: '' }
}

const QuoteBuilder = () => {

  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { getItem, addItem, updateItem } = useQuote()

  // An unknown or missing edit id just means a new item.
  const editId = searchParams.get('edit')
  const editing = editId ? getItem(editId) : undefined

  const [form, setForm] = useState(() => startingForm(editing, searchParams))
  const [errors, setErrors] = useState({})
  const [saveFailed, setSaveFailed] = useState(false)

  const fieldRefs = useRef({})

  const isOthers = form.categoryId === OTHER_ID
  const services = form.categoryId && !isOthers
    ? SubServices.filter((s) => s.categoryId === form.categoryId)
    : []

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const clearError = (key) => {
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }))
  }

  // A new category empties the service list. "Others" has nothing to pick, so the service is set for them.
  const handleCategory = (e) => {
    const categoryId = e.target.value
    setForm((current) => ({
      ...current,
      categoryId,
      serviceId: categoryId === OTHER_ID ? OTHER_ID : '',
    }))
    clearError('categoryId')
    clearError('serviceId')
  }
  const handleService = (e) => {
    setForm((current) => ({ ...current, serviceId: e.target.value }))
    clearError('serviceId')
  }
  const handleDetails = (e) => {
    setForm((current) => ({ ...current, details: e.target.value }))
    clearError('details')
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const found = {}
    if (!form.categoryId) found.categoryId = true
    if (!form.serviceId) found.serviceId = true
    if (!form.details.trim()) found.details = true
    setErrors(found)

    const firstInvalid = ['categoryId', 'serviceId', 'details'].find((key) => found[key])
    if (firstInvalid) {
      fieldRefs.current[firstInvalid]?.focus()
      return
    }

    // "Others" is saved as an empty serviceId. The lister shows it as a custom request.
    const saved = {
      categoryId: form.categoryId,
      serviceId: form.serviceId === OTHER_ID ? '' : form.serviceId,
      details: form.details.trim(),
    }

    if (editing) {
      updateItem(editing.id, saved)
    } else if (!addItem(saved)) {
      setSaveFailed(true)
      return
    }

    navigate('/get-a-quote')
  }

  const setRef = (key) => (el) => {
    fieldRefs.current[key] = el
  }

  const fieldClass = (key) => 'builderField' + (errors[key] ? ' builderFieldError' : '')

  return (
    <div className='QuoteBuilder'>
      <Header/>
      <div className='builderContainer'>

        <div className='builderHeadSection'>
          <h1 className='builderHeadLine txtColor'>{editing ? 'Edit Your Request' : 'Build Your Quote'}</h1>
          <p className='builderSubLine txtColor'>
            {editing
              ? 'Update the details below, then save your changes.'
              : <>Tell us about your project, and we'll get you<br className='builderBreak'/> a tailored quote.</>}
          </p>
        </div>

        <form className='builderForm' onSubmit={handleSubmit} noValidate>
          <div className='builderCard'>

            <div className='builderFields'>

              <div className='builderRow'>
                <div className='builderRowIcon'><LuLayoutGrid/></div>
                <div className='builderRowBody'>
                  <div className='builderLabelLine'>
                    <label htmlFor='builderCategory' className='builderLabel txtColor'>Category<span className='builderRequired'>*</span>
                    </label>
                    <div className='builderHelp'>
                      <LuInfo className='builderHelpIcon' aria-hidden='true'/>
                      <span>Need a little help? <Link to={'/services'} className='builderHelpLink'>Explore our services</Link></span>
                    </div>
                  </div>
                  <div className={fieldClass('categoryId')}>
                    <select
                      id='builderCategory'
                      ref={setRef('categoryId')}
                      className={'builderSelect' + (form.categoryId ? '' : ' builderSelectEmpty')}
                      value={form.categoryId}
                      onChange={handleCategory}
                      aria-required='true'
                      aria-invalid={errors.categoryId ? 'true' : undefined}
                      aria-describedby={errors.categoryId ? 'builderCategoryError' : undefined}
                    >
                      <option value='' disabled>Select a category...</option>
                      {Categories.map((category) => (
                        <option key={category.id} value={category.id}>{category.title}</option>
                      ))}
                      <option value={OTHER_ID}>Others</option>
                    </select>
                    <LuChevronDown className='builderSelectChevron' aria-hidden='true'/>
                  </div>
                  {errors.categoryId && <p id='builderCategoryError' className='builderError'>{errors.categoryId}</p>}
                </div>
              </div>

              <div className='builderRow'>
                <div className='builderRowIcon'><LuTag/></div>
                <div className='builderRowBody'>
                  <div className='builderLabelLine'>
                    <label htmlFor='builderService' className='builderLabel txtColor'>
                      Service <span className='builderRequired'>*</span>
                    </label>
                  </div>
                  <div className={fieldClass('serviceId') + (!form.categoryId || isOthers ? ' builderFieldDisabled' : '')}>
                    <select
                      id='builderService'
                      ref={setRef('serviceId')}
                      className={'builderSelect' + (form.serviceId ? '' : ' builderSelectEmpty')}
                      value={form.serviceId}
                      onChange={handleService}
                      disabled={!form.categoryId || isOthers}
                      aria-required='true'
                      aria-invalid={errors.serviceId ? 'true' : undefined}
                      aria-describedby={errors.serviceId ? 'builderServiceError' : undefined}
                    >
                      <option value='' disabled>
                        {form.categoryId ? 'Select a service...' : 'Select a category first...'}
                      </option>
                      {services.map((service) => (
                        <option key={service.id} value={service.id}>{service.title}</option>
                      ))}
                      {form.categoryId && <option value={OTHER_ID}>Others</option>}
                    </select>
                    <LuChevronDown className='builderSelectChevron' aria-hidden='true'/>
                  </div>
                  {errors.serviceId && <p id='builderServiceError' className='builderError'>{errors.serviceId}</p>}
                </div>
              </div>

              <div className='builderRow'>
                <div className='builderRowIcon'><LuListChecks/></div>
                <div className='builderRowBody'>
                  <div className='builderLabelLine'>
                    <label htmlFor='builderDetails' className='builderLabel txtColor'>
                      Project Details <span className='builderRequired'>*</span>
                    </label>
                  </div>
                  <div className={fieldClass('details') + ' builderFieldArea'}>
                    <textarea
                      id='builderDetails'
                      ref={setRef('details')}
                      className='builderTextArea'
                      rows={4}
                      value={form.details}
                      onChange={handleDetails}
                      placeholder="Describe what you want. Print Details, Amounts, Preferred Finishes, Sizes, etc..."
                      aria-required='true'
                      aria-invalid={errors.details ? 'true' : undefined}
                      aria-describedby={'builderDetailsNote' + (errors.details ? ' builderDetailsError' : '')}
                    />
                  </div>
                  {errors.details && <p id='builderDetailsError' className='builderError'>{errors.details}</p>}
                  <div id='builderDetailsNote' className='builderNote'>
                    <LuInfo className='builderNoteIcon' aria-hidden='true'/>
                    <span>Please don't include timelines.</span>
                  </div>
                </div>
              </div>

            </div>

            <aside className='builderAside' aria-hidden='true'>
              <svg className='builderAsideArt' viewBox='0 0 200 170' role='presentation'>
                <ellipse cx='100' cy='92' rx='92' ry='70' fill='#ece6ff'/>
                <rect x='52' y='26' width='84' height='108' rx='10' fill='#ffffff' stroke='#7a5cf5' strokeWidth='3'/>
                <rect x='80' y='17' width='28' height='16' rx='5' fill='#6a3cf5'/>
                <g>
                  <rect x='64' y='50' width='12' height='12' rx='3' fill='#5a38f5'/>
                  <path d='M67 56 l2.5 2.5 l4.5 -5' stroke='#ffffff' strokeWidth='1.8' fill='none' strokeLinecap='round' strokeLinejoin='round'/>
                  <rect x='82' y='54' width='40' height='5' rx='2.5' fill='#d9cffb'/>
                  <rect x='64' y='74' width='12' height='12' rx='3' fill='#5a38f5'/>
                  <path d='M67 80 l2.5 2.5 l4.5 -5' stroke='#ffffff' strokeWidth='1.8' fill='none' strokeLinecap='round' strokeLinejoin='round'/>
                  <rect x='82' y='78' width='40' height='5' rx='2.5' fill='#d9cffb'/>
                  <rect x='64' y='98' width='12' height='12' rx='3' fill='#5a38f5'/>
                  <path d='M67 104 l2.5 2.5 l4.5 -5' stroke='#ffffff' strokeWidth='1.8' fill='none' strokeLinecap='round' strokeLinejoin='round'/>
                  <rect x='82' y='102' width='40' height='5' rx='2.5' fill='#d9cffb'/>
                </g>
                <g transform='translate(146 72) rotate(35)'>
                  <rect x='-8' y='-8' width='16' height='12' rx='3' fill='#b9a6fa'/>
                  <rect x='-8' y='4' width='16' height='52' fill='#6a3cf5'/>
                  <polygon points='-8,56 8,56 0,74' fill='#f1edff'/>
                  <polygon points='-2.6,67 2.6,67 0,74' fill='#5a2bd6'/>
                </g>
                <g stroke='#6a3cf5' strokeWidth='3' strokeLinecap='round'>
                  <line x1='150' y1='22' x2='158' y2='32'/>
                  <line x1='162' y1='38' x2='174' y2='42'/>
                </g>
              </svg>
              <h2 className='builderAsideHead txtColor'>Tell us about your project</h2>
              <p className='builderAsideText txtColor'>Share the details, and we'll take it from there.</p>
            </aside>

          </div>

          {saveFailed && (
            <p className='builderSaveError' role='alert'>
              We couldn't add that to your quote. Check your choices and try again.
            </p>
          )}

          <button type='submit' className='builderSubmit builderButtonColorGrad'>
            {editing ? <LuSave/> : <LuSend/>}
            <span>{editing ? 'Save Changes' : 'Add Service'}</span>
          </button>
        </form>

      </div>
      <Footer/>
    </div>
  )
}

export default QuoteBuilder