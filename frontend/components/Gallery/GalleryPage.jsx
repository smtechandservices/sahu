'use client';

import { useState, useEffect, useMemo } from 'react';
import Header from '../Header/Header';
import Footer from '../Footer/Footer';
import GalleryClient from './GalleryClient';
import { fetchApi } from '../../lib/api';
import { Images, Film, Image, FolderOpen, Folder, ArrowLeft, Calendar } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const TABS = [
  { key: 'all',     label: ['All', 'सभी'],         icon: Images },
  { key: 'gallery', label: ['Gallery', 'गैलरी'],   icon: Image  },
  { key: 'media',   label: ['Media', 'मीडिया'],     icon: Film   },
  { key: 'folders', label: ['Events', 'कार्यक्रम'], icon: FolderOpen },
];

const isVideo = (m) => m?.startsWith('video/');

const formatEventDate = (iso, lang) =>
  iso ? new Date(iso).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export default function GalleryPage() {
  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [activeYear, setActiveYear] = useState('all');
  const [openFolderId, setOpenFolderId] = useState(null);
  const { t, lang } = useLanguage();

  useEffect(() => {
    fetchApi('/media/')
      .then(data => setAllItems(data || []))
      .catch(() => setAllItems([]))
      .finally(() => setLoading(false));
  }, []);

  const galleryItems = useMemo(() => allItems.filter(i => i.media_type === 'gallery'), [allItems]);
  const mediaItems   = useMemo(() => allItems.filter(i => i.media_type === 'media'), [allItems]);
  const eventItems   = useMemo(() => allItems.filter(i => i.event), [allItems]);

  const tabItems =
    activeTab === 'gallery' ? galleryItems :
    activeTab === 'media'   ? mediaItems   :
    activeTab === 'folders' ? eventItems   :
    allItems;

  // Years available in the current tab, newest first, with counts
  const yearCounts = useMemo(() => {
    const map = new Map();
    tabItems.forEach(i => map.set(i.year, (map.get(i.year) || 0) + 1));
    return [...map.entries()].sort((a, b) => b[0] - a[0]);
  }, [tabItems]);

  // A selected year that the new tab doesn't have falls back to all years
  const selectedYear = yearCounts.some(([y]) => y === activeYear) ? activeYear : 'all';
  const displayItems = selectedYear === 'all' ? tabItems : tabItems.filter(i => i.year === selectedYear);

  // One folder per tagged event, newest event first; cover is the first photo (videos only if nothing else)
  const folders = useMemo(() => {
    const map = new Map();
    displayItems.forEach(i => {
      if (!i.event) return;
      const f = map.get(i.event) || { id: i.event, title: i.event_title, date: i.event_date, items: [] };
      f.items.push(i);
      map.set(i.event, f);
    });
    return [...map.values()]
      .map(f => ({ ...f, cover: f.items.find(i => !isVideo(i.image_mimetype)) || f.items[0] }))
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  }, [displayItems]);

  const allFolderCount = useMemo(() => new Set(eventItems.map(i => i.event)).size, [eventItems]);
  const openFolder = activeTab === 'folders' && openFolderId != null
    ? folders.find(f => f.id === openFolderId) || null
    : null;

  const counts = {
    all:     allItems.length,
    gallery: galleryItems.length,
    media:   mediaItems.length,
    folders: allFolderCount,
  };

  const selectTab = (key) => {
    setActiveTab(key);
    setOpenFolderId(null);
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#FFFBF7]">
        {/* Hero */}
        <div className="bg-primary/5 border-b border-primary/10 pt-16 pb-0 text-center">
          <div className="px-4 sm:px-8 md:px-12">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-bold px-4 py-1.5 rounded-full mb-5 uppercase tracking-widest">
              <Images size={13} />
              {t('Community Media', 'सामुदायिक मीडिया')}
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-gray-900 mb-4">
              {t('Our Cherished Moments', 'हमारे यादगार पल')}
            </h1>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto font-medium">
              {t('Celebrations, milestones, and community highlights all in one place.', 'उत्सव, उपलब्धियाँ और समाज की खास झलकियाँ — सब एक ही जगह।')}
            </p>
          </div>

          {/* Tabs */}
          <div className="px-4 pb-8 mt-8">
            {!loading && (
              <div className="flex items-center gap-1 p-1 bg-white/60 backdrop-blur-sm rounded-2xl w-full sm:w-fit mx-auto border border-primary/10 shadow-sm">
                {TABS.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => selectTab(key)}
                    className={`flex-1 flex items-center justify-center gap-1 px-2 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      activeTab === key
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
                    }`}
                  >
                    <Icon size={13} className="shrink-0 hidden xs:block sm:block" />
                    <span className="truncate">{t(...label)}</span>
                    <span className={`text-[10px] sm:text-xs px-1 sm:px-1.5 py-0.5 rounded-full font-bold shrink-0 ${
                      activeTab === key ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-400'
                    }`}>
                      {counts[key]}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Year filter */}
            {!loading && yearCounts.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
                {[['all', tabItems.length], ...yearCounts].map(([year, count]) => (
                  <button
                    key={year}
                    onClick={() => setActiveYear(year)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold border transition-all ${
                      selectedYear === year
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-white/70 text-gray-600 border-primary/15 hover:border-primary/40 hover:text-gray-900'
                    }`}
                  >
                    {year === 'all' ? t('All years', 'सभी वर्ष') : year}
                    <span className={`text-[10px] sm:text-xs ${selectedYear === year ? 'text-white/60' : 'text-gray-400'}`}>
                      {count}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {!loading && activeTab === 'folders' && (
              <p className="text-gray-400 text-sm mt-4 font-medium">
                {folders.length} {t(folders.length === 1 ? 'event' : 'events', 'कार्यक्रम')} · {displayItems.length} {t(displayItems.length === 1 ? 'photo' : 'photos', 'फ़ोटो')}
              </p>
            )}
            {!loading && activeTab !== 'all' && activeTab !== 'folders' && (
              <p className="text-gray-400 text-sm mt-4 font-medium">
                {counts[activeTab]} {t(counts[activeTab] === 1 ? 'photo' : 'photos', 'फ़ोटो')}
              </p>
            )}
            {!loading && activeTab === 'all' && (
              <p className="text-gray-400 text-sm mt-4 font-medium">
                {counts.gallery} {t('gallery', 'गैलरी')} · {counts.media} {t('media', 'मीडिया')}
              </p>
            )}
          </div>
        </div>

        {/* Loading skeleton */}
        {loading ? (
          <div className="py-16 px-4 sm:px-8 md:px-12">
            <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="break-inside-avoid mb-4 rounded-2xl bg-gray-100 animate-pulse"
                  style={{ height: `${[220, 280, 180, 320, 240, 200, 300, 260][i % 8]}px` }}
                />
              ))}
            </div>
          </div>
        ) : activeTab === 'folders' ? (
          <div className="py-10 px-4 sm:px-8 md:px-12">
            {openFolder ? (
              <>
                {/* Folder header */}
                <div className="flex flex-col items-start gap-4 mb-8">
                  <button
                    onClick={() => setOpenFolderId(null)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-primary/15 text-sm font-bold text-gray-600 hover:text-gray-900 hover:border-primary/40 transition-all"
                  >
                    <ArrowLeft size={15} />
                    {t('All events', 'सभी कार्यक्रम')}
                  </button>
                  <div className="min-w-0 w-full">
                    <h2 className="text-xl sm:text-2xl font-black text-gray-900">{openFolder.title}</h2>
                    <p className="text-xs font-semibold text-gray-400 flex items-center gap-1.5 mt-0.5">
                      {openFolder.date && (<><Calendar size={12} />{formatEventDate(openFolder.date, lang)} · </>)}
                      {openFolder.items.length} {t(openFolder.items.length === 1 ? 'item' : 'items', 'आइटम')}
                    </p>
                  </div>
                </div>
                <GalleryClient key={`folder-${openFolder.id}-${selectedYear}`} initialImages={openFolder.items} />
              </>
            ) : folders.length === 0 ? (
              <div className="py-24 text-center">
                <FolderOpen size={56} className="mx-auto text-gray-200 mb-5" />
                <p className="text-gray-400 font-bold text-lg">{t('No event albums yet.', 'अभी कोई कार्यक्रम एल्बम नहीं है।')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                {folders.map(folder => (
                  <FolderCard
                    key={folder.id}
                    folder={folder}
                    dateLabel={formatEventDate(folder.date, lang)}
                    countLabel={`${folder.items.length} ${t(folder.items.length === 1 ? 'item' : 'items', 'आइटम')}`}
                    onOpen={() => setOpenFolderId(folder.id)}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          /* One combined grid; the tabs above filter it */
          <div className="py-10 px-4 sm:px-8 md:px-12">
            <GalleryClient key={`${activeTab}-${selectedYear}`} initialImages={displayItems} />
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

function FolderCard({ folder, dateLabel, countLabel, onOpen }) {
  const { cover } = folder;
  return (
    <button onClick={onOpen} className="group text-left focus:outline-none">
      <div className="relative aspect-[4/3]">
        {/* Stacked-paper effect behind the cover */}
        <div className="absolute inset-0 translate-x-1.5 -translate-y-1.5 rounded-2xl bg-primary/15 group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform duration-300" />
        <div className="absolute inset-0 translate-x-0.5 -translate-y-0.5 rounded-2xl bg-primary/25" />
        <div className="relative w-full h-full rounded-2xl overflow-hidden bg-gray-100 shadow-sm group-hover:shadow-lg transition-shadow duration-300">
          {cover && (isVideo(cover.image_mimetype) ? (
            <video src={cover.image_url} className="w-full h-full object-cover" muted playsInline preload="metadata" />
          ) : (
            <img
              src={cover.image_url}
              alt={folder.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0" />
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-white/90 text-gray-700 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
            <Folder size={10} />
            {countLabel}
          </div>
        </div>
      </div>
      <p className="mt-3 font-bold text-gray-900 text-sm sm:text-base leading-tight line-clamp-2 group-hover:text-primary transition-colors">
        {folder.title}
      </p>
      {dateLabel && <p className="text-xs font-semibold text-gray-400 mt-0.5">{dateLabel}</p>}
    </button>
  );
}
