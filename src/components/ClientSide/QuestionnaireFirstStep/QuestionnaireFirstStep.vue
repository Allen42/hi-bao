<script setup lang="ts">
import StyledButton from "@/components/StyledButton/StyledButton.vue";
const currentStep = defineModel('currentStep')
</script>

<template>
    <view class="questionnaireFirstStep" v-show="currentStep === 0">
        <view class="notebook">
            <view class="notebookContent">
                <view class="header">
                    <text>简单点选几个选项\n我们将会迅速地为你去寻找</text>
                    <view class="topic">最匹配的<text class="highlight">专业代理人</text></view>
                </view>
                <image class="questionnaire" src="./questionnaire.png" />
                <text class="safetyStatement">所有数据都会加密保存，不会出现任何违法利用的情况，请放心发布</text>
            </view>
        </view>
        <StyledButton class="start" type="intense" size="large" block @click="currentStep = 1">开始吧</StyledButton>
        <navigator open-type="navigateBack">
            <StyledButton class="cancel" type="text" block>再想想</StyledButton>
        </navigator>
    </view>
</template>

<style scoped>
.questionnaireFirstStep {
    position: relative;
    background: url("./dotBackground.png") no-repeat 24rpx -2rpx / 657rpx 197rpx,
                url("./leftColouredRibbon.png") no-repeat top left / 476rpx 910rpx,
                url("./rightColouredRibbon.png") no-repeat 350rpx -137rpx / 401rpx 1006rpx;
}
.notebook {
    width: 100%;
    padding: 75rpx 0 90rpx 0;
    background: url("./notebook.png") no-repeat 3rpx 43rpx / 705rpx 899rpx;
}
.notebookContent{
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 620rpx;
    height: 830rpx;
    padding: 108rpx 83rpx 55rpx 83rpx;
    box-sizing: border-box;
    margin: auto;
}
.header {
    color: rgba(6, 20, 37, 0.80);
    text-align: center;
    font-size: 32rpx;
    line-height: 48rpx;
    margin-bottom: 47rpx;
}
.topic {
    color: rgba(6, 20, 37, 0.80);
    font-size: 36rpx;
    font-weight: bold;
    line-height: 52rpx;
}
.highlight {
    color: #068BD6;
}
.questionnaire {
    width: 412rpx;
    height: 317rpx;
    margin-bottom: 44rpx;
}
.safetyStatement {
    color: rgba(6, 20, 37, 0.60);
    text-align: center;
    font-size: 24rpx;
    line-height: 36rpx;
}
.start {
    display: block;
    width: 570rpx;
    height: 104rpx;
    margin: auto;
}
.cancel {
    display: block;
    width: 570rpx;
    margin: auto;
}
.cancel.cancel :deep(button){
    color: rgba(6, 24, 37, 0.40);
}
</style>
