import { axios } from '../utils/request';
import { COMMENT_MODULE } from './_prefix';
interface Comment {
    id: number;
    userId: number;
    targetId: number;
    parentId?: number;
    content: string;
    createTime: string;
}

interface CommentForm {
    userId: number;
    targetId: number;
    parentId?: number;
    content: string;
}

/**
 * 获取对象评论
 * @param targetId 目标对象ID
 */
export const getCommentsByTarget = (targetId: number) => {
    return axios.get(`${COMMENT_MODULE}/comments?targetId=${targetId}`)
        .then(res => res.data);
}

/**
 * 创建评论
 * @param comment 评论表单数据
 */
export const createComment = (comment: CommentForm) => {
    return axios.post(`${COMMENT_MODULE}/comments`, comment)
        .then(res => res.data);
}