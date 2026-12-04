const Book = require("./book.model");
const mongoose = require("mongoose");

const isValidBookId = (id) => mongoose.isValidObjectId(id);

const postABook = async (req, res) => {
    try {
        const newBook = await Book({...req.body});
        await newBook.save();
        res.status(200).send({message: "Book posted successfully", book: newBook})
    } catch (error) {
        console.error("Error creating book", error);
        const status = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
        res.status(status).send({message: status === 400 ? "Invalid book data" : "Failed to create book"})
    }
}

// get all books
const getAllBooks =  async (req, res) => {
    try {
        const books = await Book.find().sort({ createdAt: -1});
        res.status(200).send(books)
        
    } catch (error) {
        console.error("Error fetching books", error);
        res.status(500).send({message: "Failed to fetch books"})
    }
}

const getSingleBook = async (req, res) => {
    try {
        const {id} = req.params;
        if (!isValidBookId(id)) {
            return res.status(400).send({message: "Invalid book ID"});
        }
        const book =  await Book.findById(id);
        if(!book){
            return res.status(404).send({message: "Book not Found!"})
        }
        res.status(200).send(book)
        
    } catch (error) {
        console.error("Error fetching book", error);
        res.status(500).send({message: "Failed to fetch book"})
    }

}

// update book data
const UpdateBook = async (req, res) => {
    try {
        const {id} = req.params;
        if (!isValidBookId(id)) {
            return res.status(400).send({message: "Invalid book ID"});
        }
        const updatedBook =  await Book.findByIdAndUpdate(id, req.body, {new: true, runValidators: true});
        if(!updatedBook) {
            return res.status(404).send({message: "Book is not Found!"})
        }
        res.status(200).send({
            message: "Book updated successfully",
            book: updatedBook
        })
    } catch (error) {
        console.error("Error updating a book", error);
        res.status(500).send({message: "Failed to update a book"})
    }
}

const deleteABook = async (req, res) => {
    try {
        const {id} = req.params;
        if (!isValidBookId(id)) {
            return res.status(400).send({message: "Invalid book ID"});
        }
        const deletedBook =  await Book.findByIdAndDelete(id);
        if(!deletedBook) {
            return res.status(404).send({message: "Book is not Found!"})
        }
        res.status(200).send({
            message: "Book deleted successfully",
            book: deletedBook
        })
    } catch (error) {
        console.error("Error deleting a book", error);
        res.status(500).send({message: "Failed to delete a book"})
    }
};

module.exports = {
    postABook,
    getAllBooks,
    getSingleBook,
    UpdateBook,
    deleteABook
}