<script setup lang="ts">
import {fetchHeaderSectionInfo} from "@/services/agent";
import {computed, ref} from "vue";
import defaultBackground from './defaultBackground.jpg'
import dayjs from "dayjs";
import { onShow } from "@dcloudio/uni-app";

const emit = defineEmits<{
  (e: 'shareClick'): void
}>()


const headerSectionInfo = ref<Awaited<ReturnType<typeof fetchHeaderSectionInfo>>>({
    backgroundImage: ''
})
const {statusBarHeight} = uni.getWindowInfo()

const greetingMessageByTime = [
    {type: 'morning', timeRang: {start:'06:00', end: '12:00'}},
    {type: 'afternoon', timeRang: {start:'12:00', end: '18:00'}},
    {type: 'evening', timeRang: {start:'18:00', end: '22:00'}},
    {type: 'midnight', timeRang: {start:'22:00', end: '24:00'}},
    {type: 'midnight', timeRang: {start:'00:00', end: '06:00'}}
] as const
const greetingMessageType = computed(() => {
    return greetingMessageByTime.find(({timeRang}) => {
        const {start, end} = timeRang
        const getTimeInToday = (time: string) => {
            const [hour, minute] = time.split(":")
            return dayjs().startOf('day').hour(Number(hour)).minute(Number(minute))
        }
        return dayjs().isAfter(getTimeInToday(start)) && dayjs().isBefore(getTimeInToday(end))
    })!.type
})

onShow(async () => {
    const data = await fetchHeaderSectionInfo()
    headerSectionInfo.value = {
      backgroundImage: data.backgroundImage?.trim() || defaultBackground
    }
})

const toMyBusinessCard = async () => {
    await uni.navigateTo({url: `/packages/agent-side/account/my-business-card/index`})
}

const handleShareClick = () => {
  emit('shareClick')
}
</script>

<template>
    <view class="headSection" @click="toMyBusinessCard" :style="{paddingTop: statusBarHeight + 'px', backgroundImage: `url('${headerSectionInfo.backgroundImage}')`}">
        <view class="functionEntries">
            <navigator class="myWallet" url="/packages/agent-side/finance/my-wallet/index" @click.stop/>
            <navigator class="settings" url="/packages/agent-side/account/settings/index" @click.stop/>
            <view class="sharePost" @click.stop.prevent="handleShareClick"></view>
        </view>
        <view class="footer">
            <view :class="['greetingMessage', greetingMessageType]">
                <view class="content" />
            </view>
            <text class="pullDownTip">向下滑动查看我的名片</text>
        </view>
    </view>
</template>

<style scoped>
.headSection {
    width: 100%;
    height: 750rpx;
    box-sizing: border-box;
    padding-bottom: 60rpx;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: no-repeat center / cover, gray;
}

.functionEntries {
    padding: 8rpx 40rpx;
    display: flex;
    flex-direction: column;
    row-gap: 28rpx;
    margin-top: 13rpx;
    width: fit-content;
}

.myWallet::after,
.sharePost::after,
.settings::after {
    content: '';
    display: inline-block;
    width: 66rpx;
    height: 66rpx;
}

.myWallet::after {
    background: url("./myWallet.svg") no-repeat center / contain;
}

.sharePost::after {
    background: url("./sharePost.svg") no-repeat center / contain;
}

.settings::after {
    background: url("./settings.svg") no-repeat center / contain;
}

.footer {
    display: flex;
    flex-direction: column;
    row-gap: 46rpx;
}

.greetingMessage {
    margin: 0 auto;
    display: flex;
    column-gap: 12rpx;
}
.greetingMessage::before {
    content: '';
    display: inline-block;
    width: 48rpx;
    height: 48rpx;
    margin-top: 5rpx;
    background: url("./greeting.svg") no-repeat center / contain;
}
.content {
    display: flex;
    align-items: center;
    border-radius: 30rpx 30rpx 30rpx 0;
    background: rgba(6, 24, 37, 0.30);
    padding: 12rpx 20rpx;
    color: white;
    width: fit-content;
}
.content::before {
    content: '';
    height: 30rpx;
    background: no-repeat center / contain;
}
.greetingMessage.morning .content::before {
    width: 450rpx;
    height: 32rpx;
    background-image: url("./morning.png");
}
.greetingMessage.afternoon .content::before {
    width: 420rpx;
    height: 69rpx;
    background-image: url("./afternoon.png");
}
.greetingMessage.evening .content::before {
    width: 485rpx;
    height: 32rpx;
    background-image: url("./evening.png");
}
.greetingMessage.midnight .content::before {
    width: 423rpx;
    height: 70rpx;
    background-image: url("./midnight.png");
}
.pullDownTip {
    color: rgba(255, 255, 255, 0.40);
    font-size: 20rpx;
    line-height: 32rpx;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    column-gap: 4rpx;
    padding-right: 16rpx;
}

.pullDownTip::before {
    content: '';
    display: inline-block;
    width: 20rpx;
    height: 20rpx;
    background: url("./pullDown.svg") no-repeat center / contain;
}
</style>
