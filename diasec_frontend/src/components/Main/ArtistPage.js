import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';

const CATEGORIES = [
    { key: 'all', label: '전체' },
    { key: 'photo', label: '사진작가' },
    { key: 'painting', label: '그림작가' },
];

// 섭외 작가가 생기면 이 배열에 넣으면 됩니다.
// { id, name, category: 'photo' | 'painting', imageUrl, intro }
const ARTISTS = [
    { id: 1, name: '테스트 작가', category: 'photo', imageUrl: '', intro: ''},
];

const normalize = (s) =>
    (s ?? '')
        .normalize('NFKC')
        .replace(/[\s\u00A0\u200B\uFEFF]+/g, '')
        .toLowerCase();

const ArtistPage = () => {
    const [category, setCategory] = useState('all');
    const [keyword, setKeyword] = useState('');
    const navigate = useNavigate();

    const visible = useMemo(() => {
        const q = normalize(keyword);
        return ARTISTS.filter((artist) => {
            if (category !== 'all' && artist.category !== category) return false;
            if (q && !normalize(artist.name).includes(q)) return false;
            return true;
        });
    }, [category, keyword]);

    const categoryLabel = category === 'all'
        ? '작가'
        : (CATEGORIES.find((item) => item.key === category)?.label ?? '작가');

    return (
        <div className="px-2 pb-16">
            <div className="flex justify-center mt-[40px] text-[#cfab88]">
                <span className="md:text-3xl text-[clamp(24px,3.911vw,30px)] font-bold">작가(관리자만 보임)</span>
            </div>

            <div className="mt-6 flex items-end justify-between gap-3">
                <div className="ml-1 flex gap-4 overflow-x-auto text-[15px] text-gray-600">
                    {CATEGORIES.map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setCategory(tab.key)}
                            className={`pb-[2px] border-b-2 whitespace-nowrap ${
                                category === tab.key
                                    ? 'text-black border-black font-medium'
                                    : 'border-transparent'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="relative md:w-[240px] w-[clamp(170px,31.29vw,240px)] shrink-0">
                    <input
                        type="text"
                        placeholder="작가 이름을 검색하세요"
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        className="w-full pl-10 pr-8 py-[6px] rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#D0AC88] md:text-sm text-[clamp(12px,1.955vw,15px)]"
                    />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    {keyword && (
                        <button
                            type="button"
                            onClick={() => setKeyword('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                            aria-label="작가 검색어 지우기"
                        >
                            <X size={14} />
                        </button>
                    )}
                </div>
            </div>

            <div className="mt-3 ml-1 text-[15px] text-[#CDC9C3]">
                {categoryLabel} <span className="text-[#555555]">{visible.length}</span>명
            </div>

            {visible.length === 0 ? (
                <div className="py-20 text-center text-gray-500">
                    등록된 {categoryLabel}가 없습니다.
                </div>
            ) : (
                <div className="max-w-[1300px] mx-auto px-2 md:mt-5 mt-3 grid xl:grid-cols-5 md:grid-cols-4 sm:grid-cols-3 grid-cols-2 gap-[20px]">
                    {visible.map((artist) => (
                        <button
                            key={artist.id}
                            type="button"
                            onClick={() => navigate(`/artist/${artist.id}`)}
                            className="flex flex-col items-center border border-gray-300 rounded-xl overflow-hidden bg-white"
                        >
                            {artist.imageUrl ? (
                                <img
                                    src={artist.imageUrl}
                                    alt={artist.name}
                                    className="w-full aspect-square object-cover border-b border-gray-200"
                                />
                            ) : (
                                <div className="w-full aspect-square bg-gray-200 border-b border-gray-200" />
                            )}
                            <div className="w-full px-2 py-3 text-center">
                                <div className="font-bold text-[15px] text-[#b29476]">{artist.name}</div>
                                {artist.intro && (
                                    <div className="mt-1 text-[12px] text-gray-400 line-clamp-2">{artist.intro}</div>
                                )}
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ArtistPage;