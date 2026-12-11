/* eslint-disable react/prop-types */
import { FiShoppingCart } from 'react-icons/fi'
import { HiHeart, HiOutlineHeart } from 'react-icons/hi2'
import { getImgUrl } from '../../utils/getImgUrl'
import formatCurrency from '../../utils/formatCurrency'

import { Link } from'react-router-dom'

import { useDispatch, useSelector } from'react-redux'
import { addToCart } from '../../redux/features/cart/cartSlice'
import { getSavedBookId, toggleSavedBook } from '../../redux/features/savedBooks/savedBooksSlice'

const BookCard = ({book}) => {
    const dispatch =  useDispatch();
    const isSaved = useSelector((state) => state.savedBooks.items.some(
        (savedBook) => getSavedBookId(savedBook) === getSavedBookId(book)
    ));
    const bookId = book?._id || `featured-${book?.id}`
    const coverImage = book?.coverImage
        ? `${getImgUrl(book.coverImage)}`
        : book?.image
    const currentPrice = book?.newPrice ?? book?.price
    const originalPrice = book?.oldPrice

    const handleAddToCart = (product) => {
        dispatch(addToCart(product))
    }
    return (
        <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow duration-300 hover:shadow-lg">
            <div className="flex h-64 shrink-0 items-center justify-center overflow-hidden bg-slate-50 p-4 sm:h-72">
                <Link to={`/books/${bookId}`} className="flex h-full w-full items-center justify-center">
                    <img
                        src={coverImage}
                        alt={book?.title || "Book cover"}
                        className="h-full w-full rounded-md object-contain p-2 transition-transform duration-200 group-hover:scale-105"
                    />
                </Link>
            </div>

            <div className="flex flex-1 flex-col p-4">
                    <Link to={`/books/${bookId}`}>
                        <h3 className="mb-3 line-clamp-2 min-h-[3.5rem] text-xl font-semibold hover:text-blue-600">
                       {book?.title}
                        </h3>
                    </Link>
                    <p className="mb-4 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-gray-600">{book?.description?.length > 80 ? `${book.description.slice(0, 80)}...` : book?.description}</p>
                    <div className="mt-auto flex items-center justify-between gap-3">
                    <p className="font-medium">
                    {formatCurrency(currentPrice)} {originalPrice && <span className="line-through font-normal ml-2">{formatCurrency(originalPrice)}</span>}
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => dispatch(toggleSavedBook(book))}
                            aria-label={isSaved ? `Remove ${book?.title} from saved books` : `Save ${book?.title}`}
                            aria-pressed={isSaved}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-rose-600 transition-colors hover:bg-rose-50"
                        >
                            {isSaved ? <HiHeart className="h-5 w-5" /> : <HiOutlineHeart className="h-5 w-5" />}
                        </button>
                        <button
                            type="button"
                            onClick={() => handleAddToCart(book)}
                            className="btn-primary flex shrink-0 items-center gap-1 px-4"
                        >
                            <FiShoppingCart />
                            <span>Add to Cart</span>
                        </button>
                    </div>
                    </div>
                </div>
        </article>
    )
}

export default BookCard