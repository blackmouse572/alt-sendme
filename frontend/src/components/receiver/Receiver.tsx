import { ArrowDownToSquare } from '@gravity-ui/icons'
import { Info } from 'lucide-react'
import { useDesktopLayout } from '@/hooks/use-desktop-layout'
import { IS_NEARBY_CAPABLE } from '@/lib/platform'
import { PageHeader } from '../common/PageHeader'
import { SectionHeader } from '../common/SectionHeader'
import { DiscoverabilitySetting } from '../settings/discoverability'
import { TransferStatusBadge } from '../common/TransferStatusBadge'
import { useEffect, useState } from 'react'
import { useReceiverContext } from './ReceiverProvider'
import { useTranslation } from '../../i18n/react-i18next-compat'
import { PulseAnimation } from '../common/PulseAnimation'
import { TransferSuccessScreen } from '../common/TransferSuccessScreen'
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '../ui/dialog'
import { ReceivingActiveCard } from './ReceivingActiveCard'
import { TicketInput } from './TicketInput'
import { ReceiveSaveLocationPicker } from './ReceiveSaveLocationPicker'
import { Button } from '../ui/button'

interface ReceiverProps {
	onTransferStateChange: (isReceiving: boolean) => void
}

export function Receiver({ onTransferStateChange }: ReceiverProps) {
	const [showInstructionsDialog, setShowInstructionsDialog] = useState(false)
	const { t } = useTranslation()

	const {
		ticket,
		isReceiving,
		isTransporting,
		isCompleted,
		savePath,
		alertDialog,
		transferMetadata,
		transferProgress,
		previewMetadata,
		isPreviewLoading,
		isExportPending,
		fileNames,
		handleTicketChange,
		handleBrowseFolder,
		handleReceive,
		handleOpenFolder,
		closeAlert,
		resetForNewTransfer,
	} = useReceiverContext()

	useEffect(() => {
		onTransferStateChange(isReceiving)
	}, [isReceiving, onTransferStateChange])

	const isDesktopLayout = useDesktopLayout()

	const alertDialogNode = (
		<Dialog open={alertDialog.isOpen} onOpenChange={closeAlert}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{alertDialog.title}</DialogTitle>
					<DialogDescription>{alertDialog.description}</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<DialogClose
						onClick={closeAlert}
						render={<Button size="sm">{t('common:ok')}</Button>}
					/>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)

	if (isDesktopLayout) {
		const isDone = isReceiving && isCompleted && transferMetadata
		return (
			<div className="flex min-h-0 flex-1 flex-col gap-6 px-8 pt-6 pb-6">
				<PageHeader
					title={t('common:receiver.title')}
					status={
						isReceiving && !isCompleted ? (
							<TransferStatusBadge
								status="sending"
								size="lg"
								label={t('common:receiver.statusReceiving')}
							/>
						) : null
					}
				/>
				<div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_360px] gap-8">
					<div className="flex min-h-0 flex-col gap-2 overflow-y-auto">
						<SectionHeader title={t('common:receiver.incoming')} />
						{isDone ? (
							<TransferSuccessScreen
								metadata={transferMetadata}
								onDone={resetForNewTransfer}
								onOpenFolder={handleOpenFolder}
								isOpenPending={isExportPending}
							/>
						) : isReceiving ? (
							<div className="flex flex-col gap-4">
								<PulseAnimation
									isTransporting={isTransporting}
									size={120}
									className="mx-auto flex items-center justify-center"
								/>
								<ReceivingActiveCard
									isReceiving={isReceiving}
									isTransporting={isTransporting}
									isCompleted={isCompleted}
									ticket={ticket}
									transferProgress={transferProgress}
									fileNames={fileNames}
									onReceive={handleReceive}
									onStopReceiving={resetForNewTransfer}
								/>
							</div>
						) : (
							<div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line-strong py-16 text-center">
								<span className="flex size-10 items-center justify-center rounded-lg bg-muted">
									<ArrowDownToSquare className="size-5" />
								</span>
								<p className="text-sm font-medium">
									{t('common:receiver.nothingIncoming')}
								</p>
							</div>
						)}
					</div>

					<div className="flex min-h-0 flex-col gap-8 overflow-y-auto">
						{IS_NEARBY_CAPABLE ? (
							<section className="flex flex-col gap-3">
								<SectionHeader title={t('common:receiver.whoCanFindMe')} />
								<DiscoverabilitySetting variant="segmented" />
							</section>
						) : null}
						<section className="flex flex-col gap-3">
							<SectionHeader title={t('common:receiver.haveALink')} />
							<TicketInput
								ticket={ticket}
								isReceiving={isReceiving}
								previewMetadata={previewMetadata}
								isPreviewLoading={isPreviewLoading}
								onTicketChange={handleTicketChange}
								onReceive={handleReceive}
							/>
						</section>
						<section className="flex flex-col gap-3">
							<SectionHeader title={t('common:receiver.saveTo')} />
							<ReceiveSaveLocationPicker
								savePath={savePath}
								disabled={isReceiving}
								onBrowseFolder={handleBrowseFolder}
								hideLabel
							/>
						</section>
					</div>
				</div>
				{alertDialogNode}
			</div>
		)
	}

	return (
		<div className="p-2 sm:p-6 space-y-6 relative h-[62dvh] sm:h-112 overflow-y-auto overflow-x-hidden flex flex-col">
			{!isReceiving ? (
				<>
					<div className="text-center">
						<div className="flex items-center justify-center gap-2 mb-2">
							<h2 className="text-xl font-semibold">
								{t('common:receiver.title')}
							</h2>
							<Button
								size="icon-sm"
								type="button"
								variant="ghost"
								onClick={() => setShowInstructionsDialog(true)}
								className="absolute top-0 right-0 sm:top-6 sm:right-6"
							>
								<Info />
							</Button>
						</div>
						<p className="text-sm text-muted-foreground">
							{t('common:receiver.subtitle')}
						</p>
					</div>

					<div className="space-y-4 flex-1 flex flex-col">
						<ReceiveSaveLocationPicker
							savePath={savePath}
							disabled={isReceiving}
							onBrowseFolder={handleBrowseFolder}
						/>
						<TicketInput
							ticket={ticket}
							isReceiving={isReceiving}
							previewMetadata={previewMetadata}
							isPreviewLoading={isPreviewLoading}
							onTicketChange={handleTicketChange}
							onReceive={handleReceive}
						/>
					</div>
				</>
			) : isCompleted && transferMetadata ? (
				<div className="flex-1 flex flex-col">
					<TransferSuccessScreen
						metadata={transferMetadata}
						onDone={resetForNewTransfer}
						onOpenFolder={handleOpenFolder}
						isOpenPending={isExportPending}
					/>
				</div>
			) : (
				<>
					<div className="text-center">
						<PulseAnimation
							isTransporting={isTransporting}
							className="mx-auto my-4 flex items-center justify-center"
						/>
					</div>
					<div className="flex-1 flex flex-col">
						<ReceivingActiveCard
							isReceiving={isReceiving}
							isTransporting={isTransporting}
							isCompleted={isCompleted}
							ticket={ticket}
							transferProgress={transferProgress}
							fileNames={fileNames}
							onReceive={handleReceive}
							onStopReceiving={resetForNewTransfer}
						/>
					</div>
				</>
			)}

			<Dialog open={alertDialog.isOpen} onOpenChange={closeAlert}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>{alertDialog.title}</DialogTitle>
						<DialogDescription>{alertDialog.description}</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<DialogClose
							onClick={closeAlert}
							render={<Button size="sm">{t('common:ok')}</Button>}
						/>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<Dialog
				open={showInstructionsDialog}
				onOpenChange={setShowInstructionsDialog}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>{t('common:receiver.howToReceive')}</DialogTitle>
						<DialogDescription></DialogDescription>
						<ol className="text-sm space-y-2 list-decimal list-inside mt-2">
							<li>{t('common:receiver.instruction1')}</li>
							<li>{t('common:receiver.instruction2')}</li>
							<li>{t('common:receiver.instruction3')}</li>
							<li>{t('common:receiver.instruction4')}</li>
							<li>{t('common:receiver.instruction5')}</li>
						</ol>
					</DialogHeader>
					<DialogFooter>
						<DialogClose
							render={<Button size="sm">{t('common:ok')}</Button>}
							onClick={() => setShowInstructionsDialog(false)}
						/>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	)
}
