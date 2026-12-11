import {createBrowserRouter} from "react-router-dom";
import App from "../App";
import Home from "../pages/home/Home";
import Login from "../components/Login";
import Register from "../components/Register";
import CartPage from "../pages/books/CartPage";
import CheckoutPage from "../pages/books/CheckoutPage";
import PaymentSuccessPage from "../pages/books/PaymentSuccessPage";
import SingleBook from "../pages/books/SingleBook";
import PrivateRoute from "./PrivateRoute";
import OrderPage from "../pages/books/OrderPage";
import AdminRoute from "./AdminRoute";
import AdminLogin from "../components/AdminLogin";
import DashboardLayout from "../pages/dashboard/DashboardLayout";
import Dashboard from "../pages/dashboard/Dashboard";
import ManageBooks from "../pages/dashboard/manageBooks/ManageBooks";
import AddBook from "../pages/dashboard/addBook/AddBook";
import UpdateBook from "../pages/dashboard/EditBook/UpdateBook";
import UserDashboard from "../pages/dashboard/users/UserDashboard";
import AboutPage from "../pages/home/AboutPage";
import BooksPage from "../pages/books/BooksPage";
import ContactPage from "../pages/home/ContactPage";
import SavedBooksPage from "../pages/books/SavedBooksPage";
import ManageOrders from "../pages/dashboard/orders/ManageOrders";
import AdminSettings from "../pages/dashboard/settings/AdminSettings";
import FeedbackInbox from "../pages/dashboard/feedback/FeedbackInbox";
import CreateCustomer from "../pages/dashboard/users/CreateCustomer";

const router = createBrowserRouter([
    {
      path: "/",
      element: <App/>,
      children: [
        {
            path: "/",
            element: <Home/>,
        },
        {
            path: "/orders",
            element: <PrivateRoute><OrderPage/></PrivateRoute>
        },
        {
            path: "/about",
            element: <AboutPage/>
        },
        {
            path: "/books",
            element: <BooksPage/>
        },
        {
          path: "/saved-books",
          element: <SavedBooksPage/>
        },
        {
            path: "/contact",
            element: <ContactPage/>
        },
        {
          path: "/login",
          element: <Login/>
        },
        {
          path: "/register",
          element: <Register/>
        },
        {
          path: "/cart",
          element: <CartPage/>
        },
        {
          path: "/checkout",
          element: <PrivateRoute><CheckoutPage/></PrivateRoute>
        },
        {
          path: "/payment/success",
          element: <PrivateRoute><PaymentSuccessPage/></PrivateRoute>
        },
        {
          path: "/books/:id",
          element: <SingleBook/>
        },
        {
          path: "/user-dashboard",
          element: <PrivateRoute><UserDashboard/></PrivateRoute>
        }
        
      ]
    },
    {
      path: "/admin",
      element: <AdminLogin/>
    },
    {
      path: "/dashboard",
      element: <AdminRoute>
        <DashboardLayout/>
      </AdminRoute>,
      children:[
        {
          path: "",
          element: <AdminRoute><Dashboard/></AdminRoute>
        },
        {
          path: "add-new-book",
          element: <AdminRoute>
            <AddBook/>
          </AdminRoute>
        },
        {
          path: "edit-book/:id",
          element: <AdminRoute>
            <UpdateBook/>
          </AdminRoute>
        },
        {
          path: "manage-books",
          element: <AdminRoute>
            <ManageBooks/>
          </AdminRoute>
        },
        {
          path: "orders",
          element: <AdminRoute>
            <ManageOrders />
          </AdminRoute>
        },
        {
          path: "settings",
          element: <AdminRoute>
            <AdminSettings />
          </AdminRoute>
        },
        {
          path: "feedback",
          element: <AdminRoute>
            <FeedbackInbox />
          </AdminRoute>
        },
        {
          path: "users/create",
          element: <AdminRoute>
            <CreateCustomer />
          </AdminRoute>
        }
      ]
    }
  ]);

  export default router;