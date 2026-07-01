<script setup lang="ts">
import {ref, reactive} from "vue";
import {fetchAgentAccountType, fetchAuthenticationInfo, ensurePhoneNumberAuthenticated} from "@/services/agent";
import SlideUp from "@/components/SlideUp/SlideUp.vue";
import PopupPanel from "@/components/ClientSide/PopupPanel/PopupPanel.vue";
import {onShow} from "@dcloudio/uni-app";
import PopupAuthentication from "@/components/AgentSide/PopupAuthentication/PopupAuthentication.vue";
import {AuthenticationStatus} from "@/types/agent/http";

const slideUp = ref<InstanceType<typeof SlideUp>>()

const popupAuthentication = ref<InstanceType<typeof PopupAuthentication>>()

const agentAccountType = reactive<Pick<Awaited<ReturnType<typeof fetchAgentAccountType>>, 'isNormalUser' | 'processingOrderCount'>>({
    isNormalUser: true,
    processingOrderCount: 0
})

const navigateToMembershipService = async () => {
    const url = agentAccountType.isNormalUser ? '/packages/agent-side/account/membership-activation/index' : '/packages/agent-side/account/membership-center/index'
    await uni.navigateTo({url})
}

const createProduct = async () => {
  const isAuthed = await ensurePhoneNumberAuthenticated()
  if (!isAuthed) return
  const { authenticationStatus } = await fetchAuthenticationInfo()
  if(authenticationStatus != AuthenticationStatus.FULLY_AUTHENTICATED) {
    return popupAuthentication.value?.show()
  }
  await slideUp.value?.show()
}

onShow(async () => {
    Object.assign(agentAccountType, await fetchAgentAccountType())
})
</script>

<template>
    <view class="functionEntries">
        <navigator url="/packages/agent-side/order/agent-orders/index">
            <view class="myOrders">
                <view class="processingOrderCount" v-if="agentAccountType.processingOrderCount > 0">
                    {{agentAccountType.processingOrderCount}} 进行中
                </view>
                <text>我的订单</text>
            </view>
        </navigator>
        <navigator url="/packages/agent-side/order/trading-board/index">
            <view class="tradingBoard">
                <text>交易看板</text>
            </view>
        </navigator>
        <button @click="navigateToMembershipService">
            <view class="membershipService">
                <text>会员服务</text>
            </view>
        </button>
        <view class="createProduct" @click="createProduct">
            <text>创建产品</text>
        </view>
        <navigator url="/packages/agent-side/order/good-articles-for-win-the-customer/index">
            <view class="goodArticleForWinTheCustomer">
                <text>获客好文</text>
            </view>
        </navigator>
    </view>
    <SlideUp ref="slideUp">
        <PopupPanel title="选择创建类型" @close="slideUp?.hide()">
            <navigator url="/packages/agent-side/product/create-consulting-service/index" @click="slideUp?.hide()">
                <view class="oneToOneStarConsultingService">1V1明星咨询服务</view>
            </navigator>
            <navigator url="/packages/agent-side/product/create-insurance-product/index" @click="slideUp?.hide()">
                <view class="insuranceDetailsForSale">在售保险产品详情</view>
            </navigator>
        </PopupPanel>
    </SlideUp>
    <PopupAuthentication ref="popupAuthentication" />
</template>

<style scoped>
.functionEntries {
    display: flex;
    justify-content: space-around;
    align-items: center;
    padding: 0 32rpx;
    margin-bottom: 36rpx;
}

.myOrders,
.tradingBoard,
.membershipService,
.createProduct,
.goodArticleForWinTheCustomer {
    display: flex;
    flex-direction: column;
    row-gap: 20rpx;
    align-items: center;
    font-size: 24rpx;
}

.membershipService {
    color: #B89149;
}

.myOrders::before,
.tradingBoard::before,
.membershipService::before,
.createProduct::before,
.goodArticleForWinTheCustomer::before {
    content: '';
    display: inline-block;
    width: 84rpx;
    height: 84rpx;
    background: lightblue;
}

.myOrders::before {
    background: url("myOrders.svg") no-repeat center / contain;
}
.myOrders {
    position: relative;
}
.myOrders .processingOrderCount {
    position: absolute;
    top: -20rpx;
    right: -47rpx;
    height: 32rpx;
    width: fit-content;
    border-radius: 16rpx 20rpx 20rpx 0;
    border: 2rpx solid #FFF;
    background: #F84F52;
    color: #FFF;
    padding: 0 10rpx;
    text-align: center;
    font-size: 16rpx;
    line-height: 32rpx;
}

.tradingBoard::before {
    background: url("tradingBoard.svg") no-repeat center / contain;
}

.membershipService::before {
    background: url("./membershipService.svg") no-repeat center / contain;
}

.createProduct::before {
    background: url("createProduct.svg") no-repeat center / contain;
}

.goodArticleForWinTheCustomer::before  {
    background: url("goodArticleForWinTheCustomer.svg") no-repeat center / contain;
}

.oneToOneStarConsultingService,
.insuranceDetailsForSale {
    height: 108rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 40rpx;
    color: rgba(6, 20, 37, 0.80);
}

.insuranceDetailsForSale {
    border-top: 1rpx solid rgba(6, 28, 37, 0.08);
}
</style>
