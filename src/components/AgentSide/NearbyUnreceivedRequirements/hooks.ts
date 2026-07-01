import {onHide, onShow} from "@dcloudio/uni-app";
import {fetchNearbyUnreceivedRequirements} from "@/services/agent";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
export function useNearbyUnreceivedRequirementsCountDecorationTabBar() {
    const startPolling = async () => {
        let stopPolling = false
        onHide(() => stopPolling = true)
        while (!stopPolling) {
            try {
                const {requirements, isRadarOn} = await fetchNearbyUnreceivedRequirements()
                const nearbyUnreceivedRequirementsCount = requirements.length
                if(nearbyUnreceivedRequirementsCount === 0 || !isRadarOn) await uni.removeTabBarBadge({index: 1})
                else await uni.setTabBarBadge({index: 1, text: String(nearbyUnreceivedRequirementsCount)})
            } catch {stopPolling = true}
            await new Promise(resolve => setTimeout(resolve, 4000))
        }
    }
    onShow(wrapWithErrorMessage(startPolling))
}
