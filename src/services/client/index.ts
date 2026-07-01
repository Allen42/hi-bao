import TencentCloudChat from "@tencentcloud/chat";
import dayjs from "dayjs";
import numeral from 'numeral'
import http, {httpWithSilentLoginByWechatMiniProgram} from '@/services/client/http';
import {
    type Agent,
    type API,
    type ImpressionLike,
    type Policy,
    StarAgentSortType,
    type UserInfo,
    type UserSupplementaryInfo
} from '@/types/client/http'
import {
    APIError,
    tryToUploadFile,
    wrapWithErrorPropagation,
    wrapWithMemoryCache,
    wrapWithOverrideError,
    wrapWithRateLimitError,
    wrapWithSerialization,
    wrapWithStorageCache,
} from "@/services/common";
import {wrapWithLoadingPrompt} from "@/components/ErrorMessage";
import {
    CertificateType,
    type Location,
    OrderStatus,
    OrderType,
    PaymentPurpose,
    UserType
} from "@/types/common";
import {
    initTencentIMService,
    loginToTencentIMServiceFailed,
    readyForTencentIMService
} from "@/services/theTencentIMService";
import {AuthenticationAuditStatus, type TypesOfInsuranceProduct} from "@/types/agent/http";

export const managerOfWechatMiniProgramPhoneNumberAuthentication = (function () {
    const registry: ((...args: any[]) => any)[] = []
    const requestAuthentication = wrapWithErrorPropagation((shouldTrigger: boolean = true) => {
        if (shouldTrigger) {
            return registry.slice().pop()?.();
        } else {
            return Promise.resolve(null);
        }
    });
    const register = (fn: typeof registry[number]) => registry.push(fn)
    const unregister = () => registry.pop()
    return {requestAuthentication, register, unregister}
})()

export const authenticationEventName = 'authentication'
managerOfWechatMiniProgramPhoneNumberAuthentication.register(async () => {
    const {eventChannel} = await uni.navigateTo({url: '/packages/client-side/account/wechat-mini-program-phone-number-authentication/index'})
    const code = await new Promise<string | Error>(eventChannel.once.bind(eventChannel, authenticationEventName))
    if (code instanceof Error) throw code
    return code
})

export const {loginByWechatMiniProgramPhoneNumberAuthentication, logout, isWechatMiniProgramPhoneNumberAuthenticated, checkAndTriggerLogin} = (() => {
    const storageKey = 'clientUserInfo'
    const loginByWechatMiniProgramPhoneNumberAuthentication = wrapWithSerialization(wrapWithStorageCache(async function () {
        const codeOfPhoneNumberAuthentication = await managerOfWechatMiniProgramPhoneNumberAuthentication.requestAuthentication(true)
        if (codeOfPhoneNumberAuthentication === null) {
            throw new Error('Login cancelled or not triggered');
        }
        return await wrapWithLoadingPrompt(async () => {
            const {code} = await uni.login()
            const shareUid = uni.getStorageSync('shareUid') || ''
            if (shareUid) uni.removeStorageSync('shareUid')
            const shareAgentId = uni.getStorageSync('shareAgentId') || ''
            if (shareAgentId) uni.removeStorageSync('shareAgentId')
            const {
                token: accessToken, im_user_id, usersig, u_id
            } = await http.post('/user/login', {phone_code: codeOfPhoneNumberAuthentication, js_code: code, share_uid: shareUid, a_id: shareAgentId}, {withCredentials: false})
            uni.removeStorageSync('guestInfo')
            uni.setStorageSync('guestInfo', {accessToken})
            const userIdOfTencentInstantMessagingService = im_user_id!
            const accessTokenOfTencentInstantMessagingService = usersig!
            return {accessToken, userIdOfTencentInstantMessagingService, accessTokenOfTencentInstantMessagingService, userId: String(u_id)}
        }, {title: '登录中'})()
    }, storageKey))

    const checkAndTriggerLogin = async () => {
        if (isWechatMiniProgramPhoneNumberAuthenticated()) {
            const storedInfo = uni.getStorageSync(storageKey);
            if (storedInfo) {
                return storedInfo;
            }
        }
        return await loginByWechatMiniProgramPhoneNumberAuthentication();
    };

    async function logout() {
        uni.removeStorageSync(storageKey)
    }

    function isWechatMiniProgramPhoneNumberAuthenticated() {
        return Boolean(uni.getStorageSync(storageKey))
    }

    return {loginByWechatMiniProgramPhoneNumberAuthentication, logout, isWechatMiniProgramPhoneNumberAuthenticated, checkAndTriggerLogin}
})()

export const silentLoginByWechatMiniProgram = wrapWithSerialization(wrapWithStorageCache(async function () {
    const {code} = await uni.login()
    const {token: accessToken} = await http.post('/user/login', {js_code: code}, {withCredentials: false})
    return {accessToken}
}, 'guestInfo'))

export async function tryToLoginSilentlyByWechatMiniProgram() {
    return await silentLoginByWechatMiniProgram()
}

export const tryToLoginTencentIMService = wrapWithSerialization(async function () {
    const clientUserInfo = await uni.getStorageSync('clientUserInfo')
    if(!clientUserInfo) return
    const chat = await initTencentIMService()
    const isAuthenticated = Boolean(chat.getLoginUser())
    if (isAuthenticated) return
    try {
        const timestamp = Date.now()
        const {userIdOfTencentInstantMessagingService, accessTokenOfTencentInstantMessagingService} = await loginByWechatMiniProgramPhoneNumberAuthentication()
        const isGetFromStorageCache = Date.now() - timestamp <= 2000
        try {
            await chat.login({userID: userIdOfTencentInstantMessagingService, userSig: accessTokenOfTencentInstantMessagingService})
        } catch (error) {
            if (!isGetFromStorageCache) throw error
            await logout()
            const {userIdOfTencentInstantMessagingService, accessTokenOfTencentInstantMessagingService} = await loginByWechatMiniProgramPhoneNumberAuthentication()
            await chat.login({userID: userIdOfTencentInstantMessagingService, userSig: accessTokenOfTencentInstantMessagingService})
        }
    } catch (error) {
        await loginToTencentIMServiceFailed(error)
    }
})

export async function fetchStarAgents(params: Pick<API['/user/agentRecommend']['params'], 'type' | 'pageSize'> & {
    currentPage: API['/user/agentRecommend']['params']['current']
}) {
    const { type, currentPage, pageSize } = params
    const {list, pagination} = await http.post('/user/agentRecommend', {type: Number(type), pageSize, current: currentPage, ignore_offline: 0})
    const agents = list.map(convertAgents)
    return {agents, total: Number(pagination.total)}
}

function filterValidAgents(agents: any[]) {
    return agents.filter(
        (a: Agent) =>
            (a.check_status === AuthenticationAuditStatus.ReviewedPendingSupplements || a.check_status === AuthenticationAuditStatus.Approved) &&
            a.id_card_type !== 0
    );
}

export async function fetchNearbyExperts() {
    const {list: agents} = await wrapWithOverrideError(
        async ()=> await http.post('/user/agentRecommend', {type:1, current:1, pageSize:999, ignore_offline: 1}),
        new APIError('获取附近专家信息失败')
    )()
    const filteredAgents = filterValidAgents(agents)
    const agentMarkers = filteredAgents.map(({a_id, longitude, latitude}) => {
        return {id: a_id, longitude: Number(longitude), latitude: Number(latitude)}
    })
    return {
        agents: filteredAgents.map(convertAgents),
        agentsCount: filteredAgents.length,
        markers: agentMarkers
    }
}

export async function fetchStarAgentRecommend(params: Partial<{
    agents: ReturnType<typeof convertAgents>[]
    sortType: API['/user/agentRecommend']['params']['type']
    currentPage: API['/user/agentRecommend']['params']['current']
}>) {
    const pageSize = 10
    const {agents: lastAgents = [], sortType = StarAgentSortType.InAscendingOrderOfDistance, currentPage = 1} = params
    const {list: agents} = await wrapWithOverrideError(
        async ()=> http.post('/user/agentRecommend', {
            type: sortType, current: currentPage, pageSize, ignore_offline: 1
        }),
        new APIError('获取附近专家信息失败')
    )()
    const filteredAgents = filterValidAgents(agents);
    const agentsCount = Number(filteredAgents.length)
    const isEmpty = agentsCount === 0
    const convertedAgents = filteredAgents.map(convertAgents);
    return {
        agents: currentPage === 1 ? convertedAgents : lastAgents.concat(convertedAgents),
        agentsCount, isEmpty, sortType, currentPage, isLoaded: true,
        noMoreToLoad: !isEmpty && (currentPage * pageSize >= agentsCount)
    }
}

function convertAgents(agent: Agent) {
    const {
        a_id, avatar, name, service_score,
        tags, work_year, service_uv,
        user_type, im_user_id: userId, distance, check_status, id_card_type
    } = agent
    const distanceText = numeral(distance).format('0.00') + 'km'
    return {
        id: String(a_id), profilePhoto: avatar || '', agentName: name, score: numeral(service_score).format('0.00'),
        comments: tags || [], employmentYear: work_year || 0, customerNumber: service_uv || 0,
        isVip: user_type !== UserType.NormalUser, isCompleteRealNameAuthentication: Boolean(name), userId, distanceText,
        agentStatus: check_status, realNameAuthentication: id_card_type, userType: user_type
    }
}

const fetchModulesInProtectionIndexDetailPage = wrapWithSerialization(wrapWithMemoryCache(async () => {
    return await http.post('/user/assuremain')
}, {timeoutInMillisecond: 1000}))

export async function fetchProtectionIndexSummary() {
    const {userInfo} = await fetchModulesInProtectionIndexDetailPage()
    const { assure_score, assure_rate, nickname } = userInfo
    const radarChartDatasets = Object.entries(assure_rate).map(([key, value]) => ({
        label: key, value, maxValue: 10
    }))
    return {
        radarChartDatasets, nickname: nickname || '', ...convertProtectionIndex(assure_score)
    }
}

export async function fetchPendingInsuranceTypes() {
    const {userInfo} = await fetchModulesInProtectionIndexDetailPage()
    return Object.entries(userInfo.assure_rate).filter(([_, value]) => value === 0).map(([type]) => type)
}

export async function fetchMyProfileCount() {
    const {userInfo} = await fetchModulesInProtectionIndexDetailPage()
    return userInfo.insure_cot
}

export async function fetchRecommendAgentsInProtectionIndexDetailPage() {
    const {weakRecommend} = await fetchModulesInProtectionIndexDetailPage()
    return {
        insuranceTypes: weakRecommend.map(item => item.insure_type),
        recommendAgents: weakRecommend.map(({recommendAgent, insure_type}) => {
            return {
                userId: recommendAgent.im_user_id,
                insuranceType: insure_type,
                isVip: false,
                hasAuthentication: true,
                agentName: recommendAgent.name,
                score: recommendAgent.service_score,
                tags: recommendAgent.tags,
                avatar: recommendAgent.bus_card_url
            }
        })
    }
}

const fetchModulesInPersonalCenterPage = wrapWithSerialization(wrapWithMemoryCache(async () => {
    return await http.post('/user/personal')
}, {timeoutInMillisecond: 1000}))

export async function fetchMyProfile() {
    const { userInfo } = await fetchModulesInPersonalCenterPage()
    const { nickname, avatar, id_card: identityCard, name, phone, id_card_type: identityCardType } = userInfo
    const isRealNameAuthentication = Boolean(identityCard)
    return {profilePhoto: avatar || '', nickname, isRealNameAuthentication, identityCard, identityCardType, realName: name, phoneNumber: phone}
}

export async function fetchProtection() {
    const { userInfo } = await fetchModulesInPersonalCenterPage()
    const { assure_score, assure_rate, nickname } = userInfo
    const radarChartDatasets = Object.entries(assure_rate).map(([key, value]) => ({
        label: key, value, maxValue: 10
    }))
    return {
        radarChartDatasets, nickname: nickname || '', ...convertProtectionIndex(assure_score)
    }
}

export async function fetchOrderStatusCount() {
    const { orderInfo } = await fetchModulesInPersonalCenterPage()
    const { notremark_cot, inprocess_cot } = orderInfo
    const inProgressOrderCount = inprocess_cot > 99 ? '99+' : String(inprocess_cot)
    const pendingReviewOrderCount = notremark_cot > 99 ? '99+' : String(notremark_cot)
    const isInProgressOrderEmpty = !inprocess_cot
    const isPendingReviewOrderEmpty = !notremark_cot
    return { inProgressOrderCount , pendingReviewOrderCount, isInProgressOrderEmpty, isPendingReviewOrderEmpty }
}

export async function fetchBrowsingHistory() {
    const {list} = await http.post('/product/recordlist', {current: 1, pageSize: 10})
    const isEmpty = list.length === 0
    const products = list.map(({id, product_name, product_img_url}) => ({
        productId: id, productName: product_name, productImage: product_img_url[0] || ''
    }))
    return { products, isEmpty }
}

export async function fetchOrdersOfClient(params: API['/order/list']['params']) {
    const {list: orders, pagination} = await http.post('/order/list', params)
    const totalCount = Number(pagination.total)
    const isEmpty = totalCount === 0
    return {
        orders: orders.map(convertOrder), totalCount, isEmpty,
        noMoreToLoad: !isEmpty && (params.current * params.pageSize >= totalCount)
    }
}

export async function fetchOrderDetail(orderNumber: string) {
    const order = await http.post('/order/orderdetail', {order_id: orderNumber})
    return convertOrder(order)
}

export async function publishOrderEvaluation(params: {
    orderNumber: string
    score: API['/order/remark']['params']['score']
    content: API['/order/remark']['params']['remark']
    isAnonymity: boolean
}) {
    const {orderNumber, score, content, isAnonymity} = params
    await http.post('/order/remark', {
        order_id: orderNumber, score, remark: content, is_hide_name: isAnonymity ? 1 : 0
    })
}

export async function fetchOrderPolicyDetail(orderNumber: string) {
    const order = await http.post('/order/orderdetail', {order_id: orderNumber})
    const {
       agent, insure_info
    } = order
    const policyInfoArray = insure_info
        ? insure_info.map(item => {
            let parsedPolicyDocs: { documentName: string; documentUrl: string; documentType: string }[] | [] = [];
            if (item.insure_doc && typeof item.insure_doc === 'string') {
                try {
                    const parsed = JSON.parse(item.insure_doc);
                    if (Array.isArray(parsed)) {
                        parsedPolicyDocs = parsed.map(doc => ({ documentName: doc.name, documentUrl: doc.url,
                            documentType: doc.name.toLowerCase().endsWith('pdf') ? 'pdf' : 'docx'}));
                    }
                } catch (error) {
                    parsedPolicyDocs = [];
                }
            } else if (Array.isArray(item.insure_doc)) {
                parsedPolicyDocs = item.insure_doc.map(doc => ({ documentName: doc.name, documentUrl: doc.url,
                    documentType: doc.name.toLowerCase().endsWith('pdf') ? 'pdf' : 'docx'}));
            }
            return {
                agentName: agent.name || '',
                policyNumber: item.insure_id,
                policyDocuments: parsedPolicyDocs,
                type: item.type || '',
                productName: item.product_name || '',
                price: item.price,
                policyDocumentUploadTime: `${dayjs(item.insure_doc_upload_time).format('YYYY年MM月DD日 HH:mm')}分上传`,
                isUploadedPolicyDocument: item.insure_doc && item.insure_doc?.length > 0
            };
        })
        : [];
    return policyInfoArray
}

function convertOrder(order: API['/order/orderdetail']['data']) {
    const {
        order_id: orderNumber, product, agent, is_reward: isDonated,
        insert_time, status: orderStatus, type: orderType, is_hide_name,
        score, remark_time, remark_remain_update_cot: remainingEvaluationCount,
        remark: evaluationContent, insure_doc: policyDocument, price, reference_id
    } = order
    const {im_user_id: agentUserId} = agent
    const agentName = agent.name || ''
    const createTime = dayjs(insert_time).format('YYYY/MM/DD HH:mm')
    const detailedCreateTime = dayjs(insert_time).format('YYYY/MM/DD HH:mm:ss')
    const evaluationTime = remark_time ? dayjs(remark_time).format('YYYY/MM/DD HH:mm') : ''
    const orderTypeText = ({
        [OrderType.Dialogue]: '对话订单',
        [OrderType.Service]: '服务订单',
        [OrderType.Purchase]: '购买订单'
    } as const)[orderType]
    const isUploadedPolicyDocument = Boolean(policyDocument)
    const isFinished = orderStatus === OrderStatus.Finished
    const isClosed = orderStatus === OrderStatus.Closed
    const isPendingPayment = orderStatus === OrderStatus.PendingPayment
    const isProcessing = orderStatus === OrderStatus.Processing
    const isPendingUploadedPolicy = orderStatus === OrderStatus.PendingUploadedPolicy
    const isPendingEvaluated = score === null
    const isDialogueOrder = orderType === OrderType.Dialogue
    const isServiceOrder = orderType === OrderType.Service
    const isPurchaseOrder = orderType === OrderType.Purchase
    const productName = isDialogueOrder ? `与${agentName}的咨询对话` : isServiceOrder ? (product?.product_name || `与${agentName}的服务订单`) : (product?.product_name || '')
    const statusText = (() => {
        if(isFinished && isPendingEvaluated) return '待评价'
        if(isPurchaseOrder && !isPendingPayment && isProcessing) return '已支付，进行中'
        return ({
            [OrderStatus.PendingPayment]: '待支付',
            [OrderStatus.Processing]: '进行中',
            [OrderStatus.PendingUploadedPolicy]: '待上传保单',
            [OrderStatus.Finished]: '已完成',
            [OrderStatus.Closed]: '已关闭',
            [OrderStatus.Reviewed]: '已评价'
        } as const)[orderStatus]
    })()
    const isAllowModifyEvaluation = remainingEvaluationCount === 1
    const hasRemainingEvaluationCount = remainingEvaluationCount > 0
    // 目前产品购买数量固定为 1
    const productCount = 1
    const evaluationScore = Number(score) || undefined
    const policyPrice = (price || 0) / 100
    const productPrice = (product?.price || 0) / 100
    const productAmount = (isDialogueOrder) ? '该类型订单无金额' : `￥${productCount * productPrice}`
    const isContactOperation = (isDialogueOrder && (isProcessing || isFinished)) ||
        (isServiceOrder && (isProcessing || isFinished || isPendingUploadedPolicy)) ||
        (isPurchaseOrder && isFinished)
    const isPaymentOperation = isPurchaseOrder && isPendingPayment
    const isEvaluationOperation = isPendingEvaluated && !isProcessing
    const hasFullEvaluation = evaluationScore && evaluationContent
    const canAddEvaluationContent = !evaluationContent && isAllowModifyEvaluation
    return {
        orderNumber, productName, agentUserId, agentAccountId: String(agent.a_id),
        agentName, productCover: product?.product_img_url[0] || '',
        createTime, statusText, orderTypeText, evaluationTime, isDonated,
        evaluationContent, isAllowModifyEvaluation, policyDocument,
        evaluationScore, remainingEvaluationCount, hasRemainingEvaluationCount,
        isUploadedPolicyDocument, detailedCreateTime, hasFullEvaluation,
        isFinished, isClosed, isPendingPayment, isProcessing,
        isPendingUploadedPolicy, isPendingEvaluated, productAmount, policyPrice,
        isServiceOrder, isPurchaseOrder, isDialogueOrder, productCount,
        isContactOperation, isPaymentOperation, isEvaluationOperation,
        canAddEvaluationContent, isAnonymity: Boolean(is_hide_name), referenceId: reference_id
    }
}

export const tryToIdentityAuthentication = wrapWithRateLimitError(async function (params: {
    realName: string
    identificationNumber: string
    certificateType: CertificateType
}) {
    const {realName, identificationNumber, certificateType} = params
    const idCard = identificationNumber.trim()
    const name = realName.trim()
    if (!idCard || !name) throw new APIError('证件号码或真实姓名不能为空')
    await http.post('/user/realcheck', {idCard, name, id_card_type: certificateType})
})

const fetchModulesInHomePage = wrapWithSerialization(wrapWithMemoryCache(async () => {
    return await httpWithSilentLoginByWechatMiniProgram.post('/user/main')
}, {timeoutInMillisecond: 2000}))

export async function fetchNotification () {
    const { notification } = await fetchModulesInHomePage()
    return {message: notification.msg, link: notification.link}
}

export async function fetchTopThreeVIPAgents() {
    const { recommendAgent: recommendAgents } = await fetchModulesInHomePage()
    return recommendAgents.map(convertAgents)
}

export async function fetchRecommendInsuranceProducts() {
    const { recommendInsure: recommendInsuranceProducts } = await fetchModulesInHomePage()
    return recommendInsuranceProducts.map((recommendInsuranceProduct) => {
        const { mate_degree, product, insure_type } = recommendInsuranceProduct
        const matchedDegree = numeral(mate_degree * 100).format('0.[0]') + '%'
        const { product_name, product_img_url, p_id } = product
        const productName = product_name || ''
        const productImage = product_img_url?.[0] || ''
        return {matchedDegree, productName, productImage, productId: p_id, productType: insure_type}
    })
}

export async function fetchDailyBenefits() {
    const { dayWelfare } = await fetchModulesInHomePage()
    const {product, is_receive} = dayWelfare
    if(dayWelfare) {
        return {
            isReceived: is_receive === 1,
            agentUserId: product.agent?.im_user_id,
            agentName: product.agent?.name,
            insuranceName: product.product_name,
            // TODO 待后期保险产品数据完善后补充对应字段, 暂时为空 ['保护全面', '100万保障', '免赔额低', '100万保障']
            insuranceAttribute: []
        }
    } else { return {}}
}

export async function fetchPickUpDailyBenefits() {
    await http.post('/product/receiveWelfare')
}

export async function fetchProtectTestInformation() {
    const { userInfo } = await fetchModulesInHomePage()
    const { assure_score, check_assure_score_uv, nickname } = userInfo

    const {
        isCompleteTestProtectionIndex, isExcellent, isGood, isInsufficient,
        protectionIndexGroup
    } = convertProtectionIndex(assure_score)

    return {
        protectionIndexGroup, numberOfCompletedTest: check_assure_score_uv, nickname: nickname || '',
        isCompleteTestProtectionIndex, isExcellent, isGood, isInsufficient
    }
}

function convertProtectionIndex(protectionIndex: UserInfo['assure_score']) {
    const isCompleteTestProtectionIndex = protectionIndex !== null
    const protectionIndexRate = Number(protectionIndex) / 60
    const isExcellent = protectionIndexRate >= 0.85
    const isGood = protectionIndexRate >= 0.6 && protectionIndexRate < 0.85
    const isInsufficient = protectionIndexRate < 0.6
    const protectionIndexGroup = String(protectionIndex).split("")

    return {isCompleteTestProtectionIndex, isExcellent, isGood, isInsufficient, protectionIndexGroup}
}

const fetchAddressAndUpdateLocation = wrapWithSerialization(wrapWithMemoryCache(async (params: Location) => {
    return await http.post('/user/updatelocation', params)
}, {timeoutInMillisecond: 2000}))

export const updateUserLocation = wrapWithOverrideError(async function (params: {
    longitude: number
    latitude: number
}) {
    const {longitude, latitude} = params
    const {province, city} = await fetchAddressAndUpdateLocation({longitude: String(longitude), latitude: String(latitude)})
    return {province: province || '', city: city || ''}
}, new APIError('更新当前位置失败'))

type PersonalInfo = API['/user/updateInfo']['params']
export async function modifyPersonalInfo(params: Pick<PersonalInfo, 'nickname'> & {
    profilePhoto: PersonalInfo['avatar']
    phoneNumber: PersonalInfo['phone']
    realName: PersonalInfo['name']
    identityCard: PersonalInfo['id_card']
}) {
    const { nickname, profilePhoto, realName, phoneNumber, identityCard } = params
    const avatar = profilePhoto ? await tryToUploadFile(profilePhoto) : ''
    await http.post('/user/updateInfo', {
        nickname: nickname, avatar, name: realName, phone: phoneNumber, id_card: identityCard
    })
}

type PolicyInfo = API['/userinsure/add']['params']
export async function addPolicy(params: Pick<PolicyInfo, 'relation' | 'premium' | 'deadline'> & {
    insuranceType: PolicyInfo['insure_type']
    theInsured: PolicyInfo['insured_name']
    productName: PolicyInfo['product_name']
    identityCard: PolicyInfo['id_card']
    insuranceCompany: PolicyInfo['insure_company_name']
    paymentMethod: PolicyInfo['pay_type']
    paymentDuration: PolicyInfo['pay_during_year']
    sumInsured: Policy['insure_amount']
    effectiveDate: PolicyInfo['effective_date']
    policyNumber: PolicyInfo['insure_id']
    remarks: PolicyInfo['notes']
    documentAndPhoto: PolicyInfo['doc']
}) {
    const {
        insuranceType, theInsured, relation, productName, identityCard, insuranceCompany,
        paymentMethod, paymentDuration, premium: originalPremium, sumInsured: originalSumInsured,
        effectiveDate, deadline, policyNumber, remarks, documentAndPhoto,
    } = params
    const premium = numeral(originalPremium).format('0.00')
    const sumInsured = numeral(originalSumInsured).format('0.00')
    const doc = await Promise.all(documentAndPhoto.map(tryToUploadFile))

    await http.post('/userinsure/add', {
        insure_type: insuranceType, insured_name: theInsured, relation, product_name: productName, id_card: identityCard,
        insure_company_name: insuranceCompany, pay_type: paymentMethod, pay_during_year: paymentDuration, premium,
        insure_amount: sumInsured, effective_date: effectiveDate, deadline, insure_id: policyNumber,
        notes: remarks, doc
    })
}
export async function queryInsuranceProductInfo(params: Pick<API['/service/proudct/sugrec']['params'], 'pageSize'> & {
    searchLabel: '保险公司' | '产品名称' | '险种'
    searchContent: API['/service/proudct/sugrec']['params']['key']
    associationCondition: Partial<{
        insuranceType: API['/service/proudct/sugrec']['params']['addicondition']['insure_type']
        productName: API['/service/proudct/sugrec']['params']['addicondition']['product_name']
        insuranceCompany: API['/service/proudct/sugrec']['params']['addicondition']['insure_company_name']
    }>
    currentPage: number
}) {
    const {searchLabel, searchContent: key, associationCondition, pageSize, currentPage} = params
    const need_column = ({
        '保险公司': 'insure_company_name',
        '产品名称' : 'product_name',
        '险种': 'insure_type'
    } as const)[searchLabel]
    const {list, pagination} = await http.post('/service/proudct/sugrec', {
        pageSize, current: currentPage, need_column, key,
        addicondition: Object.fromEntries(Object.entries({
            product_name: associationCondition.productName,
            insure_type: associationCondition.insuranceType,
            insure_company_name: associationCondition.insuranceCompany
        }).filter(([_, value]) => value))
    })
    const isEmpty = Number(pagination.total) === 0
    const totalCount = Number(pagination.total)
    return {
        isEmpty, totalCount,
        noMoreToLoad: !isEmpty && (currentPage * pageSize >= totalCount),
        options: list.map(item => ({label: item, value: item}))
    }
}

export async function fetchPoliciesInfoFilterByRelation(){
    const originalPolicies = await http.post('/userinsure/querybyuid')
    const policies = originalPolicies.map(convertPolicy)
    const wholePolicies = {title: '全部', policies}
    const personalPolicies = {title: '自己', policies: policies.filter(({relation}) => relation === '自己')}
    const partnerPolicies = {title: '伴侣', policies: policies.filter(({relation}) => relation === '伴侣')}
    const childrenPolicies = {title: '孩子', policies: policies.filter(({relation}) => relation === '孩子')}
    const parentPolicies = {title: '父母', policies: policies.filter(({relation}) => relation === '父母')}
    const otherPolicies = {title: '其他', policies: policies.filter(({relation}) => !['自己', '伴侣', '孩子', '父母'].includes(relation))}
    return [wholePolicies, personalPolicies, partnerPolicies, childrenPolicies, parentPolicies, otherPolicies]
        .map((policiesInfo) => ({...policiesInfo, defaultActive: policiesInfo.title === '全部', isEmpty: policiesInfo.policies.length === 0}))
}

export async function fetchPolicyDetail(params: {
    policyId: string
}) {
    const { policyId } = params
    const policy = await http.post('/userinsure/queryone', {id: Number(policyId)})
    return convertPolicy(policy)
}


export async function fetchPolicyFileRecognitionResults(filePath: string) {
    const {
        insure_type, insured_name = '', relation = '', product_name = '',
        id_card = '', insure_company_name= '', pay_type, pay_during_year,
        premium: premiumCount, insure_amount, effective_date, deadline,
        insure_id = ''
    } = await wrapWithOverrideError(
        async () => await http.post('/service/recognizeInsurance', {
            url: filePath
        }),
        new APIError('文件识别失败')
    )()
    const validInsuranceTypeType = ['健康保险-医疗', '健康保险-重疾', '年金保险', '人寿保险', '人寿保险-两全保险', '委托管理业务', '意外伤害保险']
    const insuranceType = insure_type ? validInsuranceTypeType.find(item => item === insure_type || item.includes(insure_type)) : ''
    const validPaymentMethods = ['趸交', '1年', '3年', '5年', '10年', '20年', '30年']
    const paymentMethod = pay_type ? validPaymentMethods.find(item => item === pay_type || item.includes(pay_type)) : ''
    const [paymentDuration, premium, sumInsured] = [pay_during_year, premiumCount, insure_amount].map(item => item ? parseInt(item) : item)
    const [effectiveDate, deadlineText] = [effective_date, deadline].map(dateString => {
        const regex = /(\d{4}-\d{2}-\d{2})/
        const match = dateString?.match(regex)
        return match ? match[0] : ''
    })
    return {
        insuranceType, theInsured: insured_name, relation, productName: product_name,
        identityCard: String(id_card), insuranceCompany: insure_company_name, paymentMethod, paymentDuration, premium, sumInsured,
        policyNumber: insure_id, effectiveDate, deadlineText: deadline === '终身' ? deadline : deadlineText
    }
}

function convertPolicy(policy: Policy) {
    const {
        id, insure_type, insured_name, relation, product_name, id_card, insure_company_name,
        pay_type, pay_during_year, premium, insure_amount, effective_date, deadline,
        insure_id, notes, doc, policySource
    } = policy

    const sumInsured = (Number(insure_amount) / 10000) + '万'
    const isHealthInsuranceInMedical = insure_type === '健康保险-医疗'
    const isHealthInsuranceInSeriousIllness = insure_type === '健康保险-重疾'
    const isAnnuityInsurance = insure_type === '年金保险'
    const isLifeInsurance = insure_type === '人寿保险'
    const isLifeInsuranceInBoth = insure_type === '人寿保险-两全保险'
    const isEntrustedManagementService = insure_type === '委托管理业务'
    const isAccidentInsurance = insure_type === '意外伤害保险'
    const deadlineText = deadline === '终身' ? '' : dayjs(deadline).format('YYYY年M月D日到期')
    return {
        policyId: id, insuranceType: insure_type, theInsured: insured_name, relation, productName: product_name, identityCard: String(id_card),
        insuranceCompany: insure_company_name, paymentMethod: pay_type, paymentDuration: pay_during_year, premium,
        sumInsured, effectiveDate: effective_date, deadlineText, policyNumber: insure_id,
        remarks: notes, documentAndPhoto: doc, policySource,
        isHealthInsuranceInMedical, isHealthInsuranceInSeriousIllness, isAnnuityInsurance, isLifeInsurance, isLifeInsuranceInBoth,
        isEntrustedManagementService, isAccidentInsurance
    }
}

export async function fetchPolicyDetailInEdit(params: {
    policyId: string
}) {
    const { policyId } = params
    const policy = await http.post('/userinsure/queryone', {id: Number(policyId)})
    const {
        insure_type, insured_name, relation, product_name, id_card, insure_company_name,
        pay_type, pay_during_year, premium, insure_amount, effective_date, deadline,
        insure_id, notes, doc
    } = policy
    return {
        insuranceType: insure_type,
        theInsured: insured_name,
        relation,
        productName: product_name,
        identityCard: String(id_card),
        insuranceCompany: insure_company_name,
        paymentMethod: pay_type,
        paymentDuration: pay_during_year,
        premium,
        sumInsured: insure_amount,
        effectiveDate: effective_date,
        deadline,
        policyNumber: insure_id,
        remarks: notes,
        documentAndPhoto: doc
    }
}

export async function submitRequirement(params:{
    buyingFor: string[]
    insuranceType: string[]
    occupation: string
    remark: string
}) {
    const { buyingFor, insuranceType, occupation, remark } = params
    await http.post('/userneed/submit', {
        insured_people: buyingFor.join('|'), insure_type: insuranceType.join(","), budget: occupation, other: remark
    })
}

export async function deletePolicy(policyId: string) {
    await http.post('/userinsure/del', {id: policyId})
}

type ModifyPolicyInfo = API['/userinsure/update']['params']
export async function modifyPolicy(params: Pick<ModifyPolicyInfo, 'relation' | 'premium' | 'deadline'> & {
    id: string,
    insuranceType?: ModifyPolicyInfo['insure_type']
    theInsured?: ModifyPolicyInfo['insured_name']
    productName?: ModifyPolicyInfo['product_name']
    identityCard?: ModifyPolicyInfo['id_card']
    insuranceCompany?: ModifyPolicyInfo['insure_company_name']
    paymentMethod?: ModifyPolicyInfo['pay_type']
    paymentDuration?: ModifyPolicyInfo['pay_during_year']
    sumInsured?: ModifyPolicyInfo['insure_amount']
    effectiveDate?: ModifyPolicyInfo['effective_date']
    policyNumber?: ModifyPolicyInfo['insure_id']
    remarks?: ModifyPolicyInfo['notes']
    documentAndPhoto?: ModifyPolicyInfo['doc']
}) {
    const {
        id, insuranceType, theInsured, relation, productName, identityCard, insuranceCompany,
        paymentMethod, paymentDuration, premium: originalPremium, sumInsured: originalSumInsured,
        effectiveDate, deadline, policyNumber, remarks, documentAndPhoto,
    } = params
    const premium = originalPremium && numeral(originalPremium).format('0.00')
    const sumInsured = originalSumInsured && numeral(originalSumInsured).format('0.00')
    const doc = await Promise.all((documentAndPhoto || []).map(tryToUploadFile))
    await http.post('/userinsure/update', {
        id: Number(id), relation, premium, insure_type: insuranceType, insured_name: theInsured, product_name: productName, id_card: identityCard,
        deadline, insure_company_name: insuranceCompany, pay_type: paymentMethod, pay_during_year: paymentDuration,
        insure_amount: sumInsured, effective_date: effectiveDate, insure_id: policyNumber, notes: remarks, doc
    })
}

export async function fetchClientAccountInformation() {
    const {phone, name, id_card, id_card_type} = await http.post('/user/info')
    const isRealNameAuthenticated = Boolean(id_card)
    const certificateType = id_card_type
    const [phoneNumber, realName, identificationNumber] = [phone, name, id_card].map((value) => value || '')
    return {isRealNameAuthenticated, certificateType, phoneNumber, realName, identificationNumber}
}

export async function fetchInsuranceRecommendations(productType?: API['/product/insureRecommend']['params']['product_type']){
    const insuranceRecommendations = await http.post('/product/insureRecommend', {
        product_type: productType || ''
    })
    return {
        recommendations: insuranceRecommendations.map(item => {
            const {product_img_url, recommendReason, agent, mate_degree, p_id, product_name} = item
            return {
                userId: agent.im_user_id,
                agentName: agent.name,
                coverUrl: product_img_url && product_img_url.length > 0 ? product_img_url[0] : '',
                avatar: agent.bus_card_url,
                reason: recommendReason?.map(({text, highLight}) => {
                    return {indicator: text.replace(highLight, ''), description: highLight}
                }) || [],
                matchedDegree: numeral(mate_degree * 100).format('0.[0]') + '%',
                productId: String(p_id),
                productName: product_name
            }
        }),
        isEmpty: insuranceRecommendations.length === 0
    }
}

export async function fetchExpertConsultations(){
    const expertConsultations = await http.post('/product/one2oneRecommend')
    return {
        consultations: expertConsultations.map(item => {
            const {price = 0, product_img_url, agent, p_id, is_excuting, is_free_current} = item
            const isFree = is_free_current || price === 0
            return {
                isFree, isPurchased: is_excuting,
                userId: agent.im_user_id,
                price: isFree ? '限免' : `¥${price / 100}`,
                score: agent.service_score,
                coverUrl: product_img_url,
                consultationCategories: agent.tags,
                productId: String(p_id)
            }
        }),
        isEmpty: expertConsultations.length === 0
    }
}

export const fetchAgentInformation = wrapWithSerialization(wrapWithMemoryCache(async function (agentId: string, params?: {
    includeAllProductInfo: boolean
}) {
    return http.post('/agent/cardInfo', {a_id: Number(agentId), takeProduct: Boolean(params?.includeAllProductInfo)})
}, {
    timeoutInMillisecond: 1000,
    isCacheValid(lastParameters, currentParameters) {
        const [lastAgentId] = lastParameters
        const [currentAgentId] = currentParameters
        return lastAgentId === currentAgentId
    },
}))

export async function fetchAgentProfileForContactInformation(agentId: string) {
    const {userInfo} = await fetchAgentInformation(agentId)
    return convertAgentProfile(userInfo)
}

export async function fetchAgentProfileForAgentProducts(agentId: string) {
    const {userInfo} = await fetchAgentInformation(agentId, {includeAllProductInfo: true})
    return convertAgentProfile(userInfo)
}

function convertAgentProfile(agentProfile: API['/agent/cardInfo']['data']['userInfo']) {
    const {
        avatar, name, company, tags, user_type, bus_license_code,
        introduce, honor, im_user_id: userId, check_status
    } = agentProfile
    const isVIP = user_type !== UserType.NormalUser

    const individualHonours = honor?.map((individualHonour, index) => ({
        individualHonour, serialNumber: numeral(index + 1).format('00')
    })) || []
    const isProfessionalCertification = check_status === 2 || check_status === 4
    return {
        avatar: avatar || '', realName: name || '', isAlreadyRealNameAuthentication: Boolean(name), practiceNumber: bus_license_code,
        personalizedSignature: introduce || '', subordinateCompany: company || '', individualHonours, individualLabels: tags || [],
        isVIP, userId, userType: user_type, isProfessionalCertification
    }
}

export async function fetchClientEvaluation(agentId: string) {
    const { userInfo, impression } = await fetchAgentInformation(agentId)
    const { service_score, service_uv, work_year } = userInfo
    const impressions = impression.map(({id, impression, like_count, is_like}) => ({
        id, impressionDescription: impression, impressionAgreeCount: `×${like_count > 999 ? '999+' : like_count}`, isLiked: is_like
    }))
    const evaluationCustomerCount = impression.reduce((sum, {like_count}) => sum + Number(like_count), 0)
    const evaluationCustomerCountText = `${evaluationCustomerCount > 999 ? '999+' : evaluationCustomerCount}用户点评`
    const professionalScore = numeral(service_score).format('0.00')
    const [professionalScoreBeforeTheDecimalPoint, professionalScoreAfterTheDecimalPoint] = professionalScore.split('.')
    const clientCountText = Number(service_uv) > 9999 ? '9999+' : service_uv || 0
    return {
        professionalScoreBeforeTheDecimalPoint, professionalScoreAfterTheDecimalPoint, clientCountText,
        workYear: work_year || 0, impressions, evaluationCustomerCountText
    }
}

export async function fetchTopThreeProducts(agentId: string) {
    const { recommendProduct } = await fetchAgentInformation(agentId)
    return recommendProduct.map(({id, product_img_url, product_name}) => ({
        productImage: product_img_url[0] || '', productName: product_name, productId: id
    }))
}

export async function fetchEvaluationDetail(agentId: string, params: Pick<API['/order/remarklist']['params'], 'pageSize'> & {
    currentPage: API['/order/remarklist']['params']['current']
}) {
    const { userInfo } = await fetchAgentInformation(agentId)
    const { service_score } = userInfo

    const { currentPage, pageSize } = params
    const {list, pagination} = await http.post('/order/remarklist', {
        current: currentPage, pageSize, a_id: Number(agentId)
    })
    const evaluations = list.map(({order_id, remark, remark_time, nickname, avatar, is_hide_name, score}) => {
        const remarkTime = dayjs(remark_time).format('YYYY.M.D HH:MM')
        return {
            orderId: order_id, remarkContent: remark, remarkTime, nickname, profilePhoto: avatar || '',
            isAnonymousUser: is_hide_name, evaluationScore: score
        }
    })
    const isEmpty = Number(pagination.total) === 0
    const isAllDataLoaded = !isEmpty && list.length === 0

    return {
        professionalScore: numeral(service_score).format('0.00'), evaluations, totalCount: Number(pagination.total),
        isEmpty, isAllDataLoaded
    }
}

export async function fetchChatConversations() {
    const clientUserInfo = await uni.getStorageSync('clientUserInfo')
    if(!clientUserInfo) return []
    const chat = await readyForTencentIMService()
    let conversationList: Awaited<ReturnType<typeof chat.getConversationList>>['data']['conversationList'] = []
    while (true) {
        let isSyncCompleted = false
        ;({data: {conversationList, isSyncCompleted}} = await chat.getConversationList({type: TencentCloudChat.TYPES.CONV_C2C}))
        if (isSyncCompleted) break
        await new Promise(resolve => setTimeout(resolve, 1000))
    }
    const userIds = conversationList.map(({userProfile: {userID}}) => userID)
    const userProfiles = await http.post('/conversationgroup/infolist', {im_user_ids: userIds})
    return conversationList.map(({lastMessage, conversationID, unreadCount: rawUnreadCount, userProfile: {userID: userId}}, index) => {
        const conversationId = conversationID
        const avatar = userProfiles[index]?.avatar || ''
        const nickname = userProfiles[index]?.nickname || ''
        const {lastTime, messageForShow} = lastMessage
        const token = dayjs(lastTime * 1000).isSame(dayjs(), 'date') ? 'HH:mm' : 'MM-DD'
        const recentMessage = messageForShow
        const recentMessageTime = dayjs(lastTime * 1000).format(token)
        const isStarAgent = Boolean(userProfiles[index]?.is_star)
        const unreadCount = rawUnreadCount > 99 ? '99+' : String(rawUnreadCount)
        const hasUnreadMessages = rawUnreadCount > 0
        return {conversationId, avatar, nickname, userId, recentMessage, recentMessageTime, isStarAgent, unreadCount, hasUnreadMessages}
    })
}

export async function fetchAgentAllProducts(agentId: string) {
    const { product, userInfo } = await fetchAgentInformation(agentId, {includeAllProductInfo: true})
    const isEmpty = !product?.length
    const { im_user_id } = userInfo
    const products = product?.map(({product_name, product_img_url, price, id}) => ({
        productName: product_name, productImage: product_img_url[0] || '', price, userId: im_user_id, productId: String(id)
    })) || []
    const productAmount = products?.length || 0
    return {isEmpty, products, productAmount: `( ${productAmount}个 )`}
}

export async function fetchChatC2CConversationProfile(userId: string) {
    const {userIdOfTencentInstantMessagingService} = await loginByWechatMiniProgramPhoneNumberAuthentication()
    const userProfiles = await http.post('/conversationgroup/infolist', {im_user_ids: [userIdOfTencentInstantMessagingService, userId]})
    const [from, to] = userProfiles.map((userProfile) => {
        const avatar = userProfile?.avatar || ''
        const nickname = userProfile?.nickname || ''
        const u_id = userProfile?.u_id || ''
        const a_id = userProfile?.a_id || ''
        return {avatar, nickname, u_id, a_id}
    })
    return {from: {...from, userId: userIdOfTencentInstantMessagingService}, to: {...to, userId}}
}

export async function modifySupplementaryInfo(params: {
    annualIncome: UserSupplementaryInfo['annual_income']
    socialSecurity: UserSupplementaryInfo['social_security']
    commercialMedicalInsurance: UserSupplementaryInfo['commercial_medical_insurance']
    overSeaMedicalInsurance: UserSupplementaryInfo['overseas_medical_insurance']
    monthlyBasicLivingExpenses: UserSupplementaryInfo['monthly_basic_living_expenses']
    expectedChildEducationCosts: UserSupplementaryInfo['expected_child_education_expenses']
    expectedParentalSupportCosts: UserSupplementaryInfo['expected_parent_support_expenses']
    annualChildEducationCosts: UserSupplementaryInfo['yearly_child_education_expenses']
    annualRetirementSavings: UserSupplementaryInfo['yearly_olde_age_expenses']
    householdDebt: UserSupplementaryInfo['household_debt']
    expectedMonthlyAmount: UserSupplementaryInfo['expected_month_receive_amount']
    totalAmountOfAnnuity: UserSupplementaryInfo['had_annuity_amount']
}) {
    const {
        annualIncome, socialSecurity, commercialMedicalInsurance, overSeaMedicalInsurance, monthlyBasicLivingExpenses,
        expectedChildEducationCosts, expectedParentalSupportCosts, annualChildEducationCosts, annualRetirementSavings,
        householdDebt, expectedMonthlyAmount, totalAmountOfAnnuity
    } = params
    await http.post('/user/updateInfo', {
        annual_income: annualIncome, social_security: socialSecurity, commercial_medical_insurance: commercialMedicalInsurance,
        overseas_medical_insurance: overSeaMedicalInsurance, monthly_basic_living_expenses: monthlyBasicLivingExpenses,
        expected_child_education_expenses: expectedChildEducationCosts, expected_parent_support_expenses: expectedParentalSupportCosts,
        yearly_child_education_expenses: annualChildEducationCosts, yearly_olde_age_expenses: annualRetirementSavings,
        household_debt: householdDebt, expected_month_receive_amount: expectedMonthlyAmount,
        had_annuity_amount: totalAmountOfAnnuity
    })
}

export async function likeAgentImpression(params: {
    agentId: string
    impressionId: ImpressionLike['impression_id']
}) {
    const { agentId, impressionId } = params
    await http.post('/agent/impress/like', {a_id: Number(agentId), impression_id: impressionId})
}

export async function cancelLikeAgentImpression(params: {
    agentId: string
    impressionId: ImpressionLike['impression_id']
}) {
    const { agentId, impressionId } = params
    await http.post('/agent/impress/cancellike', {a_id: Number(agentId), impression_id: impressionId})
}

export async function fetchUserSupplementaryInfo() {
    const {
        annual_income, social_security, commercial_medical_insurance, overseas_medical_insurance, monthly_basic_living_expenses,
        expected_child_education_expenses, expected_parent_support_expenses, yearly_child_education_expenses, yearly_olde_age_expenses,
        household_debt, expected_month_receive_amount, had_annuity_amount
    } = await http.post('/user/additionalinfo')

    return {
        annualIncome: annual_income || '',
        socialSecurity: social_security || '',
        commercialMedicalInsurance: commercial_medical_insurance || '',
        overSeaMedicalInsurance: overseas_medical_insurance || '',
        monthlyBasicLivingExpenses: monthly_basic_living_expenses || '',
        expectedChildEducationCosts: expected_child_education_expenses || '',
        expectedParentalSupportCosts: expected_parent_support_expenses || '',
        annualChildEducationCosts: yearly_child_education_expenses || '',
        annualRetirementSavings: yearly_olde_age_expenses || '',
        householdDebt: household_debt || '',
        expectedMonthlyAmount: expected_month_receive_amount || '',
        totalAmountOfAnnuity: had_annuity_amount || ''
    }
}

export async function queryCurrentDialogueOrder(userId: string) {
    const {userIdOfTencentInstantMessagingService} = await loginByWechatMiniProgramPhoneNumberAuthentication()
    const {order_id, type, need_id} = await http.post('/order/current', {u_im_user_id: userIdOfTencentInstantMessagingService, a_im_user_id: userId})
    const orderId = String(order_id)
    return {orderId, orderType: type, needId: need_id}
}

export async function finishCurrentDialogueOrder(userId: string) {
    const {userIdOfTencentInstantMessagingService} = await loginByWechatMiniProgramPhoneNumberAuthentication()
    await http.post('/order/finish', {u_im_user_id: userIdOfTencentInstantMessagingService, a_im_user_id: userId})
}

export async function createTradingOrderForDonation(params: {
    donationAmount: string
    agentId: string
    orderNumber: string
}): Promise<UniApp.RequestPaymentOptions>{
    const {donationAmount, agentId, orderNumber} = params
    const paymentInfo =  await http.post('/pay/prepay', {
        order_type: PaymentPurpose.TippingForAgent, order_id: orderNumber,
        to_a_id: Number(agentId), price: Number(donationAmount) * 100
    })
    return {...paymentInfo, provider: 'wxpay', orderInfo: ''}
}

export async function queryAgentWhoHasAcceptedRequirement() {
    if (!isWechatMiniProgramPhoneNumberAuthenticated()) throw new APIError('未认证登录')
    const {popup, need_poll} = await http.post('/userpopup/getone')
    const avatar = popup?.agent.avatar || ''
    const realName = popup?.agent.name || ''
    const isCompleteRealNameAuthentication = Boolean(realName)
    const tags = popup?.agent.tags || []
    const serviceCount = popup?.agent.service_uv ? Number(popup.agent.service_uv) : 0
    const score = popup?.agent.service_score || ''
    const greeting = popup?.content || ''
    const userId = popup?.agent.im_user_id || ''
    const hasNotUnreceivedRequirement = !need_poll
    const isReceived = Boolean(popup)
    const isVIP = typeof popup?.agent.user_type === 'number' && popup.agent.user_type !== UserType.NormalUser
    const popupId = popup?.popup_id
    const isProfessionalCertification = popup?.agent.check_status === AuthenticationAuditStatus.Approved
    const agentId = popup?.agent.a_id
    return {
        avatar, realName, isCompleteRealNameAuthentication, tags, serviceCount, score, greeting, userId,
        hasNotUnreceivedRequirement, isReceived, isVIP, popupId, isProfessionalCertification, agentId
    }
}

export async function acceptRequestToReceiveRequirement() {
    const {popupId} = await queryAgentWhoHasAcceptedRequirement()
    if(!popupId) return
    await http.post('/userpopup/reply', {popup_id: popupId!, reply_type: 1})
}

export async function refuseRequestToReceiveRequirement() {
    const {popupId} = await queryAgentWhoHasAcceptedRequirement()
    if(!popupId) return
    await http.post('/userpopup/reply', {popup_id: popupId!, reply_type: 2})
}

export async function fetchProductDetail(productId: string) {
    const product = await http.post('/product/queryone', {id: Number(productId)}) as Extract<API['/product/queryone']['data'], {type: '1V1明星咨询服务'}>
    const { product_img_url, product_name, agent, price, is_free_current, is_excuting, type, insure_company_name, insure_responsibility,
        risk_warn_content, term_file_url, is_free} = product
    const { name, avatar, service_score, im_user_id, user_type, a_id } = agent
    const isFree = is_free_current || price === 0
    const productType = type as '1V1明星咨询服务' | TypesOfInsuranceProduct
    const needToPurchase = !is_excuting && productType === '1V1明星咨询服务'
    const insuranceCompanyName = insure_company_name
    const insuranceLiability = insure_responsibility
    const riskAdvisory = risk_warn_content
    const terms = term_file_url || ''
    const insuranceProductType = type
    const isFreeInsurance = !!is_free
    return {
        insuranceCompanyName, insuranceLiability, riskAdvisory,
        terms, insuranceProductType, isFreeInsurance,
        productPicture: product_img_url || [],
        productImage: product_img_url[0] || '', productName: product_name,
        agentName: name, agentProfilePhoto: avatar || '',
        agentServiceScore: numeral(service_score).format('0.00'),
        agentUserId: im_user_id,
        isAgentRealNameAuthentication: Boolean(name),
        isAgentVip: user_type !== UserType.NormalUser,
        agentId: String(a_id),
        isFree, needToPurchase, productType,
        price: isFree ? '限免' : `¥${price / 100}`
    }
}

export async function fetchUserHasRealNameAuthenticationInfo() {
    const { userInfo } = await fetchModulesInHomePage()
    const {name, id_card} = userInfo
    return !(name === null || id_card === null)
}

export async function createTradingOrderForOneToOneExpertConsultation(params: {
    productId: string
}): Promise<UniApp.RequestPaymentOptions>{
    const {productId} = params
    const paymentInfo =  await http.post('/pay/prepay', {
        order_type: PaymentPurpose.AgentProductPurchase, p_id: Number(productId)
    })
    return {...paymentInfo, provider: 'wxpay', orderInfo: ''}
}

export async function createTradingOrderForFreeOrder(productId: string) {
    await http.post('/order/createConsultOrder', {p_id: Number(productId)})
}

export async function createTradingOrderForOrder(params: {
    orderNumber: string
}): Promise<UniApp.RequestPaymentOptions>{
    const {orderNumber} = params
    const paymentInfo =  await http.post('/pay/prepay', {
        order_type: PaymentPurpose.AgentProductPurchase, order_id: orderNumber
    })
    return {...paymentInfo, provider: 'wxpay', orderInfo: ''}
}


export async function getMiniClientAppQRCode(params: {
    platformType: 1 | 2,
    pagePath: string,
    sendData?: Record<string, any>
}): Promise<string> {
    const { userInfo } = await fetchModulesInPersonalCenterPage()
    const { u_id } = userInfo
    const {platformType, pagePath, sendData} = params
    return http.post('/service/getQRCode', {platform_type: platformType, path: pagePath, params: {shareUid: String(u_id), ...sendData}})
}

export async function fetchDemandPageList() {
    const demand = await http.post('/userneed/user_list')
    const isEmpty = !demand?.length
    const demands = demand?.filter(v => !v.is_delete).map(({need_id, u_id, insured_people, insure_type, budget, other, status, insert_time}, index, array) => ({
        demandId: need_id, userId: u_id, buyingFor: insured_people.split("|").join("、"), insuranceType: insure_type.split("|").join("、"),
        occupation: budget, remark: other, demandStatus: status,publishTime: dayjs(insert_time).format('YYYY-MM-DD HH:mm'), index: array.length - index,
        shouldNotify: (() => {
            const insert = dayjs(insert_time)
            const now = dayjs()
            const hour = insert.hour()
            let notifyTime
            if (hour >= 20 || hour < 8) {
                notifyTime = insert
                    .add(hour >= 20 ? 1 : 0, "day")
                    .hour(12)
                    .minute(0)
                    .second(0)
            } else {
                const tmp = insert.add(2, "hour")
                if (tmp.hour() >= 20) {
                    notifyTime = insert.add(1, "day").hour(12).minute(0).second(0)
                } else {
                    notifyTime = tmp
                }
            }
            return now.isAfter(notifyTime)
        })()
    })) || []
    return { isEmpty, demands }
}

export async function deleteUserDemand(params: {
    demandId: number
}) {
    const { demandId } = params
    await http.post('/userneed/del', {need_id: demandId})
}

export async function updateRequirement(params:{
    buyingFor: string[]
    insuranceType: string[]
    occupation: string
    remark: string,
    demandId: number
}) {
    const { buyingFor, insuranceType, occupation, remark, demandId} = params
    await http.post('/userneed/update', {
        insured_people: buyingFor.join('|'), insure_type: insuranceType.join(","), budget: occupation, other: remark, need_id: demandId
    })
}

export async function closeUserNeed(params: {
    need_id: number
    status: number
}) {
    const { need_id, status } = params
    await http.post('/userneed/close_need', {need_id, status})
}
