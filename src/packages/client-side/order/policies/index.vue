<script setup lang="ts">
import {onMounted, reactive, ref} from "vue";
import {fetchPoliciesInfoFilterByRelation} from "@/services/client";
import Tabs from "@/components/Tabs/Tabs.vue";
import PolicyItem from "@/components/ClientSide/PolicyItem/PolicyItem.vue";
import NavigationBar from '@/components/NavigationBar/NavigationBar.vue'
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import Panel from "@/components/Tabs/Panel.vue";
import EmptyData from "@/components/EmptyData/EmptyData.vue";
import PopupAddPolicy from "@/components/ClientSide/PopupAddPolicy/PopupAddPolicy.vue";

const popupAddPolicy = ref<InstanceType<typeof PopupAddPolicy>>()
const policiesInfoFilterByRelation = reactive<Awaited<ReturnType<typeof fetchPoliciesInfoFilterByRelation>>>([])

const onFetchPoliciesInfoFilterByRelation = wrapWithErrorMessage(async () => {
    policiesInfoFilterByRelation.splice(0, Infinity, ...await fetchPoliciesInfoFilterByRelation())
})

onMounted(onFetchPoliciesInfoFilterByRelation)
</script>

<template>
    <view class="policies">
        <NavigationBar>保单</NavigationBar>
        <view class="main">
            <Tabs scrollable border>
                <Panel v-for="(policiesFilterByRelation, index) in policiesInfoFilterByRelation" :key="index"
                       :label="policiesFilterByRelation.title" :defaultActive="policiesFilterByRelation.defaultActive">
                    <view class="wrapper">
                        <button class="addPolicy" @click="popupAddPolicy?.show()">添加保单</button>
                        <scroll-view class="scrollView" scroll-y>
                            <view class="content" v-if="policiesFilterByRelation.policies.length > 0">
                                <PolicyItem
                                    v-for="policy in policiesFilterByRelation.policies" :policy="policy" :key="policy.policyId"
                                    @modifyPolicyContent="onFetchPoliciesInfoFilterByRelation"
                                />
                            </view>
                            <EmptyData background-type="grey" v-if="policiesFilterByRelation.isEmpty" />
                        </scroll-view>
                    </view>
                </Panel>
            </Tabs>
        </view>
        <PopupAddPolicy ref="popupAddPolicy"/>
    </view>
</template>

<style scoped>
.policies {
    height: 100%;
    display: flex;
    flex-direction: column;
    background-color: #F6F7FA;
}
.main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}
.wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
}
.addPolicy {
    display: flex;
    justify-content: center;
    align-items: center;
    column-gap: 20rpx;
    height: 118rpx;
    background-color: #fff;
    border-radius: 20rpx;
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
    border: 3rpx dashed rgba(6, 24, 37, 0.40);
    margin: 24rpx;
    box-sizing: border-box;
}
.addPolicy::before {
    content: '';
    display: inline-block;
    width: 44rpx;
    height: 44rpx;
    background: url("./addPolicy.svg") no-repeat center / contain;
}
.scrollView {
    flex: 1;
    overflow: hidden;
}
.content {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    padding-bottom: calc(env(safe-area-inset-bottom) + 16rpx);
    box-sizing: border-box;
}
</style>
