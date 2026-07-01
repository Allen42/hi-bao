<script setup lang="ts">
import {inject, onMounted, reactive, ref} from "vue";
import {fetchMembershipPackages} from "@/services/agent";
import {providerKey} from "@/packages/agent-side/account/membership-activation/keys";

const membershipPackages = reactive<Awaited<ReturnType<typeof fetchMembershipPackages>>>([])
const scrollIntoView = ref('')

const onChange = (membershipPackageIndex: number) => {
    context?.changeActiveMembershipType(membershipPackages[membershipPackageIndex].membershipPackageType)
    scrollIntoView.value = `membershipLevelItem${membershipPackages[membershipPackageIndex].id}`
}

onMounted(async () => {
    Object.assign(membershipPackages, await fetchMembershipPackages())
})

const context = inject(providerKey)
</script>

<template>
    <scroll-view class="scrollView" scroll-x :scroll-into-view="scrollIntoView" :scroll-with-animation="true">
        <view class="membershipLevels">
            <view :class="['membershipLevelItem', {
                active: context?.activeMembershipType.value === membershipPackage.membershipPackageType,
                advancedMembershipPackageType: membershipPackage.isAdvancedMembershipPackageType,
                superMembershipPackageType: membershipPackage.isSuperMembershipPackageType
            }]" :id="`membershipLevelItem${membershipPackage.id}`" v-for="(membershipPackage, index) in membershipPackages" :key="membershipPackage.id" @click="onChange(index)">
                <text class="membershipLevelTitle">{{membershipPackage.membershipPackageTitle}}</text>
                <view class="oldPrice">
                    <text class="oldSymbol">原价￥</text>
                    <text class="oldValue">{{membershipPackage.price}}</text>
                    <text class="oldUnit">/年</text>
                </view>
                <view class="price">
                    <text class="discounts">限时优惠</text>
                    <text class="symbol">￥</text>
                    <text class="value">{{membershipPackage.nowPrice}}</text>
                    <text class="unit">/年</text>
                </view>
            </view>
        </view>
    </scroll-view>
</template>

<style scoped>
.scrollView {
    width: 100%;
    margin: 40rpx 0 46rpx;
}

.scrollView:deep(::-webkit-scrollbar) {
    display: none;
}

.membershipLevels {
    width: fit-content;
    padding: 0 24rpx;
    display: flex;
    align-items: center;
    flex-wrap: nowrap;
    column-gap: 24rpx;
}

.membershipLevelItem {
    flex-shrink: 0;
    width: 280rpx;
    height: 214rpx;
    padding: 32rpx 0 32rpx 24rpx;
    box-sizing: border-box;
    border: 2rpx solid rgba(6, 28, 37, 0.08);
    flex-direction: column;
    position: relative;
    background: url("./defaultGoldMedal.svg") no-repeat calc(100% - 22rpx) 0 / 54rpx 68rpx, #F6F7FA;
    border-radius: 20rpx;
    display: flex;
}

.membershipLevelItem.active {
    border: none;
    background: url("./basicMembershipGoldMedal.svg") no-repeat calc(100% - 22rpx) 0 / 62rpx 76rpx, url("./activeBackground.svg") no-repeat center / 100%;
}

.membershipLevelItem.active.advancedMembershipPackageType {
    background: url("./advancedMemberGoldMedal.svg") no-repeat calc(100% - 22rpx) 0 / 62rpx 76rpx, url("./activeBackground.svg") no-repeat center / 100%;
}

.membershipLevelItem.active.superMembershipPackageType {
    background: url("./superMemberGoldMedal.svg") no-repeat calc(100% - 22rpx) 0 / 62rpx 76rpx, url("./activeBackground.svg") no-repeat center / 100%;
}

.membershipLevelTitle {
    color: rgba(6, 20, 37, 0.80);
    font-size: 28rpx;
    line-height: 44rpx;
}

.price,
.oldPrice {
    display: flex;
    align-items: baseline;
}

.price {
    margin-top: -2rpx;
    color: #F84F52;
}

.discounts {
    color: rgba(6, 20, 37, 0.80);
    font-size: 24rpx;
    line-height: 36rpx;
}

.oldPrice {
    margin-top: 14rpx;
    position: relative;
}

.symbol {
    font-size: 36rpx;
    line-height: 52rpx;
    font-weight: bold;
}

.oldSymbol {
    color: rgba(6, 24, 37, 0.40);
    font-size: 20rpx;
    line-height: 32rpx;
}

.value {
    font-size: 36rpx;
    line-height: 44rpx;
    font-weight: bold;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}

.oldValue {
    color: rgba(6, 24, 37, 0.40);
    font-size: 28rpx;
    font-weight: bold;
    font-family: "HONORSansCN-Regular-digitsAndLetters", sans-serif;
}


.unit {
    font-size: 24rpx;
    line-height: 36rpx;
    margin: 0 0 4rpx 2rpx;
}

.oldUnit {
    color: rgba(6, 24, 37, 0.40);
    font-size: 20rpx;
    line-height: 32rpx;
}
</style>