<script setup lang="ts">
import {computed, onMounted, reactive, ref} from "vue";
import {wrapWithErrorMessage} from "@/components/ErrorMessage";
import {fetchProductInfo} from "@/services/agent";
import NavigationBar from "@/components/NavigationBar/NavigationBar.vue";
import SwiperView from "@/packages/agent-side/product/components/SwiperView/SwiperView.vue";
import ProductDetailInfo from "@/packages/agent-side/product/components/ProductDetailInfo/ProductDetailInfo.vue";

const props = defineProps<{
    productId: string | null
}>()

const productDetail = reactive<Awaited<ReturnType<typeof fetchProductInfo>>>({
    productName: '',
    productPicture: [],
    insuranceCompanyName: '',
    insuranceLiability: '',
    riskAdvisory: '',
    terms: '',
    insuranceProductType: '',
    isFreeInsurance: false,
    productPrice: '',
    productImage: ''
})

const goBack = () => {
    const pages = getCurrentPages();
    if (pages.length === 1) {
        uni.switchTab({ url: '/pages/client-side/home/index' })
    } else {
        uni.navigateBack();
    }
}
const statusBarHeight = ref(0)

onMounted(wrapWithErrorMessage(async () => {
    if(!props.productId) throw new Error("缺少产品ID");
    Object.assign(productDetail, await fetchProductInfo(props.productId))

    const systemInfo = uni.getSystemInfoSync()
    statusBarHeight.value = systemInfo.statusBarHeight || 0
}))

const showNavigation = computed(() => productDetail.productPicture.length > 0)
</script>

<template>
    <view class="productDetail">
        <view class="backIcon" :style="{ top: statusBarHeight + 'px' }" @click="goBack" v-if="showNavigation"></view>
        <NavigationBar v-if="!showNavigation"></NavigationBar>
        <scroll-view class="scrollView" scroll-y>
            <SwiperView v-if="showNavigation" :swiper-image="productDetail.productPicture" />
            <ProductDetailInfo :product-detail="productDetail" :product-id="productId" />
        </scroll-view>
        <view class="backView">
            <button class="backButton" @click="goBack">返回</button>
        </view>
    </view>
</template>

<style scoped>
.productDetail {
    height: 100%;
    display: flex;
    flex-direction: column;
}

.scrollView {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background: #f6f7fa;
}

.backIcon {
    position: fixed;
    left: 20rpx;
    z-index: 10;
    width: 48rpx;
    height: 48rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: url("./back.svg") no-repeat center / contain;
    margin-top: 16rpx;
}

.backView {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 152rpx;
    background: #FFF;
    padding-bottom: env(safe-area-inset-bottom);
}

.backButton {
    width: 686rpx;
    height: 104rpx;
    background-color: #daf6f9;
    color: #06C6D6;
    border-radius: 12rpx;
    font-size: 32rpx;
    font-weight: bold;
    display: flex;
    align-items: center;
    justify-content: center;
}
</style>
