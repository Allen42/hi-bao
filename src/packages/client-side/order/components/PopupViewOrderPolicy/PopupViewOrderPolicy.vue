<script setup lang="ts">
import {ref} from "vue";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import PopupPanel from "@/components/ClientSide/PopupPanel/PopupPanel.vue";
import DocumentLink from "@/components/DocumentLink/DocumentLink.vue";
import {fetchOrderPolicyDetail} from "@/services/client";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {APIError} from "@/services/common";
const slideUp = ref<InstanceType<typeof SlideUp>>()

type PolicyDetailItem = Awaited<ReturnType<typeof fetchOrderPolicyDetail>>[number];
const orderPolicies = ref<PolicyDetailItem[]>([]);
const currentTab = ref(0);
const show = wrapWithErrorMessage(async (orderNumber: string | null) => {
    if(!orderNumber) throw new APIError('缺少订单号')
    orderPolicies.value = [];
    currentTab.value = 0;
    const policies = await fetchOrderPolicyDetail(orderNumber);
    orderPolicies.value = policies;
    await slideUp.value?.show()
})

const onTabChange = (index: number) => {
    if (index >= 0 && index < orderPolicies.value.length) {
        currentTab.value = index;
    }
};

defineExpose({show})
</script>

<template>
    <SlideUp ref="slideUp" :closable="false">
        <PopupPanel title="查看保单" @close="slideUp?.hide()">
            <view class="tab-container" v-if="orderPolicies.length > 1">
                <scroll-view class="tab-scroll-container" scroll-x :show-scrollbar="false">
                    <view class="tab-list">
                        <view
                            v-for="(_, index) in orderPolicies"
                            :key="index"
                            class="tab-item"
                            :class="{ 'tab-item-active': currentTab === index }"
                            @click="onTabChange(index)"
                        >
                            <text class="tab-text">保单 {{ index + 1 }}</text>
                        </view>
                    </view>
                </scroll-view>
                <view class="tab-indicator" :style="{ left: `calc(${currentTab * 140}rpx + (140rpx - 40rpx) / 2)` }"></view>
            </view>

            <view class="main">
                <view class="agent">
                    <text class="label">代理人</text>
                    <text>{{ orderPolicies[currentTab]?.agentName || '暂无'}}</text>
                </view>
                <view class="product">
                    <text class="label">产品名称</text>
                    <text>{{ orderPolicies[currentTab]?.productName || '暂无' }}</text>
                </view>
                <view class="policyNumber">
                    <text class="label">保单号</text>
                    <text>{{ orderPolicies[currentTab]?.policyNumber || '暂无'}}</text>
                </view>
                <view class="policyDocument">
                    <text class="label">保单文档</text>
                    <text class="uploadTime" v-if="orderPolicies[currentTab]?.isUploadedPolicyDocument">
                        {{ orderPolicies[currentTab]?.policyDocumentUploadTime }}
                    </text>
                    <text class="notUploaded" v-else>代理人暂未上传保单</text>
                </view>
                <view class="documents" v-if="orderPolicies[currentTab]?.isUploadedPolicyDocument">
                    <DocumentLink :src="document.documentUrl" v-for="(document, index) in orderPolicies[currentTab]?.policyDocuments" :key="index">
                        <view :class="['document', document.documentType]">
                            <view class="documentName">{{ document.documentName }}</view>
                        </view>
                    </DocumentLink>
                </view>
            </view>
        </PopupPanel>
    </SlideUp>
</template>

<style scoped>
.main {
    display: flex;
    flex-direction: column;
    padding-bottom: 40rpx;
}

.tab-container {
    position: relative;
    margin-bottom: 24rpx;
    box-sizing: border-box;
    background-color: #fff;
}

.tab-scroll-container {
    white-space: nowrap;
    padding-bottom: 8rpx;
    height: 64rpx;
}

.tab-list {
    display: inline-flex;
    position: relative;
    z-index: 0;
}

.tab-item {
    width: 140rpx;
    text-align: center;
    padding: 16rpx 0;
    box-sizing: border-box;
    cursor: pointer;
    position: relative;
    z-index: 1;
    transition: color 0.3s;
}

.tab-text {
    font-size: 32rpx;
    line-height: 44rpx;
    color: rgba(6, 24, 37, 0.4);
    white-space: nowrap;
}

.tab-item-active .tab-text {
    color: rgba(6, 20, 37, 0.80);
    font-weight: bold;
}

.tab-indicator {
    position: absolute;
    border-radius: 12rpx;
    bottom: -3rpx;
    height: 6rpx;
    width: 40rpx;
    background-color: #06C6D6;
    transition: left 0.3s, width 0.3s;
    z-index: 0;
}

.agent,
.product,
.policyNumber,
.policyDocument {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 92rpx;
    padding: 0 40rpx;
    box-sizing: border-box;
    font-size: 28rpx;
    line-height: 44rpx;
}
.label {
    flex-shrink: 0;
    margin-right: 24rpx;
}
.agent:after,
.product:after,
.policyNumber:after {
    content: '';
    display: block;
    position: absolute;
    left: 40rpx;
    right: 40rpx;
    bottom: 0;
    z-index: 1;
    height: 1rpx;
    background: rgba(6, 26, 37, 0.10);
}
.notUploaded {
    display: flex;
    align-items: center;
}
.notUploaded:before {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    margin-right: 8rpx;
    background: url("warning.svg") no-repeat center / contain;
}
.uploadTime {
    color: rgba(6, 24, 37, 0.40);
    font-size: 24rpx;
    line-height: 36rpx;
}
.documents {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    padding: 0 40rpx 24rpx 40rpx;
    box-sizing: border-box;
}
.document {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 100rpx;
    padding: 0 24rpx;
    box-sizing: border-box;
    border-radius: 12rpx;
    background: rgba(157, 185, 201, 0.15);
}
.document:before {
    content: '';
    display: none;
    flex-shrink: 0;
    width: 52rpx;
    height: 52rpx;
    margin-right: 8rpx;
    background: no-repeat center / contain;
}
.document.docx:before {
    display: inline-block;
    background-image: url("doc.svg");
}
.document.pdf:before {
    display: inline-block;
    background-image: url("pdf.svg");
}
.document:after {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 36rpx;
    margin-left: 16rpx;
    background: url("download.svg") no-repeat center / contain;
}
.documentName{
    flex: 1;
    font-size: 28rpx;
    line-height: 44rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
</style>
