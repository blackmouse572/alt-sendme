import type { ReactNode } from 'react'

/** Page title (24/600) with an optional status badge and trailing actions. */
export function PageHeader({
	title,
	status,
	actions,
}: {
	title: ReactNode
	status?: ReactNode
	actions?: ReactNode
}) {
	return (
		<div className="flex min-h-9 items-center gap-3">
			<h1 className="font-semibold text-2xl tracking-[-0.02em]">{title}</h1>
			{status}
			{actions ? (
				<div className="ms-auto flex items-center gap-2">{actions}</div>
			) : null}
		</div>
	)
}
