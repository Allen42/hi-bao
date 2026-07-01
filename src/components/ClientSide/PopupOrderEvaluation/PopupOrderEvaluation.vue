<script setup lang="ts">
import {computed, reactive, watch, ref} from "vue";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import PopupPanel from "@/components/ClientSide/PopupPanel/PopupPanel.vue";
import {type fetchOrderDetail, publishOrderEvaluation} from "@/services/client";
import StarRating from "@/components/StarRating/StarRating.vue";
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import greatSatisfaction from './greatSatisfaction.svg'
import satisfaction from './satisfaction.svg'
import ordinary from './ordinary.svg'
import dissatisfy from './dissatisfy.svg'
import deepDissatisfaction from './deepDissatisfaction.svg'
import {debounce} from "@/services/common";
import StyledCheckbox from "@/components/StyledCheckbox/StyledCheckbox.vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
type OrderEvaluation = Partial<Pick<Awaited<ReturnType<typeof fetchOrderDetail>>,
    'evaluationScore' | 'evaluationContent' | 'evaluationTime' | 'orderNumber' | 'isAnonymity'
>>

const slideUp = ref<InstanceType<typeof SlideUp>>()
const orderEvaluation = reactive<OrderEvaluation>({})
const score = ref<number>()
const isAnonymity = ref(false)
const content = ref('')

const scoreToEmojiMap = [
    {range: [4, 5], text: '非常满意', emoji: greatSatisfaction},
    {range: [3, 4], text: '满意', emoji: satisfaction},
    {range: [2, 3], text: '一般', emoji: ordinary},
    {range: [1, 2], text: '不满', emoji: dissatisfy},
    {range: [-1, 1], text: '非常不满', emoji: deepDissatisfaction}
] as const
const permission = computed(() => {
    return typeof score.value === 'number'
})
const emojiInfo = computed(() => {
    return scoreToEmojiMap.find(({range}) => {
        if (!permission) return false
        return score.value! > range[0] && score.value! <= range[1]
    }) || null
})
const isScored = ref(false)

const changeModel = debounce(() => {
    if(permission.value) isScored.value = true
}, {intervalInMilliseconds: 1000})
watch(score, changeModel)

const show = (order: OrderEvaluation) => {
    const {evaluationScore, evaluationContent} = order
    Object.assign(orderEvaluation, order)
    content.value = evaluationContent || ''
    score.value = evaluationScore || undefined
    isScored.value = permission.value
    isAnonymity.value = Boolean(order.isAnonymity)
    return slideUp.value?.show<boolean>()
}

const publish = wrapWithErrorMessage(async () => {
    await publishOrderEvaluation({
        score: score.value || 0,
        content: content.value,
        isAnonymity: isAnonymity.value,
        orderNumber: orderEvaluation.orderNumber!
    })
    slideUp.value?.hide(true)
})
defineExpose({show})
</script>

<template>
    <SlideUp ref="slideUp" :closable="false">
        <PopupPanel title="评价" @close="slideUp?.hide()">
            <template #aside>
                <text class="close" @click="slideUp?.hide()">暂不</text>
            </template>
            <view class="main">
                <view class="separateScore" v-if="!isScored">
                    <text class="invitation">请为我的服务打分</text>
                    <StarRating v-model="score" />
                    <view class="emojiInfoWrapper">
                        <view class="emojiInfo" v-show="emojiInfo">
                            <image class="emoji" :src="emojiInfo?.emoji"></image>
                            {{ emojiInfo?.text }}
                        </view>
                    </view>
                </view>
                <view class="evaluation" v-else>
                    <view class="score">
                        <text class="scoreTips">您已打分</text>
                        <StarRating v-model="score" />
                    </view>
                    <textarea class="content" auto-height maxlength="-1" disable-default-padding :show-confirm-bar="false"
                              cursor-spacing="20" confirm-type="done" v-model="content" />
                    <view class="footer">
                        <StyledCheckbox v-model="isAnonymity">匿名</StyledCheckbox>
                        <StyledButton class="publish" @click="publish"
                            block type="primary" :disabled="!permission"
                        >发布评价</StyledButton>
                    </view>
                </view>
            </view>
        </PopupPanel>
    </SlideUp>
</template>

<style scoped>
.close {
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
}
.main {
    padding: 32rpx 40rpx 72rpx 40rpx;
    box-sizing: border-box;
}
.separateScore {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 24rpx;
}
.invitation{
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
    line-height: 44rpx;
}
.emojiInfoWrapper {
    height: 45rpx;
}
.emojiInfo {
    display: flex;
    align-items: center;
    color: #F4992E;
    font-size: 28rpx;
    line-height: 44rpx;
}
.emoji {
    width: 42rpx;
    height: 42rpx;
    margin-right: 8rpx;
}
.evaluation {
    display: flex;
    flex-direction: column;
    align-items: center;
    row-gap: 24rpx;
}
.score {
    display: flex;
    align-items: center;
    column-gap: 24rpx;
    width: 100%;
}
.scoreTips {
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
}
.content {
    width: 100%;
    padding: 24rpx;
    box-sizing: border-box;
    font-size: 28rpx;
    color: rgba(6, 20, 37, 0.80);
    line-height: 44rpx;
    min-height: 240rpx;
    border-radius: 12rpx;
    background: #F6F7FA;
}
.footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
}
.publish {
    display: block;
    width: 240rpx;
    height: 80rpx;
}
</style>
