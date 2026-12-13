import "./globals.css";
import "./portfolio.css";

export const metadata = {
  title: "Victor Patrick Ekpenyong | Full-Stack Developer",
  description: "Full-stack developer, ERP architect, and AI engineer based in Abuja, Nigeria.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
