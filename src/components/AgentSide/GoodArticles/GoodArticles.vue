<script setup lang="ts">
import type {
    useGoodArticlesForLatestArticles,
    useGoodArticlesForRecommendArticles
} from "@/components/AgentSide/GoodArticles/hooks";
import Panel from "@/components/Tabs/Panel.vue";
import ArticleItem from "@/components/AgentSide/ArticleItem/ArticleItem.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";

const props = defineProps<{
    goodArticles: ReturnType<typeof useGoodArticlesForLatestArticles | typeof useGoodArticlesForRecommendArticles>
    panelLabel: string
    defaultActive?: boolean
}>()

const onShow = wrapWithErrorMessage(async () => {
    await props.goodArticles.updateArticles()
})

const onLoadMore = wrapWithErrorMessage(async () => {
    await props.goodArticles.loadMoreArticles()
})
</script>

<template>
    <Panel :label="panelLabel" :defaultActive="defaultActive" @show="onShow()">
        <scroll-view class="scrollView" scroll-y @scrolltolower="onLoadMore">
            <view class="articles">
                <ArticleItem v-for="(article, index) in goodArticles.articlesInfo.articles" :key="index" :article="article" />
            </view>
        </scroll-view>
    </Panel>
</template>

<style scoped>
.scrollView {
    height: 100%;
    overflow: hidden;
}

.articles {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    box-sizing: border-box;
}
</style>