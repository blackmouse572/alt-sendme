import { cn } from '@/lib/utils'

/** 2–3 mutually exclusive options (visibility, theme, history filter). */
export function Segmented<T extends string>({
	value,
	options,
	onChange,
	disabled,
	fullWidth,
	ariaLabel,
}: {
	value: T
	options: { value: T; label: string }[]
	onChange: (value: T) => void
	disabled?: boolean
	fullWidth?: boolean
	ariaLabel?: string
}) {
	return (
		<div
			role="radiogroup"
			aria-label={ariaLabel}
			className={cn(
				'inline-flex gap-0.5 rounded-lg bg-muted p-0.5',
				fullWidth && 'flex w-full'
			)}
		>
			{options.map((option) => {
				const selected = option.value === value
				return (
					// biome-ignore lint/a11y/useSemanticElements: a segmented control is one pill of buttons, which native radios cannot style.
					<button
						key={option.value}
						type="button"
						role="radio"
						aria-checked={selected}
						disabled={disabled}
						onClick={() => onChange(option.value)}
						className={cn(
							'h-7 rounded-md px-3 text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60',
							fullWidth && 'flex-1',
							selected
								? 'bg-card text-foreground shadow-xs/5'
								: 'text-ink-secondary hover:text-foreground'
						)}
					>
						{option.label}
					</button>
				)
			})}
		</div>
	)
}
