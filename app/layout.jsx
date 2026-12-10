import './globals.css';

export const metadata = {
  title: 'DVEKA Home Care | Dubey Enterprises',
  description: 'Discover the DVEKA collection of home cleaning essentials from Dubey Enterprises. Explore pack sizes and enquire about product availability and trade orders.',
  icons: { icon: '/assets/dveka-logo.jpg' },
};

export const viewport = { themeColor: '#ffffff' };

export default function RootLayout({ children }) {
  // Mobile simulators can attach a class to the root before React hydrates it.
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800;900&amp;display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
