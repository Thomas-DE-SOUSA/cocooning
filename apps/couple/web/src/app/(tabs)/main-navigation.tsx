'use client';

import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { CalendarDays, Gift, MessageCircle } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { TabBar } from '@/shared/ui/tab-bar';
import { isActiveTab } from './active-tab';

const TABS = [
    {
        href: WebRouterEnum.AGENDA,
        key: 'navigation.agenda',
        icon: CalendarDays,
        routes: [WebRouterEnum.AGENDA],
    },
    {
        href: WebRouterEnum.WISHLIST,
        key: 'navigation.wishlist',
        icon: Gift,
        routes: [
            WebRouterEnum.WISHLIST,
            WebRouterEnum.WISH,
            WebRouterEnum.GIFT_IDEA,
        ],
    },
    {
        href: WebRouterEnum.MESSAGES,
        key: 'navigation.messages',
        icon: MessageCircle,
        routes: [WebRouterEnum.MESSAGES],
    },
] as const;

// Decision 0065: Notes are hidden and "Nous" opens from a heart at the top of each tab; each tab stays active on the
// screens reached from it (decision 0053).
export function MainNavigation() {
    const { t } = useTranslation('generic');
    const pathname = usePathname();
    return (
        <TabBar
            label={t('navigation.label')}
            items={TABS.map((tab) => ({
                href: tab.href,
                label: t(tab.key),
                icon: tab.icon,
                isActive: isActiveTab(pathname, tab.routes),
            }))}
        />
    );
}
