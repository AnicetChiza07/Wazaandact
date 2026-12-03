import type { Metadata } from "next";
import { Playfair_Display, Questrial } from "next/font/google";
import "../globals.css";

export const instant = false;

const questrial = Questrial({
    weight: "400",
    subsets: ["latin"],
    variable: "--font-questrial",
    display: "swap",
});

const playfair = Playfair_Display({
    subsets: ["latin"],
    variable: "--font-playfair",
    display: "swap",
});

export const metadata: Metadata = {
    title: "Connexion admin | Waza and Act",
    description: "Connexion sécurisée à l’administration de Waza and Act.",
};

export default function AdminAuthRootLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="fr">
            <body className={`${questrial.variable} ${playfair.variable} antialiased`}>
                {children}
            </body>
        </html>
    );
}
