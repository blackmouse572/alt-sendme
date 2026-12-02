import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * The one row pattern: leading tile, title over description, optional
 * content below (a progress bar) and trailing badge or actions.
 */
export function ListRow({
	lead,
	title,
	titleAttr,
	desc,
	below,
	trail,
	state = 'default',
	className,
}: {
	lead?: ReactNode
	title: ReactNode
	titleAttr?: string
	desc?: ReactNode
	below?: ReactNode
	trail?: ReactNode
	state?: 'default' | 'selected' | 'dim'
	className?: string
}) {
	return (
		<div
			data-state={state}
			className={cn(
				'flex min-w-0 items-center gap-3 rounded-lg py-2',
				'data-[state=selected]:px-3 data-[state=selected]:ring-2 data-[state=selected]:ring-foreground',
				'data-[state=dim]:opacity-60',
				className
			)}
		>
			{lead ? (
				<div className="flex size-9 shrink-0 items-center justify-center">
					{lead}
				</div>
			) : null}
			<div className="min-w-0 flex-1">
				<p
					className="truncate text-sm font-medium leading-snug"
					title={titleAttr}
				>
					{title}
				</p>
				{desc ? (
					<p className="truncate text-[13px] leading-snug text-ink-secondary">
						{desc}
					</p>
				) : null}
				{below ? <div className="mt-1.5">{below}</div> : null}
			</div>
			{trail ? (
				<div className="flex shrink-0 items-center gap-1">{trail}</div>
			) : null}
		</div>
	)
}

/** Leading icon tile for rows (device, direction), with an optional presence dot. */
export function Tile({
	children,
	presence = 'none',
	className,
}: {
	children: ReactNode
	presence?: 'none' | 'online' | 'offline'
	className?: string
}) {
	return (
		<span
			className={cn(
				'relative flex size-9 items-center justify-center rounded-md bg-muted text-foreground [&_svg]:size-[18px]',
				className
			)}
		>
			{children}
			{presence !== 'none' ? (
				<span
					data-presence={presence}
					className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-background bg-line-strong data-[presence=online]:bg-presence"
				/>
			) : null}
		</span>
	)
}
