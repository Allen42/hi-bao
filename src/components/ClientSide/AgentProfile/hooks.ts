import {onMounted, reactive} from "vue";
import {fetchAgentProfileForAgentProducts, fetchAgentProfileForContactInformation} from "@/services/client";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {APIError} from "@/services/common";

export function useAgentProfileForContactInformation(agentId: string | null) {
    const agentProfile = reactive<Awaited<ReturnType<typeof fetchAgentProfileForContactInformation>>>({
        avatar: '', realName: '', isAlreadyRealNameAuthentication: false, practiceNumber: '',
        personalizedSignature: '', subordinateCompany: '', individualHonours: [], individualLabels: [], isVIP: false, userId: '',
        userType: 0, isProfessionalCertification: false
    })
    onMounted(wrapWithErrorMessage(async () => {
        if(!agentId) throw new APIError('缺少代理人ID')
        Object.assign(agentProfile, await fetchAgentProfileForContactInformation(agentId))
    }))
    return {agentProfile}
}

export function useAgentProfileForAgentProducts(agentId: string | null) {
    const agentProfile = reactive<Awaited<ReturnType<typeof fetchAgentProfileForAgentProducts>>>({
        avatar: '', realName: '', isAlreadyRealNameAuthentication: false, practiceNumber: '',
        personalizedSignature: '', subordinateCompany: '', individualHonours: [], individualLabels: [], isVIP: false, userId: '',
        userType: 0, isProfessionalCertification: false
    })
    onMounted(wrapWithErrorMessage(async () => {
        if(!agentId) throw new APIError('缺少代理人ID')
        Object.assign(agentProfile, await fetchAgentProfileForAgentProducts(agentId))
    }))
    return {agentProfile}
}