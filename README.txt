BOOKSTORE FULL-STACK PROJECT
===========================

OVERVIEW
--------
This repository contains a bookstore storefront and its supporting API. The
frontend is a React application built with Vite. The backend is an Express
application that connects to MongoDB through Mongoose. Firebase Authentication
is used by the browser application for user sign-in.

PROJECT OWNER
-------------
Sachin Soni
GitHub: https://github.com/sachinsoni27

DOCUMENTS IN THIS REPOSITORY
----------------------------
AboutProject.txt
	Purpose, user capabilities, technology choices, and application flow.

SetupProject.txt
	Prerequisites, local environment configuration, startup commands, tests,
	build instructions, and common troubleshooting steps.

SRC.txt
	Entry points, source folder responsibilities, and API route groups.

PROJECT AREAS
-------------
Frontend/   React, Vite, user interface, client routing, and client state.
backend/    Express API, authentication middleware, MongoDB models, and routes.

QUICK START
-----------
1. Read SetupProject.txt.
2. Configure Frontend/.env.local using Frontend/.env.example as a template.
3. Configure backend/.env with your own MongoDB connection string and a newly
   generated JWT signing secret.
4. Start the frontend and backend in separate terminals.
5. Open the Vite URL printed in the frontend terminal, normally
   http://localhost:5173.

SECURITY NOTES
--------------
Never commit .env, .env.local, database passwords, JWT signing secrets, or
Firebase service-account private keys. The VITE_* Firebase web configuration
is included in browser code and must only contain public client settings.
Protect Firebase resources with authorized domains, API restrictions, Firebase
security rules, and the appropriate authentication configuration.

For detailed instructions, see SetupProject.txt. For the source tree, see
SRC.txt.