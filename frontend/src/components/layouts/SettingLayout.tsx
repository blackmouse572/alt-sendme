import { motion } from 'motion/react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useDesktopLayout } from '@/hooks/use-desktop-layout'
import { useTranslation } from '@/i18n'
import { PageHeader } from '../common/PageHeader'
import { settingSidebarConfig } from '../setting-sidebar/config'
import { IS_MOBILE, IS_WEB } from '@/lib/platform'
import { cn } from '@/lib/utils'
import { RelayChangeGuard } from '../settings/relay'
import SettingSidebar from '../setting-sidebar'
import { ScrollArea } from '../ui/scroll-area'
import { SidebarProvider, SidebarInset } from '../ui/sidebar'

export function SettingLayout() {
	const location = useLocation()
	const isDesktopLayout = useDesktopLayout()
	const { t } = useTranslation()

	if (isDesktopLayout) {
		// The app sidebar already lists Settings, so its sections become tabs.
		return (
			// Settings pages read the sidebar context for their phone-only toggle.
			<SidebarProvider className="min-h-0 flex-1 flex-col gap-5 pt-6">
				<div className="flex flex-col gap-4 px-8">
					<PageHeader title={t('settings.title')} />
					<nav className="flex gap-1 border-b border-border">
						{settingSidebarConfig.core.map((item) => (
							<NavLink
								key={item.to}
								to={item.to ? `/settings/${item.to}` : '/settings'}
								end
								className={({ isActive }) =>
									cn(
										'-mb-px border-b-2 px-3 pb-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
										isActive
											? 'border-foreground text-foreground'
											: 'border-transparent text-ink-secondary hover:text-foreground'
									)
								}
							>
								{item.translationNs ? t(item.translationNs) : item.label}
							</NavLink>
						))}
					</nav>
				</div>
				<ScrollArea className="min-h-0 flex-1">
					<motion.div
						key={location.pathname}
						className="flex max-w-3xl flex-col gap-4 px-8 pb-12 outline-none"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ duration: 0.2, ease: 'easeOut' }}
					>
						<Outlet />
					</motion.div>
				</ScrollArea>
				<RelayChangeGuard />
			</SidebarProvider>
		)
	}

	return (
		// On mobile the sidebar wrapper's default full viewport height pushes
		// RootLayout's footer off the bottom of the screen: share the space instead.
		<SidebarProvider
			className={
				IS_WEB ? 'h-full min-h-0' : IS_MOBILE ? 'min-h-0 flex-1' : undefined
			}
		>
			<SettingSidebar />
			<SidebarInset className="min-h-0">
				{/* Pin the scrollbar visible (opacity-0 until hover by default) so the
				    overflow is always obvious. */}
				<ScrollArea className="[&_[data-slot=scroll-area-scrollbar][data-orientation=vertical]]:opacity-100">
					<motion.div
						key={location.pathname}
						// The settings pane spans the viewport's width on native, so its
						// sides are the screen edges: pad the content past the system bars.
						// The footer below it already clears the bottom one.
						className={cn(
							'flex flex-col gap-4 pt-4 outline-none',
							'pl-[calc(1rem+var(--safe-area-left))] pr-[calc(1rem+var(--safe-area-right))]',
							'pb-12'
						)}
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ duration: 0.3, ease: 'easeOut' }}
					>
						<Outlet />
					</motion.div>
				</ScrollArea>
			</SidebarInset>
			<RelayChangeGuard />
		</SidebarProvider>
	)
}
