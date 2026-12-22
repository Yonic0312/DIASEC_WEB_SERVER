import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const emptyItem = () => ({ title: '', linkUrl: '', imageUrl: '' });

const Admin_MainInstagram = () => {
    const API = process.env.REACT_APP_API_BASE;
    const [items, setItems] = useState([emptyItem()]);
    const [loading, setLoading] = useState(true);
    const [uploadingIndex, setUploadingIndex] = useState(null);
    const savedUrlsRef = useRef(new Set());
    const itemsRef = useRef(items);
    itemsRef.current = items;

    useEffect(() => {
        const controller = new AbortController();

        (async () => {
            try {
                const { data } = await axios.get(`${API}/site-setting/main-instagram`, {
                    signal: controller.signal,
                });
                const list = Array.isArray(data) ? data : [];
                savedUrlsRef.current = new Set(list.map((item) => (item.imageUrl || '').trim()).filter(Boolean));
                setItems(list.length > 0 ? list : [emptyItem()]);
            } catch (err) {
                if (err?.name === 'CanceledError') return;
                console.error(err);
                toast.error('인스타그램 목록을 불러오지 못했습니다.');
            } finally {
                setLoading(false);
            }
        })();

        return () => controller.abort();
    }, [API]);

    const updateItem = (index, field, value) => {
        setItems((prev) =>
            prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
        );
    };

    const toPayload = (list) => list
        .map((item) => ({
            title: (item.title || '').trim(),
            linkUrl: (item.linkUrl || '').trim(),
            imageUrl: (item.imageUrl || '').trim(),
        }))
        .filter((item) => item.linkUrl && item.imageUrl);

    const persist = async (list) => {
        const { data } = await axios.post(
            `${API}/admin/site-setting/main-instagram`,
            { items: toPayload(list) },
            { withCredentials: true }
        );
        if (!data?.success) {
            throw new Error('반영에 실패했습니다.');
        }
        const saved = Array.isArray(data.items) ? data.items : [];
        savedUrlsRef.current = new Set(saved.map((item) => (item.imageUrl || '').trim()).filter(Boolean));
    };

    const discardImage = async (url) => {
        const target = (url || '').trim();
        if (!target.includes('/uploads/instagram/')) return;
        await axios.post(
            `${API}/admin/site-setting/main-instagram/image/delete`,
            { url: target },
            { withCredentials: true } 
        );
    };

    const addItem = () => {
        setItems((prev) => [...prev, emptyItem()]);
    };

    const uploadImage = async (index, file) => {
        if (!file) return;
        const replacedUrl = (itemsRef.current[index]?.imageUrl || '').trim();
        const formData = new FormData();
        formData.append('file', file);

        setUploadingIndex(index);
        try {
            const { data } = await axios.post(
                `${API}/admin/site-setting/main-instagram/image`,
                formData,
                {
                    withCredentials: true,
                    headers: { 'Content-Type' : 'multipart/form-data' },
                }
            );
            const imageUrl = typeof data === 'string' ? data : '';
            const next = itemsRef.current.map((item, i) =>
                i === index ? { ...item, imageUrl } : item
            );
            setItems(next);
            
            try {
                if ((next[index].linkUrl || '').trim()) {
                    await persist(next);
                    toast.success('썸네일을 반영했습니다.');
                } else {
                    toast.success('썸네일을 올렸습니다. 링크를 입력하면 메인에 반영됩니다.');
                }
            } catch (err) {
                setItems(itemsRef.current.map((item, i) =>
                    i === index ? { ...item, imageUrl: replacedUrl } : item
                ));
                await discardImage(imageUrl);
                throw err;
            }
            const stillUsed = next.some((item, i) =>
                i !== index && (item.imageUrl || '').trim() === replacedUrl
            );
            if (replacedUrl && replacedUrl !== imageUrl && !stillUsed) {
                try {
                    await discardImage(replacedUrl);
                } catch (err) {
                    console.error(err);
                }
            }
        } catch (err) {
            console.error(err);
            toast.error('썸네일 반영에 실패했습니다.');
        } finally { 
            setUploadingIndex(null);
        }
    };

    const commitItems = async (list) => {
        const dropsSavedImage = list.some((item) => {
            const url = (item.imageUrl || '').trim();
            const link = (item.linkUrl || '').trim();
            return savedUrlsRef.current.has(url) && !link;
        });
        if (dropsSavedImage) {
            toast.error('릴스 링크가 있어야 반영됩니다.');
            return;
        }
        try {
            await persist(list);
        } catch (err) {
            console.error(err);
            toast.error('반영에 실패했습니다');
        }
    };

    const removeItem = async (index) => {
        const removedUrl =items[index]?.imageUrl;
        const next = items.length <= 1
            ? [emptyItem()]
            : items.filter((_, i) => i !== index);
        setItems(next);
        try {
            await persist(next);
            const stillUsed = next.some((item) => (item.imageUrl || '').trim() === (removedUrl || '').trim());
            if (!stillUsed) await discardImage(removedUrl);
        } catch (err) {
            console.error(err);
            setItems(items);
            toast.error('삭제 반영에 실패했습니다.');
        }
    };

    if (loading) {
        return (
            <div className="flex-1 max-w-[900px] pr-4 pb-20 text-sm text-gray-500">
                불러오는 중...
            </div>
        );
    }

    return (
        <div className="flex-1 max-w-[900px] pr-4 pb-20">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">메인 홈 인스타그램 관리</h1>
            <p className="text-sm text-gray-600 mb-6">
                메인 홈 블로그 아래에 릴스로 노출됩니다. 링크와 썸네일이 있으면 바로 반영되고, 항목을 삭제하면 썸네일 파일도 지워집니다.
            </p>

            <div className="space-y-4">
                {items.map((item, index) => (
                    <div
                        key={index}
                        className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-sm font-semibold text-gray-700">릴스 {index + 1}</span>
                            <button
                                type="button"
                                onClick={() => removeItem(index)}
                                className="text-xs text-red-600 hover:text-red-700"
                            >
                                삭제
                            </button>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">릴스 작성자</label>
                                <input 
                                    type="text"
                                    value={item.title}
                                    onChange={(e) => updateItem(index, 'title', e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                                    placeholder="릴스 제목 (선택)"
                                    onBlur={() => commitItems(items)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">릴스 URL</label>
                                <input 
                                    type="url"
                                    value={item.linkUrl}
                                    onChange={(e) => updateItem(index, 'linkUrl', e.target.value)}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                                    placeholder="https://www.instagram.com/reel/..."
                                    onBlur={() => commitItems(items)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">썸네일 이미지</label>
                                <input 
                                    type="file"
                                    accept="image/*"
                                    disabled={uploadingIndex === index}
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        e.target.value = '';
                                        uploadImage(index, file);
                                    }}
                                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                                />
                                {uploadingIndex === index && (
                                    <p className="mt-1 text-xs text-gray-500">올리는 중...</p>
                                )}
                            </div>
                            {item.imageUrl?.trim() && (
                                <img 
                                    src={item.imageUrl.trim()}
                                    alt="미리보기"
                                    referrerPolicy="no-referrer"
                                    className="w-28 aspect-[9/16] object-cover rounded-lg border border-gray-200"
                                    onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                    }}
                                />
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex flex-wrap gap-3 mt-5">
                <button
                    type="button"
                    onClick={addItem}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50"
                >
                    항목 추가
                </button>
            </div>
        </div>
    );
};

export default Admin_MainInstagram;