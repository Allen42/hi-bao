<script setup lang="ts">
import { ref } from 'vue'
import NavigationBar from '@/components/NavigationBar/NavigationBar.vue'
import ClientEvaluation from "@/components/ClientSide/ClientEvaluation/ClientEvaluation.vue"
import AgentProfile from "@/components/ClientSide/AgentProfile/AgentProfile.vue"
import TopThreeProducts from "@/components/ClientSide/TopThreeProducts/TopThreeProducts.vue"
import AgentTagsAndHonours from "@/components/ClientSide/AgentTagsAndHonours/AgentTagsAndHonours.vue"
import PopupShareBusinessCard from "@/components/ClientSide/PopupShareBusinessCard/PopupShareBusinessCard.vue"
import PopupEvaluationDetail from "@/components/ClientSide/PopupEvaluationDetail/PopupEvaluationDetail.vue"
import EvaluationDetail from "@/components/ClientSide/EvaluationDetail/EvaluationDetail.vue"
import StyledButton from "@/components/StyledButton/StyledButton.vue"
import { wrapWithErrorMessage } from "@/components/ErrorMessage"
import { APIError } from "@/services/common"
import qs from "qs"
import { useAgentProfileForContactInformation } from "@/components/ClientSide/AgentProfile/hooks"
import { onLoad } from "@dcloudio/uni-app"

const popupShareBusinessCard = ref<InstanceType<typeof PopupShareBusinessCard>>()
const popupEvaluationDetail = ref<InstanceType<typeof PopupEvaluationDetail>>()
const agentId = ref('')
const agentProfile = ref<any>(null)

onLoad(async (options) => {
    if (options?.scene) {
        const shareUid = decodeURIComponent(options.scene).split(';')[0]
        agentId.value = String(shareUid.split(':')[1] || '')
    } else {
        agentId.value = options?.agentId || ''
    }

    if (agentId.value) {
        await fetchAgentProfile(agentId.value)
    }
})

const fetchAgentProfile = wrapWithErrorMessage(async (id: string) => {
    const { agentProfile: profile } = useAgentProfileForContactInformation(id)
    agentProfile.value = profile
})

const showEvaluationDetail = wrapWithErrorMessage(async () => {
    if (!agentId.value) throw new APIError('找不到该代理人ID')
    await popupEvaluationDetail.value?.show(agentId.value)
})
</script>

<template>
    <view class="contactInformation">
        <NavigationBar>专家资料</NavigationBar>
        <scroll-view class="scrollView" scroll-y>
            <view class="main" v-if="agentProfile">
                <AgentProfile :profile="agentProfile"/>
                <AgentTagsAndHonours :agentId="agentId"/>
                <ClientEvaluation :agentId="agentId" @onEvaluationClick="showEvaluationDetail"/>
                <TopThreeProducts :agentId="agentId"/>
                <EvaluationDetail :agentId="agentId"/>
            </view>
        </scroll-view>
        <view class="footer">
            <StyledButton class="share" size="large" block shape="round" @click="popupShareBusinessCard?.show()">分享</StyledButton>
            <navigator
                class="contact"
                :url="`/packages/client-side/session/conversation-window/index?${qs.stringify({userId: agentProfile?.userId})}`"
                :disabled="!agentProfile?.userId"
            >
                <StyledButton type="intense" block size="large" shape="round">咨询保险计划</StyledButton>
            </navigator>
        </view>
    </view>
    <PopupShareBusinessCard ref="popupShareBusinessCard"/>
    <PopupEvaluationDetail ref="popupEvaluationDetail"/>
</template>

<style scoped>
.contactInformation {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: linear-gradient(180deg, #FFF 0%, #F7F8FB 100%);
    overflow: hidden;
}
.scrollView {
    flex: 1;
    overflow: hidden;
}
.main {
    height: fit-content;
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    padding: 24rpx 0;
    box-sizing: border-box;
}
.footer {
    padding: 24rpx 32rpx calc(env(safe-area-inset-bottom) + 24rpx) 32rpx;
    display: flex;
    column-gap: 24rpx;
    background-color: #fff;
}
.share.share :deep(button) {
    width: 267rpx;
    font-weight: normal;
}
.contact {
    flex: 1;
}
</style>
