import "./globals.css";

export const metadata = {
  title: "Cosmic Soul · Tu mapa estelar",
  description: "Human Design, Numerología, Astrología, Dones y Alineaciones Estelares. Para vos y tu círculo.",
};

export const viewport = { themeColor: "#060314" };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
