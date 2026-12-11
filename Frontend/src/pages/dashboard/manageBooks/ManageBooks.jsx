import { useState } from 'react'
import { Link } from 'react-router-dom'
import { HiViewGridAdd } from 'react-icons/hi'
import { FiSearch } from 'react-icons/fi'
import Swal from 'sweetalert2'
import { useDeleteBookMutation, useFetchAllBooksQuery } from '../../../redux/features/books/booksApi'
import formatCurrency from '../../../utils/formatCurrency'

const ManageBooks = () => {
    const [search, setSearch] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('all')
    const [deletingBookId, setDeletingBookId] = useState(null)
    const { data: books = [], isLoading, isError, refetch } = useFetchAllBooksQuery()
    const [deleteBook] = useDeleteBookMutation()

    const categories = [...new Set(books.map((book) => book.category).filter(Boolean))]
        .sort((firstCategory, secondCategory) => firstCategory.localeCompare(secondCategory))
    const query = search.trim().toLowerCase()
    const filteredBooks = books.filter((book) => {
        const matchesCategory = categoryFilter === 'all' || book.category === categoryFilter
        const searchText = `${book.title || ''} ${book.category || ''} ${book.description || ''}`.toLowerCase()
        return matchesCategory && searchText.includes(query)
    })

    const handleDeleteBook = async (book) => {
        const confirmation = await Swal.fire({
            title: 'Delete this book?',
            text: `"${book.title}" will be removed from the catalog.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Delete book',
            cancelButtonText: 'Keep book',
            confirmButtonColor: '#dc2626',
        })

        if (!confirmation.isConfirmed) return

        setDeletingBookId(book._id)
        try {
            await deleteBook(book._id).unwrap()
            await Swal.fire({ title: 'Book deleted', icon: 'success', timer: 1300, showConfirmButton: false })
        } catch (error) {
            await Swal.fire({
                title: 'Could not delete book',
                text: error?.data?.message || 'Check the connection and try again.',
                icon: 'error',
            })
        } finally {
            setDeletingBookId(null)
        }
    }

    return (
        <section className="space-y-5">
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">Manage books</h1>
                    <p className="mt-1 text-sm text-slate-600">Search the catalog, update book details, or remove a listing.</p>
                </div>
                <Link
                    to="/dashboard/add-new-book"
                    className="inline-flex h-10 items-center gap-2 rounded bg-purple-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-purple-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2"
                >
                    <HiViewGridAdd aria-hidden="true" className="h-5 w-5" />
                    Add book
                </Link>
            </header>

            <div className="flex flex-wrap items-center gap-3 border-y border-slate-200 py-4">
                <label className="relative min-w-56 flex-1">
                    <span className="sr-only">Search books</span>
                    <FiSearch aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                        id="manage-books-search"
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search title, category, or description"
                        className="h-10 w-full rounded border border-slate-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-600">
                    <span>Category</span>
                    <select
                        value={categoryFilter}
                        onChange={(event) => setCategoryFilter(event.target.value)}
                        className="h-10 rounded border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    >
                        <option value="all">All categories</option>
                        {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                    </select>
                </label>
                <p aria-live="polite" className="text-sm text-slate-600">
                    {filteredBooks.length} of {books.length} books
                </p>
            </div>

            {isLoading ? (
                <p role="status" className="py-10 text-center text-sm text-slate-600">Loading books...</p>
            ) : isError ? (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-3 py-8">
                    <p className="text-sm text-rose-700">Could not load books. Check the connection and retry.</p>
                    <button type="button" onClick={refetch} className="rounded border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50">
                        Retry
                    </button>
                </div>
            ) : books.length === 0 ? (
                <div className="py-12 text-center">
                    <h2 className="font-medium text-slate-800">No books in the catalog</h2>
                    <p className="mt-1 text-sm text-slate-600">Add a book to get the catalog started.</p>
                </div>
            ) : filteredBooks.length === 0 ? (
                <div className="py-12 text-center">
                    <h2 className="font-medium text-slate-800">No matching books</h2>
                    <p className="mt-1 text-sm text-slate-600">Try another search or category.</p>
                    <button
                        type="button"
                        onClick={() => { setSearch(''); setCategoryFilter('all') }}
                        className="mt-3 text-sm font-medium text-indigo-700 underline underline-offset-2 hover:text-indigo-900"
                    >
                        Clear filters
                    </button>
                </div>
            ) : (
                <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                    <table className="min-w-[700px] w-full border-collapse text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                            <tr>
                                <th scope="col" className="w-16 px-4 py-3 font-semibold">#</th>
                                <th scope="col" className="px-4 py-3 font-semibold">Book title</th>
                                <th scope="col" className="px-4 py-3 font-semibold">Category</th>
                                <th scope="col" className="px-4 py-3 text-right font-semibold">Price</th>
                                <th scope="col" className="px-4 py-3 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {filteredBooks.map((book, index) => (
                                <tr key={book._id} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-4 text-slate-500">{index + 1}</td>
                                    <td className="max-w-md whitespace-normal px-4 py-4 font-medium text-slate-900">{book.title}</td>
                                    <td className="px-4 py-4 capitalize text-slate-600">{book.category}</td>
                                    <td className="whitespace-nowrap px-4 py-4 text-right font-medium text-slate-900">
                                        {formatCurrency(book.newPrice)}
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-4 text-right">
                                        <Link
                                            to={`/dashboard/edit-book/${book._id}`}
                                            className="mr-3 font-medium text-indigo-700 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                                        >
                                            Edit
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteBook(book)}
                                            disabled={deletingBookId === book._id}
                                            aria-label={`Delete ${book.title}`}
                                            className="rounded px-2 py-1 font-medium text-rose-700 hover:bg-rose-50 hover:text-rose-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {deletingBookId === book._id ? 'Deleting...' : 'Delete'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    )
}

export default ManageBooks