import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { useFetchAllBooksQuery } from "../../redux/features/books/booksApi"
import defaultBooks from "../../assets/dummydata"
import { booksPageStyles } from "../../assets/dummystyles"
import BookCard from "./BookCard"

const BooksPage = () => {
  const { data: books = [] } = useFetchAllBooksQuery()
  const [searchParams] = useSearchParams()
  const searchQuery = searchParams.get("search") || ""
  const [search, setSearch] = useState(searchQuery)
  const [category, setCategory] = useState("all")
  const sourceBooks = books.length > 0 ? books : defaultBooks

  useEffect(() => {
    setSearch(searchQuery)
  }, [searchQuery])

  const categories = useMemo(() => {
    const availableCategories = new Map()

    sourceBooks.forEach((book) => {
      const label = typeof book.category === "string" ? book.category.trim() : ""
      const value = label.toLowerCase()
      if (value && !availableCategories.has(value)) {
        availableCategories.set(value, label)
      }
    })

    return [...availableCategories.entries()].sort(([first], [second]) =>
      first.localeCompare(second)
    )
  }, [sourceBooks])

  const filteredBooks = useMemo(() => {
    const query = search.trim().toLowerCase()
    return sourceBooks.filter((book) => {
      const matchesSearch = !query ||
        book.title?.toLowerCase().includes(query) ||
        book.author?.toLowerCase().includes(query)
      const bookCategory = typeof book.category === "string"
        ? book.category.trim().toLowerCase()
        : ""
      const matchesCategory = category === "all" ||
        bookCategory === category
      return matchesSearch && matchesCategory
    })
  }, [sourceBooks, search, category])

  return (
    <section className={booksPageStyles.container}>
      <div className={booksPageStyles.innerContainer}>
        <header className={booksPageStyles.headerWrapper}>
          <h1 className={booksPageStyles.headerTitle}>Browse the collection</h1>
          <p className={booksPageStyles.headerSubtitle}>Find a familiar favorite or the beginning of a new obsession.</p>
        </header>
        <div className={booksPageStyles.searchWrapper}>
          <label htmlFor="book-search" className="sr-only">Search books</label>
          <input
            id="book-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search title or author"
            className={booksPageStyles.searchInput}
          />
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className={booksPageStyles.selectBox}
            aria-label="Filter by category"
          >
            <option value="all">All categories</option>
            {categories.map(([value, label]) => (
              <option key={value} value={value}>
                {label.charAt(0).toUpperCase() + label.slice(1)}
              </option>
            ))}
          </select>
          <p className={booksPageStyles.resultText}>{filteredBooks.length} books</p>
        </div>
        {filteredBooks.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredBooks.map((book) => (
              <BookCard key={book._id || book.id} book={book} />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600">No books match this search.</p>
        )}
      </div>
    </section>
  )
}

export default BooksPage
