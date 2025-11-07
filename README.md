# Book Logger

A web application for tracking physical book check-ins using QR codes. Admins can create books and generate QR codes to print and place inside physical books. Users can scan these QR codes to check in with their name and date.

## Features

- Admin panel for creating books and generating QR codes
- QR code generation for each book
- User check-in system with username and notes
- View all books in the collection
- Track check-in history for each book
- Responsive design with dark mode support

## Tech Stack

### Frontend
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- React

### Backend
- Node.js
- PostgreSQL
- Next.js API Routes

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v18 or higher)
- npm or yarn
- **Either:**
  - Docker and Docker Compose (recommended for easy setup)
  - **OR** PostgreSQL (v14 or higher) installed locally

## Installation

### Option 1: Using Docker (Recommended)

1. Clone the repository:
```bash
git clone <your-repo-url>
cd book-logger
```

2. Install dependencies:
```bash
npm install
```

3. Start PostgreSQL with Docker:
```bash
docker-compose up -d
```

This will start a PostgreSQL container with the database already created.

4. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` and update the admin secret:
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/book_logger
ADMIN_SECRET=your-secure-admin-secret-here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

5. Run database migrations:
```bash
npm run db:migrate
```

6. Start the development server:
```bash
npm run dev
```

#### Note
For testing the "Check-in" portion with your phones camera.

If you develop through WSL, you will need to port forward the windows 3000 port to your WSL2 IP

Can be done with:
```bash
  netsh interface portproxy add v4tov4
  listenport=3000 listenaddress=0.0.0.0
  connectport=3000 connectaddress=XXX.XX.XX.XX
```

Then for you Windows Firewall to allow the traffic through on 3000
```bash
New-NetFirewallRule -DisplayName "Node.js 3000"
  -Direction Inbound -LocalPort 3000 -Protocol TCP
  -Action Allow
```

after these are done run the following
```bash
npm run dev -- -H 0.0.0.0
```


-H allows for Next.js to accept connections from any network interface, this is so you can run the app locally and still utilize your phones camera and scan the qr codes.




To stop the database:
```bash
docker-compose down
```

To stop and remove all data:
```bash
docker-compose down -v
```

### Option 2: Using Local PostgreSQL

1. Clone the repository:
```bash
git clone <your-repo-url>
cd book-logger
```

2. Install dependencies:
```bash
npm install
```

3. Set up PostgreSQL database:
```bash
# Create a new database
createdb book_logger

# Or using psql
psql -U postgres
CREATE DATABASE book_logger;
\q
```

4. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` and update the following values:
```env
DATABASE_URL=postgresql://username:password@localhost:5432/book_logger
ADMIN_SECRET=your-secure-admin-secret-here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

5. Run database migrations:
```bash
npm run db:migrate
```

## Running the Application

### Development Mode
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Production Build
```bash
npm run build
npm start
```

## Usage

### Admin Panel

1. Navigate to `/admin`
2. Enter your admin secret (configured in `.env`)
3. Fill in the book details:
   - Title (required)
   - Author (optional)
   - ISBN (optional)
   - Description (optional)
4. Click "Create Book" to generate a QR code
5. Download the QR code and print it
6. Tape the QR code inside the physical book

### User Check-in

1. Scan the QR code with a smartphone camera
2. The browser will open to the check-in page
3. Enter your name (required)
4. Add optional notes
5. Click "Check In"
6. View recent check-ins from other users

### Viewing Books

Navigate to `/books` to see all books in the system. Click on any book to view its check-in page.

## Project Structure

```
book-logger/
├── app/
│   ├── admin/              # Admin panel for creating books
│   ├── api/                # API routes
│   │   ├── books/         # Book management endpoints
│   │   ├── checkins/      # Check-in endpoints
│   │   └── qrcode/        # QR code generation
│   ├── books/             # Books listing page
│   ├── checkin/           # User check-in page
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── database/
│   └── schema.sql         # Database schema
├── lib/
│   └── db.ts              # Database connection and utilities
├── scripts/
│   └── migrate.js         # Database migration script
├── public/                # Static files
├── .env.example           # Environment variables template
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## Database Schema

### Books Table
- `id`: Serial primary key
- `title`: Book title (required)
- `author`: Author name
- `isbn`: ISBN number
- `description`: Book description
- `qr_code_id`: Unique QR code identifier
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

### Checkins Table
- `id`: Serial primary key
- `book_id`: Foreign key to books table
- `username`: User's name
- `checked_in_at`: Check-in timestamp
- `notes`: Optional notes from user

## API Endpoints

### Books
- `GET /api/books` - Get all books
- `POST /api/books` - Create a new book (requires admin secret)
- `GET /api/books/[qrCodeId]` - Get book by QR code ID
- `GET /api/books/[qrCodeId]/checkins` - Get check-ins for a book

### Check-ins
- `POST /api/checkins` - Create a new check-in

### QR Code
- `GET /api/qrcode?qrCodeId=xxx` - Generate QR code image

## Security

- Admin endpoints require an admin secret passed via `x-admin-secret` header
- Database credentials should be kept secure in `.env` file
- Never commit `.env` to version control

## Deployment

### Vercel (Recommended for Next.js)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

For database, consider using:
- Vercel Postgres
- Supabase
- Railway
- Neon

### Other Platforms

The application can be deployed to any platform that supports Node.js and PostgreSQL:
- Railway
- Render
- Heroku
- DigitalOcean

## Development

### Adding New Features

The project follows Next.js 14 App Router conventions:
- Pages go in `app/` directory
- API routes go in `app/api/`
- Components can be added to a `components/` directory
- Utilities go in `lib/` directory

### Database Changes

1. Modify `database/schema.sql`
2. Run `npm run db:migrate` to apply changes

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check `DATABASE_URL` in `.env`
- Ensure database exists

### QR Code Not Working
- Verify `NEXT_PUBLIC_APP_URL` is set correctly
- Check that the QR code contains the full URL

### Admin Panel Unauthorized
- Verify `ADMIN_SECRET` matches between `.env` and your login

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
