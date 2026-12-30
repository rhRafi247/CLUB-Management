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

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col overflow-x-clip">
        <Navbar />
        <main className="min-w-0 flex-1">{children}</main>
        <HideOnDashboard>
          <Footer />
        </HideOnDashboard>
      </body>
    </html>
  );
}
