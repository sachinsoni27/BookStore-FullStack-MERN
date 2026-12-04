import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import BookCard from "./BookCard";
import { getSavedBookId } from "../../redux/features/savedBooks/savedBooksSlice";

const SavedBooksPage = () => {
    const savedBooks = useSelector((state) => state.savedBooks.items);

    return (
        <section className="mx-auto min-h-screen max-w-screen-2xl px-4 py-10 sm:px-6 lg:px-8">
            <header className="mb-8">
                <h1 className="text-3xl font-semibold text-slate-900">Saved books</h1>
                <p className="mt-2 text-slate-600">{savedBooks.length} saved</p>
            </header>

            {savedBooks.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {savedBooks.map((book) => (
                        <BookCard key={getSavedBookId(book)} book={book} />
                    ))}
                </div>
            ) : (
                <div className="py-16 text-center">
                    <p className="text-lg font-medium text-slate-800">No saved books yet</p>
                    <p className="mt-2 text-slate-600">Save a book with the heart button to find it here.</p>
                    <Link to="/books" className="mt-5 inline-flex font-medium text-blue-700 hover:text-blue-900">
                        Browse books
                    </Link>
                </div>
            )}
        </section>
    );
};

export default SavedBooksPage;