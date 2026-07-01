<script setup lang="ts">
import {
    type useGoodArticlesForLatestArticles,
    useGoodArticlesForRecommendArticles
} from "@/components/AgentSide/GoodArticles/hooks";
import qs from 'qs'
import {inject} from "vue";
import {providerKey} from "@/pages/agent-side/home/keyts";
import shareBackGround from './shareBackGround.png'

const props = defineProps<{
    article: ReturnType<typeof useGoodArticlesForLatestArticles | typeof useGoodArticlesForRecommendArticles>['articlesInfo']['articles'][number]
}>()

const toArticleDetail = async () => {
    const { article } = props
    await uni.navigateTo({url: `/packages/agent-side/order/good-articles-detail/index?${qs.stringify({articleLink: article.articleLink})}`})
}

const shareManager = inject(providerKey)
const shareProduct = () => {
    const { articleTitle, articleLink, articleDescription} = props.article
    shareManager?.setShareInfo({
        title: articleTitle,
        path: `/packages/common/skip-blank-page/index?${qs.stringify({
            path: `/packages/client-side/order/good-articles-detail/index?${qs.stringify({articleLink})}`
        })}`,
        desc: articleDescription,
        imageUrl: shareBackGround
    })
}
</script>

<template>
    <view class="articleItem" @click="toArticleDetail">
        <view class="main">
            <view class="content">
                <text class="articleTitle">{{article.articleTitle}}</text>
                <text class="articleDescription">{{article.articleDescription}}</text>
            </view>
            <image class="articleCover" :src="article.articleCover" />
        </view>
        <view class="footer">
            <text class="publishDate">发布时间：{{article.publishDate}}</text>
            <view @click.stop>
                <button class="shareArticle" open-type="share" @click="shareProduct">一键分享</button>
            </view>
        </view>
    </view>
</template>

<style scoped>
.articleItem {
    display: flex;
    flex-direction: column;
    padding: 24rpx;
    margin: 0 24rpx;
    border-radius: 20rpx;
    row-gap: 16rpx;
    background: white;
}

.articleCover {
    border-radius: 20rpx;
    width: 160rpx;
    height: 160rpx;
    background: lightgray;
}

.content {
    display: flex;
    flex-direction: column;
    row-gap: 12rpx;
    font-size: 24rpx;
    color: rgba(6, 24, 37, 0.40);
    flex: 1;
}

.main {
    display: flex;
    justify-content: space-between;
    column-gap: 20rpx;
}

.articleTitle {
    color: rgba(6, 20, 37, 0.80);
    font-size: 32rpx;
    line-height: 48rpx;
}

.articleDescription {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
    word-break: break-word;
    line-height: 36rpx;
}

.footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.publishDate {
    font-size: 24rpx;
    color: rgba(6, 24, 37, 0.40);
}

.shareArticle {
    font-size: 24rpx;
    color: #06C6D6;
    padding: 8rpx 16rpx;
    border-radius: 12rpx;
    background-color: rgba(6, 198, 214, 0.15);
}
</style>