import "./globals.css";

export const metadata = {
  title: "PrimeTrade.ai Workspace",
  description: "Secure role-based task management dashboard and developer APIs",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
