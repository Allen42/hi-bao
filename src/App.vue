<script setup lang="ts">
import { onLaunch } from "@dcloudio/uni-app";

let shareUserId: string | null = null
let shareAgentId: string | null = null

onLaunch((options) => {
    if (options?.query?.scene) {
        let sceneParams = decodeURIComponent(options.query.scene).split(';');
        sceneParams.forEach(param => {
            let [key, value] = param.split(':');
            if (key === 'shareUid') {
                uni.setStorageSync('shareUid', value);
                shareUserId = value;
            } else if (key === 'agentId') {
                uni.setStorageSync('shareAgentId', value);
                shareAgentId = value;
            }
        });
    }

    if (options?.query?.shareUid) {
        shareUserId = options.query.shareUid
        uni.setStorageSync('shareUid', shareUserId)
    }

    if (options?.query?.agentId) {
        shareAgentId = options.query.agentId
        uni.setStorageSync('shareAgentId', shareAgentId)
    }
})
</script>

<template>

</template>

<style>
page {
    height: 100%;
    font-family: "HONORSansCN-Regular-digitsAndLetters", "Microsoft YaHei", "微软雅黑", sans-serif;
}

button {
    line-height: initial;
    border: none;
    background: none;
    padding: 0;
    margin: 0;
    border-radius: initial;
    color: inherit;
    font-size: inherit;
}

button[class],
navigator[class] {
    background: none;
}

button::after {
    display: none;
}

@font-face {
    font-family: "HONORSansCN-Regular-digitsAndLetters";
    src:
        url("../src/fonts/HONORSansCN-Regular-digitsAndLetters/HONORSansCN-Regular.woff") format("woff"),
        url("../src/fonts/HONORSansCN-Regular-digitsAndLetters/HONORSansCN-Regular.ttf") format("truetype"),
        url("../src/fonts/HONORSansCN-Regular-digitsAndLetters/HONORSansCN-Regular.svg#HONORSansCN-Regular") format("svg");
    font-display: swap;
}
</style>
