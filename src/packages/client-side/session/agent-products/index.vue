<script setup lang="ts">
import AgentProfile from "@/components/ClientSide/AgentProfile/AgentProfile.vue";
import AgentRecommendProducts from "@/components/ClientSide/AgentRecommendProducts/AgentRecommendProducts.vue";
import AgentAllProducts from "@/components/ClientSide/AgentAllProducts/AgentAllProducts.vue";
import NavigationBar from '@/components/NavigationBar/NavigationBar.vue'
import {useAgentProfileForAgentProducts} from "@/components/ClientSide/AgentProfile/hooks";

const props = defineProps<{
    agentId: string | null
}>()

const {agentProfile} = useAgentProfileForAgentProducts(props.agentId)
</script>

<template>
    <view class="agentProducts">
        <NavigationBar>专家资料</NavigationBar>
        <scroll-view class="scrollView" scroll-y enable-back-to-top>
            <view class="main" v-if="agentId">
                <AgentProfile :profile="agentProfile"/>
                <AgentRecommendProducts :agentId="agentId" />
                <AgentAllProducts :agentId="agentId"/>
            </view>
        </scroll-view>
    </view>
</template>

<style scoped>
.agentProducts {
    height: 100%;
    background: linear-gradient(180deg, #E6F8FF 0%, #EFF3FD 100%);
    display: flex;
    flex-direction: column;
}

.scrollView {
    flex: 1;
    overflow: hidden;
}

.main {
    height: fit-content;
    display: flex;
    flex-direction: column;
    row-gap: 24rpx;
    padding: 24rpx 0 calc(env(safe-area-inset-bottom) + 24rpx);
}
</style>