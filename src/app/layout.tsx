import "./globals.css";
import { Syne, Space_Grotesk } from "next/font/google";

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${syne.variable} ${spaceGrotesk.variable}`}>
     <body className="bg-[#0A0C09] text-zinc-100 font-sans antialiased selection:bg-[#8CB31D] selection:text-[#0A0C09]">
        {children}
      </body>
    </html>
  );
}
export const metadata = {
  title: "RailSync — Pakistan Railways Reservations",
  description: "Timetable lookup and seat reservation portal for Pakistan Railways routes.",
};