import footerLogo  from "../assets/footer-logo.png"
import { Link } from "react-router-dom"
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi"
import { quickLinks, socialLinks } from "../assets/dummydata"
import { footerStyles } from "../assets/dummystyles"

const Footer = () => {
  return (
    <footer className={footerStyles.footer}>
      <div className={footerStyles.container}>
        <div className={footerStyles.grid}>
          <div className={footerStyles.logoBlock}>
            <Link to="/" className={footerStyles.logoLink}>
              <img src={footerLogo} alt="" className={footerStyles.logoImg} />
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
            <form className={footerStyles.formWrap} onSubmit={(event) => event.preventDefault()}>
              <label htmlFor="newsletter-email" className="sr-only">Email address</label>
              <input id="newsletter-email" type="email" placeholder="Email address" className={footerStyles.input} />
              <button type="submit" className={footerStyles.button} aria-label="Subscribe"><FiMail className="h-4 w-4" /></button>
            </form>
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