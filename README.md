# University Ride Sharing Application

This is a Next.js application for finding and sharing rides. It allows users to search for rides based on location and date, view available rides on an interactive map, and manage their own ride listings.

## Features

- **Ride Search**: Filter rides by departure location, destination, and date.
- **Interactive Map**: Visualize ride routes and start/end points using Leaflet.
- **User Authentication**: Secure login and registration system.
- **Dashboard**: personalized view for managing rides (based on file structure).
- **Responsive Design**: Modern, dark-themed UI built with Tailwind CSS.

## Technologies Used

- **Framework**: Next.js 16 (App Router)
- **Database**: MongoDB with Mongoose
- **Styling**: Tailwind CSS, Lucide React (Icons)
- **Maps**: Leaflet, React Leaflet
- **Authentication**: Custom auth/Bcrypt (inferred)

## Getting Started

### Prerequisites

- Node.js
- MongoDB instance (local or cloud)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. Set up environment variables:
   Create a `.env.local` file in the root directory and add the necessary variables (e.g., MONGODB_URI).

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open specific URL with your browser to see the result.

## Project Structure

- `src/app`: Contains the main application routes and pages.
- `src/components`: Reusable UI components.
- `src/lib`: Utility functions and database connections (assumed).
- `public`: Static assets.

## Scripts

- `npm run dev`: Starts the development server.
- `npm run build`: Builds the application for production.
- `npm run start`: Starts the production server.
- `npm run lint`: Runs the linter.
