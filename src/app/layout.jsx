import "./globals.css";

export const metadata = {
  title: "Indrobeam — A little more you",
  description: "A considered space to make room for what matters.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
