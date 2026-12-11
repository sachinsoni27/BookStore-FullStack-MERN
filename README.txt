BOOKSTORE FULL-STACK PROJECT
============================

OVERVIEW
--------
The Bookstore is a full-stack web application for browsing a book catalog,
managing a shopping cart, submitting orders, and administering store content.
The browser application is built with React and Vite. The HTTP API is built
with Express and persists application data in MongoDB through Mongoose.
Firebase Authentication provides customer sign-in. Administrator sign-in is a
separate username-and-password flow that issues a signed JSON Web Token (JWT).

This repository contains two independently installed applications:

    Frontend/    React browser application
    backend/     Express API and MongoDB models

The root directory also contains project documentation and a small root
package manifest. Install frontend and backend dependencies from their own
directories; the root manifest is not a replacement for either application
manifest.

PROJECT OWNER
-------------
Sachin Soni
GitHub: https://github.com/sachinsoni27

WHAT THE APPLICATION DOES
-------------------------
Customer storefront
    - Browse the home page and catalog.
    - Search and filter books by category.
    - Open a book detail page.
    - Add and remove books from a cart.
    - Save books for later.
    - Submit an order with customer and delivery details.
    - Review orders associated with the signed-in email address.
    - Register a customer account directly or receive an admin-created account.
    - Send a message through the contact form.
    - Subscribe an email address to the bookstore's reading-notes list.

Administrator portal
    - Sign in using a backend administrator account.
    - View store totals and sales summaries.
    - Add, update, and remove book records.
    - Search and filter the book catalog.
    - Review orders and update fulfillment status.
    - Review customer contact messages in the feedback inbox.
    - Create customer accounts and trigger a Firebase password setup email.
    - Change the administrator password.

The administrator portal has both frontend route guards and backend
authorization middleware. The frontend guard is for navigation and user
experience; the backend remains the authority for protected operations.

TECHNOLOGY
----------
Frontend
    React 18, Vite, React Router, Redux Toolkit, RTK Query, Tailwind CSS,
    React Hook Form, Axios, React Icons, Swiper, Chart.js, and SweetAlert2.

Backend
    Node.js, Express, Mongoose, MongoDB, Firebase Admin SDK, JSON Web Tokens,
    and bcrypt.

Identity and storage
    Firebase Authentication handles customer sign-in in the browser.
    Firebase Admin SDK creates customer accounts from the protected dashboard.
    MongoDB stores books, orders, administrator accounts, activity events,
    contact messages, and newsletter subscriptions.

APPLICATION ARCHITECTURE
------------------------
The browser application renders the storefront and administrator portal. It
uses React Router for URL-to-page mapping, Redux for cart and saved-book state,
and RTK Query for book and order API requests. Other screens call the API with
fetch or Axios.

The backend exposes JSON endpoints under /api. Express applies JSON parsing,
CORS policy, and request activity logging before routing requests. Route
modules apply administrator-token checks where required and call controller
functions. Controllers validate input, access Mongoose models, and return
status codes and JSON messages.

MongoDB stores application records. The browser stores cart and saved-book
state in localStorage so those selections survive a page reload in the same
browser. Customer identity is provided by Firebase; administrator credentials
are stored separately in the backend user collection.

IMPORTANT BEHAVIOR
------------------
Customer authentication and administrator authentication are separate.
    Customer registration and sign-in use Firebase Authentication. The admin
    login form verifies an administrator record through the backend and stores
    a short-lived JWT in browser localStorage.

Orders are linked to an email address.
    The order schema stores the customer's email and delivery details. The
    customer order-history endpoint accepts an email path parameter. The admin
    portal has a separate protected order-list endpoint.

Contact messages appear in the administrator feedback inbox.
    The public contact form creates a message record. An administrator-only
    endpoint lists the latest messages in pages of 20.

Newsletter subscriptions are recorded, not mailed.
    The newsletter form normalizes and stores unique email addresses in
    MongoDB. No email delivery provider or campaign sender is configured, so
    submitting the form does not send an email newsletter.

Book cover files are not uploaded to the backend.
    The Add Book form currently sends the selected file's name as the cover
    image value. That name must resolve to an image already bundled under
    Frontend/src/assets/books. Arbitrary files selected from a computer are
    not copied to the application or stored by the API.

Book prices are denominated in INR and accept fractional rupee values to two
decimal places. Stripe checkout uses the current catalog prices and validates
the final payment status on the backend.

QUICK START
-----------
1. Read SetupProject.txt before installing dependencies or configuring
   credentials.
2. Create Frontend/.env.local from Frontend/.env.example and provide the
   Firebase web application configuration.
3. Configure backend/.env with a MongoDB connection string and a strong,
   private JWT secret. For Stripe checkout, configure Stripe test keys and a
   webhook signing secret as described in SetupProject.txt. For the admin
   customer-creation feature, also configure Firebase Admin SDK credentials.
4. Open two terminals. Run the frontend from Frontend/ and the backend from
   backend/.
5. Open the Vite URL printed in the frontend terminal, normally
   http://localhost:5173. Local development includes a clearly labeled demo
   payment that charges no money and needs no gateway credentials. Stripe
   checkout requires backend Stripe secrets; cash on delivery also remains
   available.

The complete Windows setup, administrator seeding precautions, commands, and
troubleshooting instructions are in SetupProject.txt.

DOCUMENTATION MAP
-----------------
README.txt
    Project overview, main capabilities, architecture, key runtime behavior,
    security notes, and navigation to the other guides.

AboutProject.txt
    Project purpose, intended users, technology choices, and high-level
    customer and administrator workflows.

SetupProject.txt
    Prerequisites, local environment configuration, dependency installation,
    database setup, development commands, seeding precautions, deployment
    notes, and troubleshooting.

SRC.txt
    Source-tree guide, route map, API reference, data models, request flow,
    state management, authentication boundaries, and known constraints.

SECURITY AND CREDENTIALS
------------------------
Never commit backend/.env, Frontend/.env.local, database passwords, JWT
signing secrets, Firebase service-account private keys, or other credentials.
If a secret has been exposed, rotate it with its provider; deleting it from a
later commit does not remove it from Git history.

VITE_* Firebase values are embedded in browser code. They are public client
configuration, not server secrets. Restrict their use through Firebase
authorized domains, API restrictions, Firebase Authentication settings, and
appropriate Firebase security rules. Keep MongoDB credentials and JWT signing
secrets in backend-only configuration. Firebase Admin SDK credentials must
also remain on the backend and must never be exposed through VITE_* values.

LOCAL DEVELOPMENT
-----------------
Typical development URLs:

    Frontend:  http://localhost:5173
    Backend:   http://localhost:5000

The frontend API base URL is defined in
Frontend/src/utils/baseURL.js. The backend CORS policy is defined in
backend/index.js. If either port or the deployed frontend origin changes,
update the corresponding configuration before testing the integration.

USEFUL COMMANDS
--------------
Run the frontend development server:

    cd Frontend
    npm run dev

Build the frontend:

    cd Frontend
    npm run build

Lint the frontend:

    cd Frontend
    npm run lint

Run the backend in development mode:

    cd backend
    npm run start:dev

The backend package does not currently define a test script. Check the
individual package manifests for the scripts available in the checked-out
version of the repository.

For detailed commands and operational warnings, see SetupProject.txt. For
route ownership and source responsibilities, see SRC.txt.