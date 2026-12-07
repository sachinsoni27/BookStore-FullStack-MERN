import { useState } from 'react'
import { contactPageStyles } from "../../assets/dummystyles"
import getBaseUrl from '../../utils/baseURL'

const ContactPage = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const handleChange = (event) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }))
    if (feedback) setFeedback(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    setFeedback(null)

    try {
      const response = await fetch(`${getBaseUrl()}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result.message || 'Unable to send your message. Please try again.')
      }

      setFormData({ name: '', email: '', message: '' })
      setFeedback({ type: 'success', text: 'Thanks for contacting us. Your message has been received.' })
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.message || 'Could not reach the bookstore. Please check your connection and try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className={contactPageStyles.containerStyle}>
      <div className="mx-auto max-w-5xl px-4">
        <header className={contactPageStyles.headerStyle}>
          <h1 className="text-4xl font-bold text-slate-900">Contact us</h1>
          <p className="mt-3 text-slate-600">Questions about an order, an event, or a recommendation? We are listening.</p>
        </header>
        <div className="grid gap-6 lg:grid-cols-3">
          <aside className={contactPageStyles.contactInfoCardStyle}>
            <h2 className={contactPageStyles.sectionHeadingStyle}>Bookstore details</h2>
            <address className="not-italic">
              <p className="text-sm text-slate-600">123 Bookworm Lane</p>
              <p className="mt-2 text-sm text-slate-600">Kurunegala, Sri Lanka</p>
            </address>
            <p className="mt-2 text-sm text-slate-600">
              <a href="tel:+94371234567" className="underline underline-offset-2 hover:text-slate-900">037-123-4567</a>
            </p>
            <p className="mt-2 text-sm text-slate-600">
              <a href="mailto:hello@thebookstore.com" className="underline underline-offset-2 hover:text-slate-900">hello@thebookstore.com</a>
            </p>
          </aside>
          <form className={`${contactPageStyles.contactFormCardStyle} lg:col-span-2`} onSubmit={handleSubmit}>
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className={contactPageStyles.labelStyle}>Name</label>
                <input
                  id="contact-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={contactPageStyles.inputStyle}
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  required
                />
              </div>
              <div>
                <label htmlFor="contact-email" className={contactPageStyles.labelStyle}>Email</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={contactPageStyles.inputStyle}
                  maxLength={254}
                  autoComplete="email"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="contact-message" className={contactPageStyles.labelStyle}>Message</label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows="5"
                  className={contactPageStyles.textareaStyle}
                  minLength={5}
                  maxLength={5000}
                  required
                />
              </div>
            </div>
            {feedback && (
              <p role={feedback.type === 'error' ? 'alert' : 'status'} className={`mt-4 text-sm ${feedback.type === 'success' ? 'text-emerald-700' : 'text-red-600'}`}>
                {feedback.text}
              </p>
            )}
            <button type="submit" disabled={isSubmitting} className={`${contactPageStyles.submitButtonStyle} mt-5`}>
              {isSubmitting ? 'Sending...' : 'Send message'}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

export default ContactPage
