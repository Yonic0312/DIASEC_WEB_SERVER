import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Search, X} from 'lucide-react';

const ARTISTS = [
    {
        id: 1,
        name: '테스트 작가',
        nameEn: '',
        birthYear: '',
        headline: '',
        bio: '',
        imageUrl: '',
        works: [
            { id: 1, title: '테스트 작품', imageUrl: '', price: 25000 },
        ],
    },
];

const normalize = (s) =>
(s ?? '')
    .normalize('NFKC')
    .replace(/[\s\u00A0\u200B\uFEFF]+/g, '')
    .toLowerCase();

const ArtistDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const artist = ARTISTS.find((item) => String(item.id) === String(id));

    const [keyword, setKeyword] = useState('');

    const works = useMemo(() => {
        const q = normalize(keyword);
        const list = artist?.works ?? [];
        if (!q) return list;
        return list.filter((work) => normalize(work.title).includes(q));
    }, [artist, keyword]);

    if (!artist) {
        return <div className="px-4 py-16 text-gray-500">작가를 찾을 수 없습니다.</div>
    }

    return (
        <div className="px-3 pb-16">
            <button
                type="button"
                onClick={() => navigate('/artist')}
                className="mt-6 text-[15px] text-gray-700"
            >
                ‹ 작가 목록
            </button>

            <div className="mt-4 grid md:grid-cols-2 gap-8 items-start">
                <div>
                    <h1 className="text-[28px] font-semibold text-gray-900 leading-tight">
                        {artist.name}
                        {artist.nameEn && (
                            <span className="ml-2 font-normal">{artist.nameEn}</span>
                        )}
                    </h1>
                    {artist.birthYear && (
                        <p className="mt-3 text-[18px] text-gray-900">{artist.birthYear}</p>
                    )}
                    {artist.headline && (
                        <p className="mt-4 text-[15px] font-medium text-gray-900">{artist.headline}</p>
                    )}
                    {artist.bio && (
                        <p className="mt-4 text-[14px] leading-7 text-gray-800 whitespace-pre-line">
                            {artist.bio}
                        </p>
                    )}
                </div>

                <div className="w-full bg-gray-100 overflow-hidden">
                    {artist.imageUrl ? (
                        <img
                            src={artist.imageUrl}
                            alt={artist.name}
                            className="w-full aspect-[4/3] object-cover"
                        />
                    ) : (
                        <div className="w-full aspect-[4/3]" />
                    )}
                </div>
            </div>

            <div className="mt-14">
                <div className="flex gap-2 text-[15px]">
                    <span className="font-bold">인기순</span>
                    <button type="button" onClick={() => navigate('/artist')}>
                        다른작가 보기
                    </button>
                </div>
                <div className="flex justify-between items-end mt-1">
                    <div className="text-[15px] text-[#888]">
                        작품 <span className="text-[#555555]">{works.length}</span>개
                    </div>
                    <div className="relative md:w-[240px] w-[clamp(170px,31.29vw,240px)]">
                        <input
                            type="text"
                            placeholder="작품명을 검색하세요"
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
                                aria-label="작품 검색어 지우기"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>
                </div>
                <div className="grid lg:grid-cols-4 md:grid-cols-3 grid-cols-2 md:gap-y-10 md:gap-x-[0.1%] gap-x-[5%] md:mt-5 mt-3">
                    {works.map((work) => (
                        <div
                            key={work.id}
                            className="flex flex-col lg:px-4 md:px-2 px-[2px] w-full h-auto md:mb-10 mb-2"
                        >
                            <div className="flex justify-center items-center w-full aspect-[292/292] overflow-hidden bg-white">
                                {work.imageUrl ? (
                                    <img
                                        src={work.imageUrl}
                                        alt={work.title}
                                        className="h-full w-full object-contain"
                                        style={{ boxShadow: '8px 8px 10px rgba(0,0,0,0.2)' }}
                                    />
                                ) : (
                                    <div className="h-full w-full bg-gray-100" />
                                )}
                            </div>
                            <span className="lg:text-[16px] line-clamp-1 font-semibold mt-2">
                                {work.title}
                            </span>
                            <span className="lg:text-[14px] text-[clamp(13.5px,1.368vw,14px)] line-clamp-1 font-bold text-[#83807d]">
                                {artist.name}
                            </span>
                            <span className="mt-[2px] min-h-[1.375rem] inline-block w-full font-semibold text-[#a67a3e]">
                                {work.price != null ? `${Number(work.price).toLocaleString()}원~` : '\u00a0'}
                            </span>
                            <hr className="my-1" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
export default ArtistDetail;
