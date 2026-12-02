import { Display, Smartphone } from '@gravity-ui/icons'
import type { ComponentType, SVGProps } from 'react'

export type DeviceIcon = ComponentType<SVGProps<SVGSVGElement>>

/** Gravity UI: computers are a Display, phones and tablets a Smartphone. */
export function deviceTypeIcon(
	deviceType: string | undefined | null
): DeviceIcon {
	switch ((deviceType ?? '').toLowerCase()) {
		case 'tablet':
		case 'phone':
			return Smartphone
		default:
			return Display
	}
}
