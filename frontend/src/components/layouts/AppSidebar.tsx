import {
	ArrowDownToSquare,
	ClockArrowRotateLeft,
	Gear,
	PaperPlane,
} from '@gravity-ui/icons'
import type { ComponentType, ReactNode, SVGProps } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from '@/i18n'
import { deviceTypeIcon } from '@/lib/device-icon'
import { IS_MACOS, IS_PAIRING_CAPABLE, IS_TAURI } from '@/lib/platform'
import { cn } from '@/lib/utils'
import { useNodeCapabilityStore } from '@/store/node-capability-store'
import { usePairedInviteStore } from '@/store/paired-invite-store'
import { usePairingDataStore } from '@/store/pairing-data-store'
import { useSenderStore } from '@/store/sender-store'
import { Tile } from '../common/ListRow'
import { useReceiverContext } from '../receiver/ReceiverProvider'

type NavIcon = ComponentType<SVGProps<SVGSVGElement>>

function NavItem({
	to,
	icon: Icon,
	label,
	count,
	active,
	disabled,
}: {
	to: string
	icon: NavIcon
	label: string
	count?: number
	active: boolean
	disabled?: boolean
}) {
	const className = cn(
		'flex h-9 items-center gap-2.5 rounded-lg border border-transparent px-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
		active
			? 'border-border bg-sidebar-accent text-foreground shadow-xs/5'
			: 'text-ink-secondary hover:bg-accent hover:text-foreground',
		disabled && 'pointer-events-none opacity-50'
	)
	const content: ReactNode = (
		<>
			<Icon className="size-[18px] shrink-0" />
			<span className="flex-1 truncate">{label}</span>
			{count ? (
				<span className="flex size-5 items-center justify-center rounded-full bg-info text-[11px] font-semibold text-white tabular-nums">
					{count}
				</span>
			) : null}
		</>
	)
	if (disabled) {
		return (
			<span aria-disabled className={className}>
				{content}
			</span>
		)
	}
	return (
		<NavLink
			to={to}
			className={className}
			aria-current={active ? 'page' : undefined}
		>
			{content}
		</NavLink>
	)
}

/** Sidebar footer: this device's name and live connection state. */
function ThisDeviceCard() {
	const { t } = useTranslation()
	const thisDevice = usePairingDataStore((s) => s.thisDevice)
	const nodeStatus = useNodeCapabilityStore((s) => s.nodeStatus)
	const isNetworkReady = useNodeCapabilityStore((s) => s.isNetworkReady)

	if (!IS_PAIRING_CAPABLE || !thisDevice) return null

	const Icon = deviceTypeIcon(thisDevice.device_type)
	const online = nodeStatus.status === 'ready'
	const statusText =
		nodeStatus.status === 'starting'
			? t('common:sidebar.connecting')
			: online
				? t('common:sidebar.online')
				: t('common:sidebar.offline')

	return (
		<NavLink
			to="/settings/devices"
			className="flex items-center gap-3 rounded-xl border border-border bg-background p-2.5 outline-none transition-colors hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring"
		>
			<Tile presence={online ? 'online' : 'offline'}>
				<Icon />
			</Tile>
			<span className="min-w-0 flex-1">
				<span className="block truncate text-sm font-medium">
					{thisDevice.display_name}
				</span>
				<span className="flex items-center gap-1.5 text-xs font-medium">
					<span className={online ? 'text-success' : 'text-muted-foreground'}>
						{statusText}
					</span>
					{online && !isNetworkReady ? (
						<span className="text-muted-foreground">
							{t('common:sidebar.lanOnly')}
						</span>
					) : null}
				</span>
			</span>
		</NavLink>
	)
}

export function AppSidebar() {
	const { t } = useTranslation()
	const { pathname } = useLocation()
	const isSharing = useSenderStore(
		(s) => s.viewState === 'SHARING' || s.viewState === 'TRANSPORTING'
	)
	const { isReceiving } = useReceiverContext()
	const pendingInvite = usePairedInviteStore((s) => s.invite)

	const isReceive = pathname.startsWith('/receive')
	const isHistory = pathname.startsWith('/history')
	const isSettings = pathname.startsWith('/settings')
	const isSend = !isReceive && !isHistory && !isSettings

	return (
		<aside
			className={cn(
				'flex w-58 shrink-0 flex-col gap-4 border-r border-sidebar-border bg-sidebar px-3 pb-3 text-sidebar-foreground',
				// Clear the traffic lights under macOS's overlay title bar.
				IS_MACOS ? 'pt-12' : 'pt-6'
			)}
		>
			<div className="px-2.5 font-semibold text-[15px] tracking-tight">
				{t('appTitle')}
			</div>
			<nav className="flex flex-col gap-1">
				<NavItem
					to="/"
					icon={PaperPlane}
					label={t('common:send')}
					active={isSend}
					disabled={isReceiving}
				/>
				<NavItem
					to="/receive"
					icon={ArrowDownToSquare}
					label={t('common:receive')}
					active={isReceive}
					count={pendingInvite ? 1 : undefined}
					disabled={isSharing}
				/>
				{IS_TAURI ? (
					<NavItem
						to="/history"
						icon={ClockArrowRotateLeft}
						label={t('common:history.title')}
						active={isHistory}
						disabled={isSharing}
					/>
				) : null}
				<NavItem
					to="/settings"
					icon={Gear}
					label={t('settings.title')}
					active={isSettings}
					disabled={isSharing}
				/>
			</nav>
			<div className="mt-auto">
				<ThisDeviceCard />
			</div>
		</aside>
	)
}
