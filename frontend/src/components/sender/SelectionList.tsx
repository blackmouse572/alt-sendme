import { ArrowUpFromSquare, File, Folder, Xmark } from '@gravity-ui/icons'
import { useSelectionDetails } from '@/hooks/useSelectionDetails'
import { FileTypeIcon } from '@/lib/fileIcons'
import { getPathBaseName, totalSize } from '@/lib/selection-summary'
import { formatFileSize } from '@/lib/utils'
import { useTranslation } from '../../i18n/react-i18next-compat'
import { SectionHeader } from '../common/SectionHeader'
import { ListRow } from '../common/ListRow'
import { Button } from '../ui/button'
import { UndoNotice } from './UndoNotice'

interface SelectionListProps {
	paths: string[]
	disabled: boolean
	isDragActive: boolean
	onAddFiles: () => Promise<void>
	onAddFolders: () => Promise<void>
	onRemove: (paths: string[], name: string) => void
	onClear: () => void
	undo: { message: string; onUndo: () => void } | null
	/** While sharing: the list only, no edits and no drop bar. */
	readOnly?: boolean
}

/**
 * The selection as a plain file list (redesign): one row per item with its
 * reUI file type icon, then a slim drop bar to add more.
 */
export function SelectionList({
	paths,
	disabled,
	isDragActive,
	onAddFiles,
	onAddFolders,
	onRemove,
	onClear,
	undo,
	readOnly = false,
}: SelectionListProps) {
	const { t } = useTranslation()
	const { mimeTypes, sizes } = useSelectionDetails(paths)
	const total = totalSize(paths, sizes)
	const totalText =
		total === undefined || total === null ? null : formatFileSize(total)

	return (
		<div className="flex min-w-0 flex-col gap-2">
			<SectionHeader
				title={t('common:sender.files')}
				meta={[
					paths.length === 1
						? t('common:sender.oneItem')
						: t('common:sender.itemCount', { count: paths.length }),
					totalText,
				]
					.filter(Boolean)
					.join(' · ')}
				actions={
					readOnly ? null : (
						<Button
							type="button"
							variant="ghost"
							size="sm"
							disabled={disabled}
							onClick={onClear}
						>
							{t('common:sender.clear')}
						</Button>
					)
				}
			/>

			<ul className="flex flex-col">
				{paths.map((path) => {
					const name = getPathBaseName(path)
					const size = sizes[path]
					return (
						<li key={path}>
							<ListRow
								lead={
									<FileTypeIcon
										mimeType={mimeTypes[path]}
										fileName={name}
										size="sm"
									/>
								}
								title={name}
								titleAttr={path}
								desc={
									size === undefined
										? t('common:sender.calculatingSize')
										: size === null
											? t('common:sender.sizeUnavailable')
											: formatFileSize(size)
								}
								trail={
									readOnly ? null : (
										<Button
											type="button"
											variant="ghost"
											size="icon-sm"
											disabled={disabled}
											aria-label={t('common:sender.removeFromSelection')}
											onClick={() => onRemove([path], name)}
										>
											<Xmark />
										</Button>
									)
								}
							/>
						</li>
					)
				})}
			</ul>

			{!readOnly && undo && <UndoNotice {...undo} />}

			{readOnly ? null : (
				<div
					data-active={isDragActive || undefined}
					className="mt-2 flex items-center gap-3 rounded-lg border border-dashed border-input p-3 transition-colors data-active:border-info data-active:bg-info-soft"
				>
					<span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
						<ArrowUpFromSquare />
					</span>
					<span className="flex-1 text-sm font-medium">
						{t('common:sender.dropToAddMore')}
					</span>
					<Button
						type="button"
						variant="secondary"
						size="sm"
						disabled={disabled}
						onClick={() => void onAddFiles()}
					>
						<File />
						{t('common:sender.filesButton')}
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="sm"
						disabled={disabled}
						onClick={() => void onAddFolders()}
					>
						<Folder />
						{t('common:sender.folderButton')}
					</Button>
				</div>
			)}
		</div>
	)
}
