# WebNotes

A simple note management app where you can create, view, edit, search and delete text notes.

**Live demo:** https://webnotes-production-4894a8fe.up.railway.app

## Features

- Create a note with a title and content
- View all notes in a card grid
- Click a card to read the full note in a pop-up
- Edit and delete notes (delete asks for confirmation)
- Search notes by title or content
- "View all" / "Show less" when there are more than 4 notes

## Tech Stack

- **Frontend:** Vue.js
- **Styling:** Tailwind CSS v4
- **Backend:** Node.js / Express 5 (REST API)
- **Database:** SQLite
- **Deployment:** Railway

## Project Structure

```
WebNotes/
├── package.json           # Build/start scripts used for deployment
├── backend/
│   ├── server.js          # Express routes (the API) + serves the built frontend
│   ├── NoteRepository.js  # All SQL queries (data access layer)
│   └── note.js            # Note class + validation rules
└── frontend/
    └── src/
        ├── App.vue        # The whole UI
        ├── main.js        # Starts the Vue app
        └── style.css      # Tailwind + custom colour theme
```

## How to Run the Application

**Requirements:** Node.js 22 or newer. You need to open two terminals.

**Terminal 1 (backend):**

```bash
cd backend
npm install
npm start
```

The API runs at `http://localhost:3000`.

**Terminal 2 (frontend):**

```bash
cd frontend
npm install
npm run dev
```

Open the link Vite shows (usually `http://localhost:5173`).
Keep both terminals running while using the application

## Development Process

1. **Planning and Analysis:** I started by reviewing the assessment requirements and identifying the main components needed for the project, including CRUD functionality, a Vue.js frontend, REST API, database, deployment and README documentation.
   
2. **Design:** I planned the user interface with a simple and clean look, allowing users to easily navigate throughout the app. The implementation focused on functionality rather than heavy visual effects. I chose a soft sage and cream palette and used a grid layout for note cards, a pop-up modal for viewing full notes, and a search feature.
   
3. **Implementation:** Vue.js was a new technology to me, so I used AI (Claude) as a learning aid to understand concepts such as Vue's `ref` and `computed`, and to strengthen my understanding of Express routes and frontend-to-backend API communication. I developed the backend first, followed by the frontend. I also referred to official documentation for Vue.js, Express, Tailwind CSS and Railway to deepen my understanding and verify my implementation rather than relying solely on AI-generated explanations or code.
   
4. **Testing and Deployment:** I tested the main functionalities locally, including creating, viewing, updating, deleting and searching for notes, and fixed issues I found during testing. I then deployed the application to Railway and tested the live site on both desktop and mobile.

5. **Maintenance:** There are several features that could be added in the future as part of perfective maintenance, such as:
   - **Folders:** letting users group multiple notes into one folder
   - **Recently Deleted:** a folder where deleted notes stay for a while, so users can restore them if deleted by mistake
   - **Favourites:** a star button to mark important notes and filter them quickly
   - **Pinned notes:** letting users pin notes so they always stay at the top of the list


### AI in development process

####  Example 1: Note cards and read pop-up

- **Prompt:** "a way to create with hover animations for note cards, and a way to read the full note."
- **AI output:** Cards with a hover lift and View / Edit / Delete buttons, plus a basic modal with a Close button.
- **How I modified / verified it:** I made the whole card clickable to open the note instead of a separate View button,(this made it a more clustered look) and added a small ↗ arrow so users know cards are clickable. When a note opens, the background darkens and blurs (`bg-black/60 backdrop-blur-sm`) and the pop-up fades and scales in, so the focus stays on the note being read. I removed the extra Close button because the ✕, the Esc key and clicking outside already close it, and used `@click.stop` on Edit / Delete so they don't also open the pop-up. I tested each action on desktop and mobile.
- **Why:** Fewer buttons made the cards cleaner, and the blurred background makes reading feel focused, like opening a note in a real notes app.

#### Example 2: Debugging a server error

- **Prompt:** "Creating a note shows 'Something went wrong'. What could cause this?"
- **AI output:** Suggested checking whether an old server was still running on port 3000, or whether the database file was locked by another program.
- **How I modified / verified it:** I found I had several terminals open with an old version of the server still running. I stopped it with `lsof -ti :3000 | xargs kill`, closed the database viewer, and restarted the backend from the correct folder. Creating and editing notes then worked again.
- **Why:** This taught me to check what's running and where I'm running it before assuming the code is wrong.

#### Example 3: Converting timestamps to local time

 - **Prompt:** "How do I show the note's created/updated time in the user's local time?"
 - **AI output:** Explained that SQLite's `CURRENT_TIMESTAMP` is stored in UTC and suggested converting it in the frontend.
 - **How I modified / verified it:** I wrote a `formatDate` function that marks the time as UTC before calling `toLocaleString()`, and a shorter date format for the cards. I checked that a new note showed my local time.
 - **Why:** Storing UTC and converting only for display means the time is correct for anyone, in any time zone.

## Contact
Email: sumayaahmed287@gmail.com
