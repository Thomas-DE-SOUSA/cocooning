import type { Metadata } from 'next';
import Image from 'next/image';
import { getServerTranslation } from '@/i18n/server';
import { SIGN_IN_NAMESPACE, SignInContainer } from '@/modules/authentication';

// Platform decision 0021: the C of the logo, whole, inside a rose heart.
const HEART_LOGO = '/brand/heart-logo.png';
const HEART_LOGO_SIZE = 136;

export async function generateMetadata(): Promise<Metadata> {
    const t = await getServerTranslation(SIGN_IN_NAMESPACE);
    return { title: t('title') };
}

export default async function SignInPage() {
    const t = await getServerTranslation(SIGN_IN_NAMESPACE);
    return (
        <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-5 py-6">
            <Image
                src={HEART_LOGO}
                width={HEART_LOGO_SIZE}
                height={HEART_LOGO_SIZE}
                alt=""
                priority
                unoptimized
            />
            <div className="flex flex-col items-center gap-1 text-center">
                <h1 className="text-3xl font-semibold">{t('title')}</h1>
                <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
            </div>
            <SignInContainer />
        </main>
    );
}
