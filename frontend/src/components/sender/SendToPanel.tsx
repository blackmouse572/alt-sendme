import { ChevronRight, CircleCheckFill, Plus } from '@gravity-ui/icons'
import { Link } from 'react-router-dom'
import { deviceTypeIcon } from '@/lib/device-icon'
import { getPairedSendCounts } from '@/lib/paired-send-counts'
import {
	deviceSubtitle,
	isPairedDeviceActive,
	type PairedDevice,
	sortPairedDevicesForList,
} from '@/lib/pairing-api'
import { cn } from '@/lib/utils'
import { useTranslation } from '../../i18n/react-i18next-compat'
import { ListRow, Tile } from '../common/ListRow'
import { SectionHeader } from '../common/SectionHeader'
import { Badge } from '../ui/badge'

interface SendToPanelProps {
	devices: PairedDevice[]
	selected: string[]
	disabled: boolean
	onToggle: (endpointId: string) => void
}

export function canSendToDevice(device: PairedDevice) {
	return isPairedDeviceActive(device) && device.online
}

/**
 * Idle Send's device list (redesign): pick paired devices up front, ending in
 * a "Pair a device" row instead of an explanatory empty state.
 */
export function SendToPanel({
	devices,
	selected,
	disabled,
	onToggle,
}: SendToPanelProps) {
	const { t } = useTranslation()
	const sorted = sortPairedDevicesForList(devices, getPairedSendCounts())

	return (
		<div className="flex min-w-0 flex-col gap-2">
			<SectionHeader
				title={t('common:sender.sendTo')}
				meta={
					selected.length
						? t('common:sender.selectedCount', { count: selected.length })
						: undefined
				}
			/>
			<ul className="flex flex-col gap-1">
				{sorted.map((device) => {
					const Icon = deviceTypeIcon(device.device_type)
					const available = canSendToDevice(device)
					const isSelected = selected.includes(device.endpoint_id)
					return (
						<li key={device.endpoint_id}>
							<button
								type="button"
								disabled={disabled || !available}
								aria-pressed={isSelected}
								onClick={() => onToggle(device.endpoint_id)}
								className="w-full rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
							>
								<ListRow
									state={
										isSelected ? 'selected' : available ? 'default' : 'dim'
									}
									className={cn(!isSelected && 'px-3 hover:bg-accent/60')}
									lead={
										<Tile presence={device.online ? 'online' : 'offline'}>
											<Icon />
										</Tile>
									}
									title={device.display_name}
									desc={
										device.online
											? deviceSubtitle(device)
											: t('common:sender.deviceOffline')
									}
									trail={
										isSelected ? (
											<CircleCheckFill className="size-[18px]" />
										) : !isPairedDeviceActive(device) ? (
											<Badge variant="warning">
												{t('common:sender.needsRepair')}
											</Badge>
										) : !device.online ? (
											<Badge variant="secondary">
												{t('common:sender.offline')}
											</Badge>
										) : null
									}
								/>
							</button>
						</li>
					)
				})}
				<li>
					<Link
						to="/settings/devices"
						className="block rounded-lg px-3 outline-none hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring"
					>
						<ListRow
							lead={
								<Tile>
									<Plus />
								</Tile>
							}
							title={t('common:sender.pairADevice')}
							trail={<ChevronRight className="size-4 text-muted-foreground" />}
						/>
					</Link>
				</li>
			</ul>
		</div>
	)
}
