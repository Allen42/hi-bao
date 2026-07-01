<script setup lang="ts">
import VisitorDataItem from "@/packages/agent-side/account/components/VisitorDataItem/VisitorDataItem.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {fetchWeeklyVisitorData} from "@/services/agent";
import {reactive, ref} from "vue";
import Panel from "@/components/Tabs/Panel.vue";

defineOptions({options: {virtualHost: true}})

const currentPage = ref(1)
const visitorData = reactive<Awaited<ReturnType<typeof fetchWeeklyVisitorData>>>({
    visitors: [],
    totalCount: 0
})

const loadMoreVisitorData = wrapWithErrorMessage(async () => {
    if(visitorData.visitors.length >= visitorData.totalCount) return
    const {visitors} = await fetchWeeklyVisitorData({currentPage: currentPage.value + 1, pageSize: 20})
    currentPage.value += 1
    Object.assign(visitorData, {visitors: [...visitorData.visitors, ...visitors]})
})

const updateVisitorData = async () => {
    if(visitorData.visitors.length === 0) Object.assign(visitorData, await fetchWeeklyVisitorData({ currentPage: 1, pageSize: 20}))
}
</script>

<template>
    <Panel class="panel" label="近7日访客人数" @show="updateVisitorData">
        <scroll-view class="scrollView" scroll-y enable-back-to-top @scrolltolower="loadMoreVisitorData">
            <view class="visitorData">
                <VisitorDataItem
                    v-for="(visitor, index) in visitorData.visitors"
                    :key="index" :visitorData="visitor" :noBorder="index === visitorData.visitors.length - 1"/>
            </view>
        </scroll-view>
    </Panel>
</template>

<style scoped>
.scrollView {
    height: 100%;
    overflow: hidden;
}
.visitorData {
    padding-bottom: env(safe-area-inset-bottom);
}
</style>