import { axios } from '../utils/request';
import { BOOKPREVIEW_MODULE } from './_prefix';

// ==================== BookPreview API ====================
interface BookPreview {
    id: number;
    bookId: number;
    content: string;
}

interface BookPreviewForm {
    bookId: number;
    content: string;
}

/**
 * 创建书籍预览
 * @param preview 书籍预览表单数据
 */
export const createBookPreview = (preview: BookPreviewForm) => {
    return axios.post(`${BOOKPREVIEW_MODULE}/book-previews`, preview)
        .then(res => res.data);
}

/**
 * 获取书籍预览
 * @param bookId 书籍ID
 */
export const getBookPreview = (bookId: number) => {
    return axios.get(`${BOOKPREVIEW_MODULE}/book-previews/${bookId}`)
        .then(res => res.data);
}

/**
 * 删除书籍预览
 * @param id 预览ID
 */
export const deleteBookPreview = (id: number) => {
    return axios.delete(`${BOOKPREVIEW_MODULE}/book-previews/${id}`);
}
