<script setup lang="ts">
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import ContactTheOfficial from "@/components/ContactTheOfficial/ContactTheOfficial.vue";
import {
    useGoodArticlesForLatestArticles,
    useGoodArticlesForRecommendArticles
} from "@/components/AgentSide/GoodArticles/hooks";
import Tabs from "@/components/Tabs/Tabs.vue";
import GoodArticles from "@/components/AgentSide/GoodArticles/GoodArticles.vue";
import {onShareAppMessage} from "@dcloudio/uni-app";
import {wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import {provide, reactive} from "vue";
import {providerKey, type ShareInfo} from "@/pages/agent-side/home/keyts";
import type {UnwrapInjectionKey} from "@/types/common";
const latestArticles = useGoodArticlesForLatestArticles()
const recommendedArticles = useGoodArticlesForRecommendArticles()


const shareInfo = reactive<ShareInfo>({
    subtitle: '苔花伴',
    title: '不是你在找客户，是客户在找你',
    desc: '',
    imageUrl: '',
    path: '/pages/agent-side/home/index'
})

const setShareInfo: UnwrapInjectionKey<typeof providerKey>['setShareInfo'] = (content) => Object.assign(shareInfo, content)
provide(providerKey, {setShareInfo})

onShareAppMessage(wrapWithLoadingPrompt(async () => {
    await new Promise(resolve => setTimeout(resolve, 500))
    return shareInfo
}))
</script>

<template>
    <view class="goodArticlesForWinTheCustomer">
        <NavigationBar>获客好文</NavigationBar>
        <scroll-view class="scrollView" scroll-y>
            <view class="main">
                <view class="header">
                    <text class="title">获客好文</text>
                    <text class="summary">获客好文，实时分享，助你轻松赢得客户青睐</text>
                </view>
                <view class="wrapper">
                    <view class="content">
                        <!-- TODO:缺公共tabs组件及吸顶时添加背景色-->
                        <Tabs class="tabs" scrollable>
                            <GoodArticles :goodArticles="latestArticles" panelLabel="最新好文" defaultActive/>
                            <GoodArticles :goodArticles="recommendedArticles" panelLabel="运营推荐"/>
                        </Tabs>
                    </view>
                    <view class="footer">
                        <ContactTheOfficial />
                    </view>
                </view>
            </view>
        </scroll-view>
    </view>
</template>

<style scoped>
.goodArticlesForWinTheCustomer {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
    background: url("./background.png") no-repeat center top / 100% auto;
}

.scrollView {
    flex: 1;
    overflow: hidden;
}

.header {
    display: flex;
    padding: 30rpx 0 42rpx 36rpx;
    flex-direction: column;
    row-gap: 16rpx;
    position: relative;
    overflow: visible;
}

.main {
    height: 100%;
    overflow: auto;
}

.title {
    font-size: 48rpx;
    font-weight: 700;
    position: relative;
    z-index: 1;
    width: fit-content;
}

.title::after {
    content: '';
    display: inline-block;
    width: 126rpx;
    height: 43rpx;
    background: url("./titleUnderline.svg") no-repeat center / contain;
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translate(-50%, 50%);
    z-index: -1;
}

.summary {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    display: inline-block;
    max-width: 60%;
    line-height: 44rpx;
    z-index: 1;
}

.wrapper {
    height: inherit;
    display: flex;
    flex-direction: column;
    position: sticky;
    top: 0;
}

.content {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background: linear-gradient(180deg, rgba(246, 247, 250, 0.65) 0%, #F6F7FA 100%);
    border-radius: 32rpx 32rpx 0 0;
    box-shadow: 0 10rpx 14rpx 0 rgba(255, 255, 255, 0.50) inset;
    backdrop-filter: blur(5rpx);
    row-gap: 24rpx;
}

.footer {
    background-color: #F6F7FA;
}
</style>