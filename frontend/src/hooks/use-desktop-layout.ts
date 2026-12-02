import { IS_MOBILE } from '@/lib/platform'
import { useIsMobile } from './use-mobile'

/**
 * The redesigned desktop shell (sidebar + two panes) needs room: phones and
 * narrow windows keep the single-column tabbed layout.
 */
export function useDesktopLayout() {
	const isNarrow = useIsMobile()
	return !IS_MOBILE && !isNarrow
}
