# Abdulaziz Aman — Personal Portfolio

A full-stack personal portfolio built with React, TypeScript, Firebase, and Tailwind CSS.

## Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui
- **Backend:** Firebase (Firestore, Authentication, Analytics)
- **Image/File CDN:** ImageKit
- **Deployment:** Vercel

## Features

- Public portfolio with Projects, Blog, Skills, Services, Resume download, and Contact form
- Admin CMS panel (`/admin`) for managing projects, blog posts, contact messages, CV, and profile
- Dark / Light theme toggle with localStorage persistence
- Dynamic profile management — all personal info editable from the admin dashboard
- Configurable social media links via admin dashboard
- ImageKit-powered image and PDF uploads
- Firebase Authentication (email/password, admin-only)

## Local Development

```bash
npm install
npm run dev
```

Requires a `.env` file — copy `.env.example` and fill in your Firebase and ImageKit credentials.

## Deployment

Deployed on Vercel. Environment variables must be set in the Vercel project settings.
See `.env.example` for the required variables.

## Security

Firestore security rules are in `firestore.rules`.
Deploy them via the Firebase Console → Firestore → Rules tab.
