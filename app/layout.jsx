import "./globals.css";

export const metadata = {
  title: "Nexora AI",
  description: "Inteligência artificial premium para criar, estudar, programar e analisar.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
