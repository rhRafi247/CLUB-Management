import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HideOnDashboard from "@/components/HideOnDashboard";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "CPI ICT Hub",
  description: "CPI ICT Hub — Courses, Events, Projects, and Resources",
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("ict-theme");if(t==="dark"){document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark";}else{document.documentElement.classList.remove("dark");document.documentElement.style.colorScheme="light";}}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col overflow-x-clip bg-background text-foreground transition-colors duration-200">
        <Navbar />
        <main className="min-w-0 flex-1">{children}</main>
        <HideOnDashboard>
          <Footer />
        </HideOnDashboard>
      </body>
    </html>
  );
}
