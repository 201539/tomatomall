import { axios } from '../utils/request';
import { LOGISTICS_MODULE } from './_prefix';
interface Logistics {
    id: number;
    orderId: number;
    trackingNumber: string;
    carrier: string;
    status: string;
    lastUpdateTime: string;
}

interface LogisticsForm {
    orderId: number;
    trackingNumber: string;
    carrier: string;
    status: string;
}

/**
 * 获取订单物流信息
 * @param orderId 订单ID
 */
export const getLogisticsByOrder = (orderId: number) => {
    return axios.get(`${LOGISTICS_MODULE}/logistics/order/${orderId}`)
        .then(res => res.data);
}

/**
 * 更新物流状态
 * @param id 物流ID
 * @param status 新状态
 */
export const updateLogisticsStatus = (id: number, status: string) => {
    return axios.patch(`${LOGISTICS_MODULE}/logistics/${id}/status`, { status })
        .then(res => res.data);
}