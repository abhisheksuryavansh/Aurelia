import "./globals.css";

export const metadata = {
  title: "Aurelia — The Habit Tracker",
  description:
    "A luxury habit tracker and planner for daily rituals, reflections, and progress through 2027.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "Aurelia",
  },
};

export const viewport = {
  themeColor: "#0b1612",
  colorScheme: "dark",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
