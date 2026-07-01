<script setup lang="ts">
import {getCurrentInstance, onMounted, reactive, ref} from "vue";
import {fetchPolicyDetail} from "@/services/client";
import PolicySummary from "@/components/ClientSide/PolicySummary/PolicySummary.vue";
import PopupDeletePolicy from "@/components/ClientSide/PopupDeletePolicy/PopupDeletePolicy.vue";
import PopupModificationTheInsured from "@/components/ClientSide/PopupModificationTheInsured/PopupModificationTheInsured.vue";
import NavigationBar from '@/components/NavigationBar/NavigationBar.vue'
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import ContactTheOfficial from "@/components/ContactTheOfficial/ContactTheOfficial.vue";
import {APIError} from "@/services/common";
const policy = reactive<Partial<Awaited<ReturnType<typeof fetchPolicyDetail>>>>({})

const props = defineProps<{
    policyId: string | null
}>()
const instance = getCurrentInstance()?.proxy as any as {getOpenerEventChannel(): UniNamespace.EventChannel}
const eventChannel = instance.getOpenerEventChannel()
const popupDeletePolicy = ref<InstanceType<typeof PopupDeletePolicy>>()
const popupModificationTheInsured = ref<InstanceType<typeof PopupModificationTheInsured>>()

const modifyTheInsured = wrapWithErrorMessage(async () => {
    if(!policy.policyId) throw new APIError('缺少保单ID')
    const confirm = await popupModificationTheInsured.value?.show(policy.policyId)
    if(!confirm) return
    await updatePolicyDetail()
    eventChannel.emit('modifyTheInsured')
})
const onDeletePolicy = wrapWithErrorMessage(async () => {
    if(!policy.policyId) throw new APIError('缺少保单ID')
    const confirm = await popupDeletePolicy.value?.show(policy.policyId)
    if(!confirm) return
    await uni.navigateBack()
    eventChannel.emit('deletePolicy')
})
const onModifyComplete = async () => {
    await updatePolicyDetail()
    eventChannel.emit('modifyPolicy')
}
onMounted(wrapWithErrorMessage(async () => {
    await updatePolicyDetail()
}))
const updatePolicyDetail = async () => {
    const policyId = props?.policyId;
    if(!policyId) throw new APIError('缺少保单号')
    Object.assign(policy, await fetchPolicyDetail({policyId: policyId}))
}
</script>

<template>
    <view class="policyDetail" v-if="policy.policyId">
        <NavigationBar>保单详情</NavigationBar>
        <scroll-view class="scrollView">
            <view class="main">
                <PolicySummary :policy="policy" @modifyComplete="onModifyComplete"/>
                <view class="theInsuredRelation">
                    <text class="label">被保险人</text>
                    <view class="value" @click="modifyTheInsured">
                        <text class="theInsured">{{policy.theInsured}}</text>
                        <text class="relation">{{`(${policy.relation})`}}</text>
                    </view>
                </view>
                <view class="insuranceSource">
                    <text class="label">来源</text>
                    <text class="value">自行录入</text>
                </view>
                <!-- TODO：该内容当保单来源是与代理人沟通生成时展示，与上面状态互斥，目前暂无相关功能，先隐藏-->
                <view class="status hidden">
                    <text>来源</text>
                    <view class="value">
                        <text>成交</text>
                        <navigator class="contactAgent">联系代理人</navigator>
                    </view>
                </view>
                <view class="footer">
                    <StyledButton class="deletePolicy" type="text" @click="onDeletePolicy">
                        删除保单
                    </StyledButton>
                </view>
            </view>
        </scroll-view>
        <ContactTheOfficial />
    </view>
    <PopupDeletePolicy ref="popupDeletePolicy" />
    <PopupModificationTheInsured ref="popupModificationTheInsured" />
</template>

<style scoped>
.policyDetail {
    height: 100%;
    background-color: #F6F7FA;
    display: flex;
    flex-direction: column;
    padding-bottom: env(safe-area-inset-bottom);
    box-sizing: border-box;
}
.scrollView {
    flex: 1;
    overflow: hidden;
}
.main {
    height: 100%;
    padding: 0 24rpx;
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
}
.theInsuredRelation,
.insuranceSource,
.status {
    width: 100%;
    height: 108rpx;
    padding: 0 24rpx;
    background-color: #fff;
    box-sizing: border-box;
    border-radius: 20rpx;
}
.theInsuredRelation {
    display: flex;
    align-items: center;
    justify-content: space-between;
}
.theInsuredRelation .label{
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
}
.theInsuredRelation .value {
    display: flex;
    align-items: center;
    column-gap: 12rpx;
}
.theInsuredRelation .value::after {
    content: '';
    display: block;
    width: 32rpx;
    height: 32rpx;
    background: url("./theInsuredRelation.svg") no-repeat center / contain;
}
.theInsured {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
}
.relation {
    color: #1C8AD9;
    font-size: 32rpx;
    line-height: 48rpx;
}

.insuranceSource {
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
}
.status {
    display: flex;
    align-items: center;
    justify-content: space-between;
}
.status.hidden {
    display: none;
}
.status .value {
    display: flex;
    align-items: center;
    column-gap: 24rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
}
.contactAgent {
    padding: 0 16rpx;
    border-radius: 12rpx;
    background-color: rgba(157, 185, 201, 0.15);
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
    display: flex;
    align-items: center;
    column-gap: 4rpx;
    height: 52rpx;
}
.contactAgent::before {
    content: '';
    display: inline-block;
    width: 28rpx;
    height: 28rpx;
    background: url("./contactAgent.svg") no-repeat center / contain;
}
.footer {
    display: flex;
    justify-content: center;
    margin-top: 84rpx;
}
.deletePolicy.deletePolicy :deep(button) {
    color: #F84F52;
    background-color: rgba(248, 79, 82, 0.15);
    border-radius: 200rpx;
    width: 240rpx;
    height: 80rpx;
}
</style>
