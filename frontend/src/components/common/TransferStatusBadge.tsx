import { CircleCheckFill, CircleExclamationFill } from '@gravity-ui/icons'
import type { ReactNode } from 'react'
import { Badge } from '../ui/badge'

export type TransferStatusKind = 'sending' | 'sent' | 'failed'

/** Circular loading ring for in-progress transfers. */
function Spinner() {
	return (
		<span
			aria-hidden="true"
			className="size-3 shrink-0 animate-spin rounded-full border-[1.5px] border-current border-t-transparent"
		/>
	)
}

/**
 * Transfer status: Sending = loading ring (info), Sent = filled check circle
 * (success), Failed = filled exclamation circle (danger). Always icon + word.
 */
export function TransferStatusBadge({
	status,
	label,
	size = 'default',
	className,
}: {
	status: TransferStatusKind
	label: ReactNode
	size?: 'default' | 'lg'
	className?: string
}) {
	if (status === 'sending') {
		return (
			<Badge variant="info" size={size} className={className}>
				<Spinner />
				{label}
			</Badge>
		)
	}
	if (status === 'sent') {
		return (
			<Badge variant="success" size={size} className={className}>
				<CircleCheckFill className="opacity-100!" />
				{label}
			</Badge>
		)
	}
	return (
		<Badge variant="error" size={size} className={className}>
			<CircleExclamationFill className="opacity-100!" />
			{label}
		</Badge>
	)
}
