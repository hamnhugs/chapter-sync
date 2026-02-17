# Chapter Sync 📚

A simple, clean web app for extracting chapters from PDFs and syncing them to Supabase.

## Features

- 📄 Upload any PDF
- 📖 Navigate pages with a visual viewer
- ✂️ Mark chapter start/end points
- 🚀 Extract text and push to Supabase

## Quick Start

1. Clone and install:
```bash
npm install
npm run dev
```

2. Create a Supabase table:
```sql
CREATE TABLE chapters (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  book_title TEXT,
  chapter_title TEXT,
  start_page INTEGER,
  end_page INTEGER,
  content_text TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

3. Enter your Supabase URL and anon key in the app
4. Upload a PDF and start marking chapters!

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/hamnhugs/chapter-sync)

## Stack

- React + TypeScript + Vite
- react-pdf for PDF rendering
- pdfjs-dist for text extraction
- Supabase JS client
- Tailwind CSS

## License

MIT
