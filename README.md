# Notes App with Firebase (React Native)

A mobile notes app built with React Native and Expo for Module 04 of the Codomax internship. Users can register, log in, save notes in the cloud and see posts loaded from a REST API.

## Features

- Register and log in with email and password (Firebase Authentication)
- Stay logged in after closing the app
- Add and delete notes, saved in Cloud Firestore and updated in real time
- Each user sees only their own notes
- Loads a list of posts from a REST API and parses the JSON response
- Friendly error messages for wrong password, existing email, weak password and no internet

## Screenshots

![Screenshot 1](screenshots/01-screen.jpeg)

![Screenshot 2](screenshots/02-screen.jpeg)

![Screenshot 3](screenshots/03-screen.jpeg)

![Screenshot 4](screenshots/04-screen.jpeg)

## REST API

The app calls `https://jsonplaceholder.typicode.com/posts?_limit=5` with `fetch`, converts the response with `res.json()` and shows the post titles in a list. It also handles loading and error states.

## Firebase configuration

- **Project:** one Firebase project with a Web app registered
- **Authentication:** the Email/Password sign-in method is enabled
- **Database:** Cloud Firestore in production mode
- **Config file:** `firebase.js` holds the web app config and starts Auth (with AsyncStorage persistence) and Firestore. Replace the values with your own project's config to run your own copy.

## Firestore structure

Collection path: `users/{userId}/notes/{noteId}`

Each note document has:

- `text` (string): the note text
- `createdAt` (timestamp): set by the server

## Security rules

Only a logged-in user can read and write their own notes. Everyone else, including logged-out visitors, is denied.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/notes/{noteId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Run locally

1. Install Node.js
2. Run `npm install`
3. Put your own Firebase config in `firebase.js`
4. Run `npx expo start`
5. Scan the QR code with the Expo Go app

## Built by

Rohan Balu Khilare
