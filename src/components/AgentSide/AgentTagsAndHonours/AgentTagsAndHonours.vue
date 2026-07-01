<script setup lang="ts">
import {onMounted, reactive} from "vue";
import {fetchAgentProfile} from "@/services/agent";
import {wrapWithErrorMessage} from "../../ErrorMessage";

const profile = reactive<Partial<Pick<Awaited<ReturnType<typeof fetchAgentProfile>>, 'individualLabels' | 'personalizedSignature' | 'individualHonours'>>>({})

onMounted(wrapWithErrorMessage(async () => {
    Object.assign(profile, await fetchAgentProfile())
}))
</script>

<template>
    <view class="agentTagsAndHonours">
        <view class="individualLabels">
            <text class="title">#个人标签</text>
            <view class="content">
                <text v-if="profile.individualLabels && profile.individualLabels.length > 0" class="individualLabel" v-for="(individualLabel, index) in profile.individualLabels" :key="index">{{individualLabel}}</text>
                <text class="isEmpty">暂无</text>
            </view>
        </view>
        <view class="personalizedSignature">{{profile.personalizedSignature}}</view>
        <view class="individualHonours">
            <text class="title">荣誉</text>
            <view class="individualHonourItem" v-for="({individualHonour, serialNumber}, index) in profile.individualHonours" :key="index">
                <text class="serialNumber">{{ serialNumber }}</text>
                <text class="individualHonour">{{ individualHonour }}</text>
            </view>
        </view>
    </view>
</template>

<style scoped>
.agentTagsAndHonours {
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    padding: 0 24rpx;
}

.individualLabels {
    width: 100%;
    display: flex;
    align-items: flex-start;
    column-gap: 16rpx;
}

.individualLabels .title {
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
    width: 124rpx;
    text-align: center;
}

.individualLabels .content {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8rpx;
    flex: 1;
}

.individualLabel {
    padding: 0 12rpx;
    color: #4688B8;
    background: #DDF1FF;
    font-size: 24rpx;
    line-height: 36rpx;
    border-radius: 12rpx;
}

.personalizedSignature {
    width: 100%;
    display: flex;
    column-gap: 6rpx;
    background-color: #fff;
    border: 1rpx solid #fff;
    border-radius: 20rpx;
    padding: 20rpx 20rpx 20rpx 6rpx;
    box-sizing: border-box;
    color: rgba(6, 24, 37, 0.60);
    font-size: 24rpx;
    line-height: 36rpx;
}

.personalizedSignature::before {
    content: '';
    display: inline-block;
    width: 36rpx;
    height: 28rpx;
    background: url("personalizedSignature.svg") no-repeat center / contain;
}

.individualHonours {
    width: 100%;
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    padding: 24rpx;
    box-sizing: border-box;
    min-height: 250rpx;
    background: url("individualHonoursBackground.png") no-repeat top center / cover;
}

.individualHonours .title {
    color: #B89149;
    font-size: 32rpx;
    font-weight: bold;
    line-height: 48rpx;
    display: flex;
    align-items: center;
    column-gap: 4rpx;
}

.individualHonours .title::before,
.individualHonours .title::after {
    content: '';
    display: inline-block;
    width: 18rpx;
    height: 26rpx;
}

.individualHonours .title::before {
    background: url("beforeIndividualHonoursTitleIcon.svg") no-repeat center / contain;
}

.individualHonours .title::after {
    background: url("afterIndividualHonoursTitleIcon.svg") no-repeat center / contain;
}

.individualHonourItem {
    display: block;
}

.serialNumber {
    color: rgba(184, 145, 73, 0.6);
    font-size: 24rpx;
    font-weight: bold;
    line-height: 36rpx;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.individualHonour {
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
    margin-left: 12rpx;
}

.isEmpty {
  color: rgba(6, 24, 37, 0.40);
  font-size: 24rpx;
  line-height: 36rpx;
}
</style>