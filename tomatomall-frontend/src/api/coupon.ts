import { axios } from '../utils/request';
import { COUPON_MODULE } from './_prefix';
interface Coupon {
    id: number;
    code: string;
    discountAmount: number;
    minPurchaseAmount?: number;
    validFrom?: string;
    validTo?: string;
    userId?: number;
    status: string;
}

interface CouponForm {
    code: string;
    discountAmount: number;
    minPurchaseAmount?: number;
    validFrom?: string;
    validTo?: string;
    userId?: number;
    status: string;
}

/**
 * 获取用户可用优惠券
 * @param userId 用户ID
 */
export const getAvailableCoupons = (userId: number) => {
    return axios.get(`${COUPON_MODULE}/coupons/available?userId=${userId}`)
        .then(res => res.data);
}

/**
 * 创建优惠券
 * @param coupon 优惠券表单数据
 */
export const createCoupon = (coupon: CouponForm) => {
    return axios.post(`${COUPON_MODULE}/coupons`, coupon)
        .then(res => res.data);
}

/**
 * 验证优惠券
 * @param code 优惠券代码
 * @param userId 用户ID
 * @param amount 订单金额
 */
export const validateCoupon = (code: string, userId: number, amount: number) => {
    return axios.get(`${COUPON_MODULE}/coupons/validate?code=${code}&userId=${userId}&amount=${amount}`)
        .then(res => res.data);
}