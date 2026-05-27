import { Toaster } from "react-hot-toast";
import "./globals.css";

export const metadata = {
  title: "AddaNear",
  description: "Nearby food, cafe, and Taste Hunt exploration platform"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#171717",
              color: "#fff8ea",
              border: "1px solid rgba(255,255,255,0.12)"
            }
          }}
        />
      </body>
    </html>
  );
}
