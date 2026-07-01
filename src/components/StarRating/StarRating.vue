<script setup lang="ts">
import {computed} from "vue";
import numeral from "numeral";

withDefaults(defineProps<{
    size: 'small' | 'medium'
    disabled?: boolean
}>(), {
    size: 'medium'
})
const modelValue = defineModel<number>()
const rating = computed(() => Math.max(0, Math.min(5, modelValue.value || 0)))
const invalid = computed(() => typeof modelValue.value !== 'number')

const onClick = (sequence: number) => {
    if (sequence <= rating.value) modelValue.value = sequence - 0.5
    else if (sequence > Math.ceil(rating.value)) modelValue.value = sequence
    else modelValue.value = sequence - 1
}
</script>

<template>
    <view :class="['starRating', size, {invalid, disabled}]">
        <view class="stars">
            <view :class="['star', {
                solid: sequence <= rating,
                hollow: sequence > Math.ceil(rating),
                half: (sequence - 1) < rating && sequence > rating
            }]" v-for="sequence in 5" :key="sequence" @click="onClick(sequence)" />
        </view>
        <view class="rating">{{numeral(rating).format('0.0')}}</view>
    </view>
</template>

<style scoped>
.starRating {
    display: flex;
    align-items: center;
    column-gap: 20rpx;
}

.starRating.small {
    column-gap: 12rpx;
}

.stars {
    display: flex;
    column-gap: 12rpx;
}

.starRating.small .stars {
    column-gap: 6rpx;
}

.star {
    display: flex;
    width: 42rpx;
    height: 42rpx;
}

.starRating.small .star {
    width: 28rpx;
    height: 28rpx;
}

.starRating.disabled .star {
    pointer-events: none;
}

.star::before,
.star::after {
    content: '';
    display: inline-block;
    width: 0;
    height: 100%;
    background: center / auto 100% no-repeat;
}

.star::before {
    background-image: url("./star_solid.svg");
    background-position: left center;
}

.star::after {
    background-image: url("./star_hollow.svg");
    background-position: right center;
}

.star.solid::before {
    width: 100%;
}

.star.hollow::after {
    width: 100%;
}

.star.half::before,
.star.half::after {
    width: 50%;
}

.rating {
    font-size: 32rpx;
    line-height: 48rpx;
    color: #B89149;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
    padding: 0 8rpx;
}

.starRating.small .rating {
    font-size: 28rpx;
    line-height: 44rpx;
}

.starRating.invalid .rating {
    display: none;
}
</style>