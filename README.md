# AI Receipt-to-Form AutoFill Web App

An AI-powered receipt processing web application that extracts structured information from receipt images using the Gemini API and automatically fills a reviewable form.

Built with Next.js App Router, TypeScript, Tailwind CSS, and Gemini multimodal AI.

---

## Live Demo

Vercel Deployment:

```text
https://receipt-ai-autofill-app.vercel.app
```

---

## Features

### AI Receipt Extraction

* Upload receipt image
* Extract receipt information using Gemini API
* Auto-fill editable form fields

### Extracted Fields

* Merchant Name
* Date
* Total Amount
* Currency

### Receipt Management

* Save receipts locally using browser localStorage
* Persistent image storage using compressed Base64 conversion
* Display recent saved receipts
* Delete saved receipts instantly

### User Experience

* Modern glassmorphism UI
* Responsive design
* Image upload preview
* Loading states and animations
* Clear form automatically after saving
* Editable extracted data

### Validation & Error Handling

* Detect invalid/non-receipt images
* Display warning pop-up for unsupported images
* Graceful error handling for API failures

### Image Viewer

* Full receipt image display
* Click-to-zoom image modal
* Persistent image preview after page refresh

---

## Tech Stack

* Next.js
* React
* TypeScript
* Tailwind CSS
* Gemini API
* localStorage
* Vercel

---

## AI Model Used

```text
gemini-2.5-flash-lite
```

---

## Prompt Used

```text
Extract the following information from this receipt image.

Return ONLY a valid JSON object with the following keys and appropriate types:
- merchantName (string)
- date (string, format YYYY-MM-DD)
- totalAmount (number)
- currency (string)

If the uploaded image is not a valid receipt, return:
{
  "invalidReceipt": true
}

Do not include markdown formatting.
```

---

## How It Works

1. User uploads a receipt image
2. The image is sent securely to a backend API route
3. The backend calls the Gemini multimodal API
4. Gemini extracts structured receipt information
5. The extracted data auto-fills the form
6. User can review and edit the extracted data
7. Receipt information and image are saved locally in browser localStorage

---

## Project Structure

```text
app/
 ├── api/
 │    └── extract/
 │         └── route.ts
 ├── page.tsx
 └── globals.css
```

---

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/MadelinePuahYeeMun/receipt-ai-autofill-app.git
```

### 2. Navigate into the project folder

```bash
cd receipt-ai-autofill-app
```

### 3. Install dependencies

```bash
npm install
```

### 4. Create `.env.local`

Create a file named `.env.local` in the project root:

```env
GEMINI_API_KEY=your_api_key_here
```

### 5. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## Deployment

This project is deployed using Vercel.

### Deploy to Vercel

1. Push the project to GitHub
2. Import the repository into Vercel
3. Add the following environment variable in Vercel Project Settings:

```env
GEMINI_API_KEY=your_api_key_here
```

4. Deploy the project

---

## Notes

* API keys are securely stored using environment variables
* No database is required for this prototype
* Receipt data is stored locally in browser localStorage
* Uploaded images are compressed and converted to Base64 for persistent storage

---

## Future Improvements

* OCR confidence scoring
* Database integration
* User authentication
* Export receipts as CSV/PDF
* Cloud image storage
* Multi-language receipt support

---

## Demo

This project was developed as part of an AI Intern technical assessment.
