import "./globals.css";

export const metadata = {
  title: "ShopPilot",
  description: "Your personal AI-powered shopping assistant.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
