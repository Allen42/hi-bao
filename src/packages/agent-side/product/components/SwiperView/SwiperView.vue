<script setup lang="ts">
import {ref} from "vue";

const props = defineProps<{
    swiperImage: string[]
}>()

const currentSwiperIndex = ref(0)

const onSwiperChange = (e: any) => {
    currentSwiperIndex.value = e.detail.current
}

const previewImage = (index: number) => {
    uni.previewImage({
        current: index,
        urls: props.swiperImage,
    });
};
</script>

<template>
    <view class="swiperContainer">
        <swiper class="swiper" circular autoplay interval="10000" duration="500" @change="onSwiperChange">
            <swiper-item v-for="(image, index) in props.swiperImage" :key="index">
                <image class="swiperImage" mode="aspectFill" :src="image" @click="previewImage(index)"  @tap="previewImage(index)" />
            </swiper-item>
        </swiper>

        <view class="dotsOverlay">
            <view
                v-for="(_, index) in props.swiperImage"
                :key="index"
                class="dot"
                :class="{ active: currentSwiperIndex === index }"
            ></view>
        </view>
    </view>
</template>

<style scoped>
.swiperContainer {
    position: relative;
    height: 750rpx;
    margin-bottom: 20rpx;
}

.swiper {
    width: 100%;
    height: 750rpx;
}

.swiperImage {
    width: 100%;
    height: 100%;
}

.dotsOverlay {
    position: absolute;
    bottom: 22rpx;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 12rpx;
}

.dot {
    width: 20rpx;
    height: 20rpx;
    border-radius: 50%;
    background-color: rgba(6, 24, 37, 0.40);
    border: 2rpx solid #fff;
    opacity: 0.6;
    transition: all 0.3s ease;
    box-sizing: border-box;
}

.dot.active {
    opacity: 1;
    transform: scale(1.2);
    background-color: #ffffff;
    border: 2rpx solid rgba(6, 24, 37, 0.40);
}
</style>