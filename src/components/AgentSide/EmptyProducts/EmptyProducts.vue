<script setup lang="ts">
import StyledButton from "@/components/StyledButton/StyledButton.vue";
import createProduct from "./createProduct.svg";

defineEmits<{
    click: []
}>()
</script>

<template>
    <view class="emptyProducts">
        <text class="emptyText">
            <slot>暂未查询到可售商品信息！</slot>
        </text>
        <StyledButton @click="$emit('click')" :icon="createProduct" type="primary">去创建</StyledButton>
    </view>
</template>

<style scoped>
.emptyProducts {
    padding: 56rpx 0;
    display: flex;
    flex-direction: column;
    row-gap: 16rpx;
    justify-content: center;
    align-items: center;
}

.emptyText {
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
    line-height: 44rpx;
}
</style>