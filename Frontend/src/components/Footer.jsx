import { Link } from "react-router-dom"
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi"
import { useState } from "react"
import { quickLinks, socialLinks } from "../assets/dummydata"
import { footerStyles } from "../assets/dummystyles"
import getBaseUrl from "../utils/baseURL"

const Footer = () => {
  const [newsletterEmail, setNewsletterEmail] = useState("")
  const [newsletterStatus, setNewsletterStatus] = useState(null)
  const [isSubscribing, setIsSubscribing] = useState(false)

  const handleNewsletterSubmit = async (event) => {
    event.preventDefault()
    setIsSubscribing(true)
    setNewsletterStatus(null)

    try {
      const response = await fetch(`${getBaseUrl()}/api/newsletter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newsletterEmail }),
      })
      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result.message || "Unable to subscribe right now. Please try again.")
      }

      setNewsletterEmail("")
      setNewsletterStatus({ type: "success", message: result.message })
    } catch (error) {
      setNewsletterStatus({
        type: "error",
        message: error instanceof Error
          ? error.message
          : "Unable to subscribe right now. Please try again.",
      })
    } finally {
      setIsSubscribing(false)
    }
  }

  return (
    <footer className={footerStyles.footer}>
      <div className={footerStyles.container}>
        <div className={footerStyles.grid}>
          <div className={footerStyles.logoBlock}>
            <Link to="/" className={footerStyles.logoLink}>
              <img src="/logoicon.png" alt="" className={footerStyles.logoImg} />
              <span className={footerStyles.logoText}>The Bookstore</span>
            </Link>
            <p className={footerStyles.aboutText}>Thoughtfully selected books for readers, collectors, and the endlessly curious.</p>
            <div className={footerStyles.socialWrap}>
              {socialLinks.map(({ Icon, url }) => (
                <a key={url} href={url} target="_blank" rel="noopener noreferrer" className={footerStyles.socialButton} aria-label="Visit our social page">
                  <Icon className={footerStyles.socialIcon} />
                </a>
              ))}
            </div>
          </div>
          <div className={footerStyles.quickLinksBlock}>
            <h3 className={footerStyles.quickLinksTitle}>Explore</h3>
            <ul className={footerStyles.quickLinksList}>
              {quickLinks.map((link) => (
                <li key={link.title}>
                  <Link to={link.url} className={footerStyles.quickLinkItem}>
                    <span className={footerStyles.quickLinkDot} />
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className={footerStyles.newsletterBlock}>
            <h3 className={footerStyles.newsletterTitle}>Reading notes</h3>
            <p className={footerStyles.newsletterText}>Monthly recommendations, author stories, and new releases.</p>
            <form className={footerStyles.formWrap} onSubmit={handleNewsletterSubmit}>
              <label htmlFor="newsletter-email" className="sr-only">Email address</label>
              <input
                id="newsletter-email"
                type="email"
                value={newsletterEmail}
                onChange={(event) => {
                  setNewsletterEmail(event.target.value)
                  setNewsletterStatus(null)
                }}
                placeholder="Email address"
                maxLength={254}
                autoComplete="email"
                required
                className={footerStyles.input}
              />
              <button
                type="submit"
                className={`${footerStyles.button} disabled:cursor-not-allowed disabled:opacity-60`}
                aria-label={isSubscribing ? "Subscribing" : "Subscribe"}
                disabled={isSubscribing}
              >
                <FiMail className="h-4 w-4" />
              </button>
            </form>
            {newsletterStatus && (
              <p
                role={newsletterStatus.type === "error" ? "alert" : "status"}
                className={`text-sm ${newsletterStatus.type === "error" ? "text-red-600" : "text-emerald-700"}`}
              >
                {newsletterStatus.message}
              </p>
            )}
          </div>
          <div className={footerStyles.contactBlock}>
            <h3 className={footerStyles.contactTitle}>Visit us</h3>
            <div className={footerStyles.contactList}>
              <p className={footerStyles.contactItem}><FiMapPin className={footerStyles.contactIcon} />123 Bookworm Lane, Kurunegala</p>
              <p className={footerStyles.contactRow}><FiPhone className={footerStyles.contactIconInline} />037-123-4567</p>
              <p className={footerStyles.contactRow}><FiMail className={footerStyles.contactIconInline} />hello@thebookstore.com</p>
            </div>
          </div>
        </div>
        <div className={footerStyles.copyrightWrap}>
          <p className={footerStyles.copyrightText}>© {new Date().getFullYear()} The Bookstore. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer