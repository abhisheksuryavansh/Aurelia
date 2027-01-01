import "./globals.css";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://aureliabuildyourlife.netlify.app"
).replace(/\/$/, "");

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Aurelia — The Habit Tracker | Daily Rituals, Goals & 2027 Planner",
    template: "%s | Aurelia — The Habit Tracker",
  },
  description:
    "Aurelia — The Habit Tracker helps you build lasting daily habits, track yearly progress, journal reflections, and stay focused with a built-in Pomodoro & stopwatch timer.",
  keywords: [
    "Aurelia",
    "habit tracker",
    "daily habit tracker",
    "2027 planner",
    "daily rituals",
    "productivity app",
    "goal tracker",
    "streak tracker",
    "focus timer",
    "stopwatch and countdown",
    "daily journal",
  ],
  authors: [{ name: "Aurelia" }],
  creator: "Aurelia",
  publisher: "Aurelia",
  category: "Productivity",
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "ESJYnOPhQkshMbuqQh2AZo05udEMj3ozh8Ka9ZPmCwE",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Aurelia — The Habit Tracker",
    title: "Aurelia — The Habit Tracker | Build Better Daily Rituals",
    description:
      "Track daily habits, yearly streaks, reflections, and focus sessions in one luxury habit tracker.",
    images: [
      {
        url: "/icon.png",
        width: 512,
        height: 512,
        alt: "Aurelia — The Habit Tracker",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Aurelia — The Habit Tracker",
    description:
      "Track daily habits, yearly streaks, reflections, and focus sessions in one luxury habit tracker.",
    images: ["/icon.png"],
  },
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
