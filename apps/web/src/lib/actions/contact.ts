'use server';

import { db } from '@/lib/db';

// ✅ Définition stricte du type de retour de l'action
export type ContactFormState = {
    success: boolean;
    message?: string;
    error?: string;
} | null;

export async function submitContactForm(
    prevState: ContactFormState, 
    formData: FormData
): Promise<ContactFormState> {
    const fullName = formData.get('fullName') as string;
    const email = formData.get('email') as string;
    const subject = formData.get('subject') as string;
    const message = formData.get('message') as string;

    // ✅ Validation basique côté serveur (sécurité)
    if (!fullName || !email || !subject || !message) {
        return { error: 'Tous les champs sont requis.', success: false };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return { error: 'Adresse e-mail invalide.', success: false };
    }

    try {
        // ✅ Enregistrement dans la base de données Neon
        await db.contactMessage.create({
            data: {
                fullName,
                email,
                subject,
                message,
                status: 'NEW',
            },
        });
        
        return { 
            success: true, 
            message: 'Votre message a été envoyé avec succès. Nous vous répondrons dans les plus brefs délais.' 
        };
    } catch (error) {
        console.error('Contact form error:', error);
        return { error: 'Une erreur est survenue lors de l\'envoi. Veuillez réessayer plus tard.', success: false };
    }
}