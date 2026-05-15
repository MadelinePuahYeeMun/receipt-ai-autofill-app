# AI Receipt-to-Form AutoFill Web App

An AI-powered web application that extracts key information from receipt images and automatically fills a reviewable form using the Gemini API.

## Features

* Upload receipt image
* AI-powered receipt data extraction
* Editable auto-filled form
* Save receipt data locally using browser localStorage
* Responsive modern UI with Tailwind CSS
* Built using Next.js App Router

## Extracted Fields

The application extracts the following fields from a receipt image:

* Merchant Name
* Date
* Total Amount
* Currency

## Tech Stack

* Next.js
* TypeScript
* Tailwind CSS
* Gemini API
* React
* localStorage

## AI Model Used

* Gemini 2.5 Flash Lite

## Prompt Used

```text
Extract the following information from this receipt image.

Return ONLY a valid JSON object with the following keys and appropriate types:
- merchantName (string)
- date (string, format YYYY-MM-DD)
- totalAmount (number)
- currency (string)

Do not include markdown formatting.
```

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/receipt-ai-autofill-app.git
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

Create a file named `.env.local` in the project root and add:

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

## How It Works

1. User uploads a receipt image
2. The frontend sends the image to a secure backend API route
3. The backend calls the Gemini multimodal API
4. Gemini extracts structured receipt information
5. The extracted data auto-fills the form
6. Users can review and edit the extracted information
7. The receipt data is saved locally in browser localStorage

## Project Structure

```text
app/
 ├── api/
 │    └── extract/
 │         └── route.ts
 ├── page.tsx
 └── globals.css
```

## Notes

* API keys are securely stored using environment variables
* No database is required for this prototype
* Saved receipts are stored locally in the browser

## Demo

This project was developed as part of an AI Intern technical assessment.
