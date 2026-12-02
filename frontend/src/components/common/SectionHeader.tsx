import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Section heading (15/600) with an inline caption and trailing actions. */
export function SectionHeader({
	title,
	meta,
	actions,
	className,
}: {
	title: ReactNode
	meta?: ReactNode
	actions?: ReactNode
	className?: string
}) {
	return (
		<div className={cn('flex min-h-8 items-center gap-2', className)}>
			<h2 className="font-semibold text-[15px] leading-tight">{title}</h2>
			{meta ? (
				<span className="text-xs font-medium text-muted-foreground tabular-nums">
					{meta}
				</span>
			) : null}
			{actions ? (
				<div className="ms-auto flex items-center gap-1">{actions}</div>
			) : null}
		</div>
	)
}
