import "./globals.css";

export const metadata = {
  title: "Chess Global Analytics",
  description: "Premium Chess.com analytics dashboard"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

