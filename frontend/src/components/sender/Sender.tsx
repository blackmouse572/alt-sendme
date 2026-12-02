import { StopCircleIcon } from 'lucide-react'
import { PaperPlane, StopFill } from '@gravity-ui/icons'
import { useEffect, useRef, useState } from 'react'
import { useDesktopLayout } from '@/hooks/use-desktop-layout'
import { IS_PAIRING_CAPABLE } from '@/lib/platform'
import { useSender } from '../../hooks/useSender'
import { useTranslation } from '../../i18n/react-i18next-compat'
import { useSenderStore } from '../../store/sender-store'
import { TransferSuccessScreen } from '../common/TransferSuccessScreen'
import {
	AlertDialog,
	AlertDialogClose,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '../ui/alert-dialog'
import { Button } from '../ui/button'
import { TransferStatusBadge } from '../common/TransferStatusBadge'
import { PageHeader } from '../common/PageHeader'
import { SectionHeader } from '../common/SectionHeader'
import { PairedDevicesPanel } from './PairedDevicesPanel'
import { SelectionList } from './SelectionList'
import { canSendToDevice, SendToPanel } from './SendToPanel'
import { ShareLinkPanel } from './ShareLinkPanel'
import { DragDrop } from './DragDrop'
import { ShareActionCard } from './ShareActionCard'
import { SharingActiveCard } from './SharingActiveCard'

interface SenderProps {
	onTransferStateChange: (isSharing: boolean) => void
}

export function Sender({ onTransferStateChange }: SenderProps) {
	const {
		viewState,
		isSharing,
		isTransporting,
		ticket,
		selectedPaths,
		selectedPath,
		pathType,
		isLoading,
		copySuccess,
		alertDialog,
		transferMetadata,
		transferProgress,
		isBroadcastMode,
		activeConnectionCount,
		pairedDevices,
		isNodeReady,
		isNodeStatusPending,
		pairedInviteStatus,
		onInvitePairedDevice,
		onInviteNearbyDevice,
		handleFileSelect,
		handleFilesSelect,
		clearSelectedPath,
		removeSelectedPaths,
		restoreSelectedPaths,
		startSharing,
		stopSharing,
		copyTicket,
		closeAlert,
		resetForNewTransfer,
	} = useSender()

	const { t } = useTranslation()
	const setIsBroadcastMode = useSenderStore((state) => state.setIsBroadcastMode)

	useEffect(() => {
		onTransferStateChange(isSharing)
	}, [isSharing, onTransferStateChange])

	// Reset broadcast mode to false when idle screen is shown
	useEffect(() => {
		if (viewState === 'IDLE' && isBroadcastMode) {
			setIsBroadcastMode(false)
		}
	}, [viewState, isBroadcastMode, setIsBroadcastMode])

	const isDesktopLayout = useDesktopLayout()
	// Desktop redesign: a paired device is picked before sharing starts, then
	// invited as soon as the share ticket exists. A one-time ticket can go to
	// one device, so the pick is single.
	const [targetDevice, setTargetDevice] = useState<string | null>(null)
	const pendingInvite = useRef<string | null>(null)

	useEffect(() => {
		if (viewState !== 'SHARING' || !ticket || !pendingInvite.current) return
		const endpointId = pendingInvite.current
		pendingInvite.current = null
		void onInvitePairedDevice(endpointId)
	}, [viewState, ticket, onInvitePairedDevice])

	useEffect(() => {
		if (viewState === 'IDLE') return
		setTargetDevice(null)
	}, [viewState])

	const target = pairedDevices.find((d) => d.endpoint_id === targetDevice)
	const hasFiles = selectedPaths.length > 0 || Boolean(selectedPath)

	const alertDialogNode = (
		<AlertDialog open={alertDialog.isOpen} onOpenChange={closeAlert}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>{alertDialog.title}</AlertDialogTitle>
					<AlertDialogDescription>
						{alertDialog.description}
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogClose
						onClick={closeAlert}
						render={
							<Button variant="secondary" size="sm">
								{t('common:cancel')}
							</Button>
						}
					/>
					<AlertDialogClose
						onClick={() => {
							stopSharing()
							closeAlert()
						}}
						render={
							<Button size="sm" variant="destructive">
								{t('common:sender.stopSharing')}
								<StopCircleIcon />
							</Button>
						}
					/>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	)

	if (isDesktopLayout) {
		const isActive =
			((viewState === 'SHARING' || viewState === 'TRANSPORTING') &&
				!isBroadcastMode) ||
			(viewState === 'SHARING' && isBroadcastMode)
		const isSuccess =
			viewState === 'SUCCESS' && transferMetadata && !isBroadcastMode
		const statusBadge = isActive ? (
			<TransferStatusBadge
				status="sending"
				size="lg"
				label={
					isTransporting && !isBroadcastMode
						? t('common:sender.statusSending')
						: t('common:sender.statusWaiting')
				}
			/>
		) : null

		return (
			<div className="flex min-h-0 flex-1 flex-col gap-6 px-8 pt-6 pb-6">
				<PageHeader title={t('common:sender.title')} status={statusBadge} />

				{isSuccess ? (
					<div className="flex min-h-0 flex-1 flex-col">
						<TransferSuccessScreen
							metadata={transferMetadata}
							onDone={resetForNewTransfer}
						/>
					</div>
				) : (
					<div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_360px] gap-8">
						<div className="min-h-0 overflow-y-auto">
							{isActive ? (
								<SelectionList
									paths={
										selectedPaths.length
											? selectedPaths
											: selectedPath
												? [selectedPath]
												: []
									}
									disabled
									readOnly
									isDragActive={false}
									onAddFiles={async () => {}}
									onAddFolders={async () => {}}
									onRemove={() => {}}
									onClear={() => {}}
									undo={null}
								/>
							) : (
								<DragDrop
									listLayout
									onFileSelect={handleFileSelect}
									onFilesSelect={handleFilesSelect}
									selectedPaths={selectedPaths}
									selectedPath={selectedPath}
									isLoading={isLoading}
									onClearSelection={clearSelectedPath}
									onRemoveSelectedPaths={removeSelectedPaths}
									onRestoreSelectedPaths={restoreSelectedPaths}
								/>
							)}
						</div>

						<div className="flex min-h-0 flex-col gap-4">
							<div className="min-h-0 flex-1 overflow-y-auto">
								{isActive ? (
									<div className="flex flex-col gap-6">
										<ShareLinkPanel
											selectedPaths={selectedPaths}
											selectedPath={selectedPath}
											ticket={ticket}
											copySuccess={copySuccess}
											isTransporting={isTransporting && !isBroadcastMode}
											isCompleted={false}
											isBroadcastMode={isBroadcastMode}
											activeConnectionCount={activeConnectionCount}
											transferProgress={transferProgress}
											onCopyTicket={copyTicket}
											onSetBroadcast={setIsBroadcastMode}
											onStopSharing={stopSharing}
											hideHeader
										/>
										{IS_PAIRING_CAPABLE &&
										!(isTransporting && !isBroadcastMode) ? (
											<div className="flex flex-col gap-2">
												<SectionHeader title={t('common:sender.sendTo')} />
												<PairedDevicesPanel
													pairedDevices={pairedDevices}
													pairedInviteStatus={pairedInviteStatus}
													isNodeReady={isNodeReady}
													isNodeStatusPending={isNodeStatusPending}
													hasTicket={Boolean(ticket)}
													onInvitePairedDevice={onInvitePairedDevice}
													onInviteNearbyDevice={onInviteNearbyDevice}
													showHeader={false}
													isOpen
												/>
											</div>
										) : null}
									</div>
								) : IS_PAIRING_CAPABLE ? (
									<SendToPanel
										devices={pairedDevices}
										selected={targetDevice ? [targetDevice] : []}
										disabled={isLoading || !isNodeReady}
										onToggle={(id) =>
											setTargetDevice((prev) => (prev === id ? null : id))
										}
									/>
								) : null}
							</div>

							{isActive ? (
								<Button
									type="button"
									size="lg"
									variant="destructive-outline"
									className="w-full border-transparent bg-danger-soft"
									onClick={() => void stopSharing()}
								>
									<StopFill />
									{t('common:sender.stopSharing')}
								</Button>
							) : (
								<div className="flex flex-col gap-2">
									<Button
										type="button"
										size="lg"
										className="w-full"
										disabled={!hasFiles || isLoading}
										onClick={() => {
											if (target && canSendToDevice(target)) {
												pendingInvite.current = target.endpoint_id
											}
											void startSharing()
										}}
									>
										<PaperPlane />
										{isLoading
											? t('common:sender.startingShare')
											: target
												? t('common:sender.sendToDevice', {
														name: target.display_name,
													})
												: t('common:sender.createLink')}
									</Button>
								</div>
							)}
						</div>
					</div>
				)}
				{alertDialogNode}
			</div>
		)
	}

	return (
		<div className="p-0 sm:p-6 space-y-6 relative h-[65dvh] sm:h-112 overflow-y-auto flex flex-col">
			{/* IDLE state: Show file selection UI */}
			{viewState === 'IDLE' && (
				<>
					<div className="text-center">
						<h2 className="text-xl font-semibold mb-2">
							{t('common:sender.title')}
						</h2>
						<p className="text-sm text-muted-foreground">
							{t('common:sender.subtitle')}
						</p>
					</div>
					<div className="space-y-4 flex-1 flex flex-col">
						<DragDrop
							onFileSelect={handleFileSelect}
							onFilesSelect={handleFilesSelect}
							selectedPaths={selectedPaths}
							selectedPath={selectedPath}
							isLoading={isLoading}
							onClearSelection={clearSelectedPath}
							onRemoveSelectedPaths={removeSelectedPaths}
							onRestoreSelectedPaths={restoreSelectedPaths}
						/>

						<ShareActionCard
							selectedPaths={selectedPaths}
							selectedPath={selectedPath}
							isLoading={isLoading}
							onStartSharing={startSharing}
						/>
					</div>
				</>
			)}

			{/* SUCCESS state: Show transfer success screen (only in non-broadcast mode) */}
			{viewState === 'SUCCESS' && transferMetadata && !isBroadcastMode && (
				<div className="flex-1 flex flex-col">
					<TransferSuccessScreen
						metadata={transferMetadata}
						onDone={resetForNewTransfer}
					/>
				</div>
			)}

			{/* SHARING or TRANSPORTING state: Show active sharing UI */}
			{/* In broadcast mode, only show SHARING state (skip TRANSPORTING) */}
			{(((viewState === 'SHARING' || viewState === 'TRANSPORTING') &&
				!isBroadcastMode) ||
				(viewState === 'SHARING' && isBroadcastMode)) && (
				<div className="flex-1 flex flex-col">
					<SharingActiveCard
						isSharing={isSharing}
						isLoading={isLoading}
						isTransporting={isTransporting && !isBroadcastMode}
						isCompleted={false}
						selectedPaths={selectedPaths}
						selectedPath={selectedPath}
						pathType={pathType}
						ticket={ticket}
						copySuccess={copySuccess}
						transferProgress={transferProgress}
						isBroadcastMode={isBroadcastMode}
						activeConnectionCount={activeConnectionCount}
						pairedDevices={pairedDevices}
						isNodeReady={isNodeReady}
						isNodeStatusPending={isNodeStatusPending}
						pairedInviteStatus={pairedInviteStatus}
						onInvitePairedDevice={onInvitePairedDevice}
						onInviteNearbyDevice={onInviteNearbyDevice}
						onStartSharing={startSharing}
						onStopSharing={stopSharing}
						onCopyTicket={copyTicket}
						onSetBroadcast={setIsBroadcastMode}
					/>
				</div>
			)}

			{/* Fallback: Show debug info if no view matches */}
			{viewState !== 'IDLE' &&
				viewState !== 'SUCCESS' &&
				viewState !== 'SHARING' &&
				viewState !== 'TRANSPORTING' && (
					<div className="text-center p-4 border border-red-500">
						<p className="text-red-500 font-bold">
							Unexpected view state: {viewState}
						</p>
						<p className="text-sm">
							isSharing={String(isSharing)}, isTransporting=
							{String(isTransporting)}
						</p>
					</div>
				)}

			<AlertDialog open={alertDialog.isOpen} onOpenChange={closeAlert}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>{alertDialog.title}</AlertDialogTitle>
						<AlertDialogDescription>
							{alertDialog.description}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogClose
							onClick={closeAlert}
							render={
								<Button variant="secondary" size="sm">
									{t('common:cancel')}
								</Button>
							}
						/>
						<AlertDialogClose
							onClick={() => {
								stopSharing()
								closeAlert()
							}}
							render={
								<Button size="sm">
									{t('common:sender.stopSharing')}
									<StopCircleIcon />
								</Button>
							}
						/>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	)
}
