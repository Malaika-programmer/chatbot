# Software Requirements Specification

## Project Title
MalaikaChatbot - AI Chatbot Website

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification defines the requirements for MalaikaChatbot, a responsive AI chatbot website. The system provides a realistic chatbot interface with separate informational pages, login/registration UI, contact form, feedback form, FAQ page, and a Netlify serverless function for AI chat requests.

### 1.2 Scope
MalaikaChatbot is a web-based AI assistant designed for students and professionals. Users can ask questions, get writing help, request study support, debug code, and organize ideas through a chatbot interface.

The website includes:
- Home page
- Chatbot page
- About Us page
- What We Offer page
- Contact Us page
- Feedback page
- FAQ page
- Login and registration modal
- Responsive navbar and footer
- Chat API integration through Netlify function

### 1.3 Intended Audience
This document is intended for:
- Project evaluator
- Developer
- Tester
- Student/project team
- Future maintainers

## 2. Overall Description

### 2.1 Product Perspective
MalaikaChatbot is a standalone static website with client-side JavaScript and a Netlify serverless backend function. The frontend is built with HTML, CSS, and JavaScript. The chatbot sends user messages to an AI API through `netlify/functions/chat.js`.

### 2.2 Product Functions
The system shall allow users to:
- Navigate between separate website pages.
- Open and use the chatbot interface.
- Send messages to the AI assistant.
- View AI responses in a chat-style layout.
- Register and login using client-side demo storage.
- Submit contact messages.
- Submit feedback.
- Read frequently asked questions.
- Use the website on desktop, tablet, and mobile screens.

### 2.3 User Classes

| User Type | Description |
|---|---|
| Guest User | Can browse pages and use chatbot without login. |
| Registered Demo User | Can register/login through local browser storage. |
| Admin/Developer | Maintains files, styling, API function, and deployment settings. |

### 2.4 Operating Environment
The system shall run in modern browsers including:
- Google Chrome
- Microsoft Edge
- Firefox
- Safari

Deployment target:
- Netlify static hosting with Netlify Functions

### 2.5 Design and Implementation Constraints
- The frontend shall use HTML, CSS, and JavaScript.
- The project shall not require a database in the current version.
- Login and registration shall use `localStorage` for demo purposes.
- Contact and feedback submissions shall be stored in browser `localStorage`.
- Production AI API key shall be stored in Netlify environment variables.

## 3. Functional Requirements

### FR-1: Home Page
The system shall display a Home page with:
- MalaikaChatbot branding
- Hero section
- Call-to-action buttons
- Assistant preview
- Feature summary
- Footer

### FR-2: Navigation Bar
The system shall provide a responsive navbar with links to:
- Home
- Chatbot
- About Us
- What We Offer
- Contact Us
- Feedback
- FAQ

### FR-3: Footer
The system shall display a footer on every page with:
- MalaikaChatbot name
- Short description
- Useful page links

### FR-4: Chatbot Page
The system shall provide a chatbot page where users can:
- Type a message
- Send the message
- See their message in a user bubble
- See the AI response in an assistant bubble
- Start a new chat
- Use suggestion buttons
- See recent chat titles

### FR-5: AI Response Handling
The system shall send chat messages to:
- OpenRouter API directly when running locally
- Netlify serverless function when deployed

The system shall display:
- Typing indicator while waiting
- Error message if API request fails
- Rate-limit retry message if rate limited

### FR-6: Login
The system shall allow users to open a login modal and login using:
- Email address
- Password

The system shall validate credentials against demo users stored in `localStorage`.

### FR-7: Registration
The system shall allow users to register using:
- Full name
- Email address
- Password

The system shall prevent duplicate email registration in local storage.

### FR-8: Session Handling
The system shall store the logged-in user session in `localStorage`.
The system shall update UI labels after login/logout.

### FR-9: About Us Page
The system shall provide an About Us page describing:
- Project purpose
- Target users
- Product approach

### FR-10: What We Offer Page
The system shall provide a What We Offer page listing services such as:
- Study support
- Writing help
- Coding guidance
- Research planning

### FR-11: Contact Us Page
The system shall provide a contact form with:
- Full name
- Email address
- Message

The system shall save submitted contact messages in `localStorage`.

### FR-12: Feedback Page
The system shall provide a feedback form with:
- Rating
- Feedback message

The system shall save feedback submissions in `localStorage`.

### FR-13: FAQ Page
The system shall provide FAQ items explaining:
- Account usage
- Demo login limitations
- AI accuracy
- API key safety
- Local form storage

### FR-14: Responsive Design
The system shall adjust layout for:
- Desktop screens
- Tablet screens
- Mobile screens

The navbar shall collapse into a mobile menu on smaller screens.

## 4. Non-Functional Requirements

### NFR-1: Usability
The interface shall be simple, clean, and easy to navigate.

### NFR-2: Responsiveness
The website shall display correctly on common mobile, tablet, and desktop viewport sizes.

### NFR-3: Performance
Pages shall load quickly because the system uses static HTML, CSS, and JavaScript.

### NFR-4: Reliability
The chatbot shall show clear error messages if the AI API request fails.

### NFR-5: Security
The production API key shall not be exposed in frontend code. It shall be stored as a Netlify environment variable.

Note: The current login system is for demonstration only and is not secure for production.

### NFR-6: Maintainability
Code shall be organized into separate HTML pages, a shared CSS file, and a shared JavaScript file.

## 5. External Interface Requirements

### 5.1 User Interface
The UI shall include:
- Header/navbar
- Hero sections
- Buttons
- Forms
- Chat bubbles
- Modal dialog
- Footer

### 5.2 Software Interfaces
The system shall interact with:
- Browser `localStorage`
- Fetch API
- Netlify Functions
- OpenRouter chat completion API

### 5.3 Communication Interfaces
The chatbot shall communicate with the backend using HTTPS POST requests.

## 6. System Features

### 6.1 Chat Feature
Input: User message  
Processing: Message sent to AI API  
Output: AI response displayed in chat window

### 6.2 Authentication Demo Feature
Input: Name, email, password  
Processing: Store/retrieve user data from browser storage  
Output: Login/register success or error message

### 6.3 Contact Feature
Input: Name, email, message  
Processing: Save message in localStorage  
Output: Confirmation message

### 6.4 Feedback Feature
Input: Rating and feedback  
Processing: Save feedback in localStorage  
Output: Confirmation message

## 7. Data Requirements

### 7.1 Stored Data
The system stores the following in browser `localStorage`:
- Registered demo users
- Current session
- Contact messages
- Feedback entries

### 7.2 Data Limitations
Data stored in `localStorage` is limited to the user's browser and device. It is not shared across users or devices.

## 8. Assumptions and Dependencies

### Assumptions
- Users have a modern browser.
- Internet connection is available for AI API calls.
- Netlify environment variable `OPENROUTER_API_KEY` is configured for deployed use.

### Dependencies
- Netlify hosting
- Netlify Functions
- OpenRouter API
- Browser localStorage

## 9. Limitations
- Login/register is demo-based and not production secure.
- Contact and feedback data are not stored on a server.
- AI responses may be inaccurate and should be verified.
- Local API key usage is only suitable for local testing.

## 10. Future Enhancements
- Add real backend authentication.
- Add database for users, contact messages, and feedback.
- Add chat history persistence.
- Add admin dashboard.
- Add password hashing and secure sessions.
- Add profile page.
- Add voice input/output.
- Add file upload support.

## 11. Acceptance Criteria
The project shall be accepted if:
- All pages open correctly.
- Navbar links work.
- Footer appears on all pages.
- Chatbot sends and displays messages.
- Login and registration modal works as a demo.
- Contact and feedback forms submit successfully.
- Website is responsive on mobile and desktop.
- API key is protected in deployed Netlify environment.

