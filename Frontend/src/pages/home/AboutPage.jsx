import { branches, teamMembers } from "../../assets/dummydata"
import { homeAboutStyles } from "../../assets/dummystyles"
import bannerImg from "../../assets/banner.png"

const AboutPage = () => {
  return (
    <section className={homeAboutStyles.wrapper}>
      <div className={homeAboutStyles.container}>
        <div className={homeAboutStyles.aboutGrid}>
          <div className={homeAboutStyles.imageWrapper}>
            <div className={homeAboutStyles.imageContainer}>
              <img src={bannerImg} alt="The bookstore collection" className={homeAboutStyles.aboutImage} />
            </div>
          </div>
          <div>
            <h1 className={homeAboutStyles.aboutHeader}>A bookstore built for discovery</h1>
            <div className={homeAboutStyles.underline} />
            <p className={`${homeAboutStyles.aboutText} mt-6`}>
              We bring together timeless writing and fresh voices, pairing every shelf with local expertise and a genuine love of reading.
            </p>
          </div>
        </div>
        <header className="mb-10 text-center">
          <h2 className={homeAboutStyles.sectionHeader}>Meet the curators</h2>
          <div className={homeAboutStyles.headerUnderline} />
        </header>
        <div className={homeAboutStyles.bookGrid}>
          {teamMembers.map((member) => (
            <article key={member.name} className={homeAboutStyles.bookCardWrap}>
              <div className={homeAboutStyles.bookCard}>
                <div className={homeAboutStyles.bookImageWrapper}>
                  <img src={member.img} alt={member.name} className={homeAboutStyles.bookImage} />
                </div>
                <div className={homeAboutStyles.bookContent}>
                  <h3 className={homeAboutStyles.bookTitle}>{member.name}</h3>
                  <p className={homeAboutStyles.bookAuthor}>{member.role}</p>
                  <p className={homeAboutStyles.bookDesc}>{member.bio}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {branches.map((branch) => (
            <article key={branch.city} className="rounded-xl border border-[#43C6AC]/20 bg-white p-5">
              <h3 className="text-lg font-semibold text-slate-900">{branch.city}</h3>
              <p className="mt-2 text-sm text-slate-600">{branch.address}</p>
              <p className="mt-1 text-sm text-slate-600">{branch.contact}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default AboutPage
