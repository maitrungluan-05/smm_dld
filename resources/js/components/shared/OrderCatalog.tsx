import { useId, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, List, ListFilter, Search, X } from 'lucide-react';
import { FilterTab, PressButton, Stagger } from '@/components/Motion';
import EmptyState from './EmptyState';
import { PlatformChip, platformKeys, serviceFilters, type PlatformKey } from './PlatformChip';
import { useTranslations } from '@/i18n/translations';
import { formatNumber } from '@/utils/format';
import { rateLabel, serviceRate } from '@/utils/serviceRate';
import type { Locale, ParentCategoryGroup, ServiceItem } from '@/types/smm';

const batch = 30;
const preference = 'dld-order-view';
type Mode = 'list' | 'dropdown';
const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

export function buildCatalog(tree: ParentCategoryGroup[], locale: Locale, manual: boolean) {
  const counts = new Map<PlatformKey, number>();
  const groups = tree.flatMap(parent => parent.subcategories.map(sub => {
    const heading = locale === 'vi' ? parent.name_vi : parent.name_en || parent.name_vi;
    const category = locale === 'vi' ? sub.name_vi : sub.name_en || sub.name_vi;
    const title = (heading === category ? heading : [heading,category].filter(Boolean).join(' / '))
      .replace(/\bshoppe\b/gi, 'Shopee');
    const entries = sub.services.filter(item => !manual || item.service_type === 'manual').map(item => {
      const keys = serviceFilters(item, parent.slug);
      keys.forEach(key => counts.set(key, (counts.get(key) ?? 0) + 1));
      const name = (locale === 'vi' ? item.name_vi : item.name_en || item.name_vi).replace(/\bshoppe\b/gi, 'Shopee');
      const index = normalize([item.name_vi, item.name_en, name, sub.name_vi, sub.name_en, title].join(' '));
      return { item, keys, name, index, parentSlug: parent.slug };
    });
    return { id: parent.id + ':' + sub.id, title, entries };
  }));
  return { groups, counts };
}

type Catalog = ReturnType<typeof buildCatalog>;
type Group = Catalog['groups'][number];
type Entry = Group['entries'][number];

export function filterCatalog(groups: Group[], platform: PlatformKey, query: string) {
  const term = normalize(query.trim());
  const id = /^#?\d+$/.test(term) ? term.replace('#', '') : null;
  const words = term.split(/\s+/);
  const exact = id !== null && groups.some(group =>
    group.entries.some(entry => entry.keys.includes(platform) && String(entry.item.id) === id),
  );
  return groups.map(group => ({
    ...group,
    entries: group.entries.filter(({ keys, item, index }) =>
      keys.includes(platform) && (!term || (id !== null
        ? exact ? String(item.id) === id : String(item.id).startsWith(id)
        : words.every(word => index.includes(word)))),
    ),
  })).filter(group => group.entries.length);
}

export function DetailFade({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return <motion.div className="mt-3 space-y-3" initial={reduced ? false : { opacity: 0 }}
    animate={{ opacity: 1 }} transition={{ duration: 0.15, ease: 'easeOut' }}>{children}</motion.div>;
}

interface CatalogProps {
  locale: Locale;
  counts: Catalog['counts'];
  groups: Group[];
  platform: PlatformKey;
  query: string;
  selected?: number;
  onPlatform: (key: PlatformKey) => void;
  onQuery: (query: string) => void;
  onSelect: (item: ServiceItem) => void;
}

export function PlatformGrid({ counts, platform, onPlatform, locale }: Pick<CatalogProps, 'counts'|'platform'|'onPlatform'|'locale'>) {
  if (!counts.size) return null;
  return (
    <section className="min-w-0">
      <h2 className="mb-3">{locale === 'vi' ? 'Nền tảng' : 'Platforms'}</h2>
      <Stagger className="grid grid-cols-2 gap-2 min-[360px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 min-[1200px]:grid-cols-2">
        {platformKeys.filter(key => counts.has(key)).map(key => (
          <PlatformChip key={key} platform={key} count={counts.get(key)!} vi={locale==='vi'}
            selected={platform===key} onSelect={()=>onPlatform(key)} />
        ))}
      </Stagger>
    </section>
  );
}

function ServiceGroup({ group, selected, onSelect, locale, total }: Pick<CatalogProps,'selected'|'onSelect'|'locale'> & {group:Group; total:number}) {
  const [open,setOpen] = useState(true);
  const reduced = useReducedMotion();
  const id = useId();
  const vi = locale==='vi';
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface">
      <PressButton aria-expanded={open} aria-controls={id} onClick={()=>setOpen(!open)}
        className="flex min-h-11 w-full items-center gap-2 border-b border-line bg-canvas px-3 text-left text-[13px] font-semibold">
        <ChevronDown size={16} className={open?'shrink-0':'shrink-0 -rotate-90'}/>
        <span className="min-w-0 truncate" title={group.title}>{group.title}</span>
        <span className="ml-auto tabular-nums text-muted">{formatNumber(total)}</span>
      </PressButton>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={id} className="overflow-hidden" initial={{height:0}} animate={{height:'auto'}} exit={{height:0}}
            transition={{duration:reduced?0:0.25,ease:'easeOut'}}>
            {group.entries.map(({item,name})=>{
              const active = item.id===selected;
              const rate = serviceRate(item,vi);
              const type = item.service_type==='manual' ? (vi?'Thủ công':'Manual') :
                item.service_type==='api' ? (vi?'Tự động':'Auto') : null;
              return (
                <PressButton lift key={item.id} onClick={()=>onSelect(item)} aria-pressed={active}
                  title={'#'+item.id+' · '+name+' · '+rateLabel(item,vi)}
                  className={'relative grid min-h-11 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-lg border px-2 py-1 text-left text-[13px] hover:z-10 hover:border-accent focus-visible:z-10 focus-visible:outline-offset-[-3px] '+(active?'border-accent bg-accent-soft':'border-transparent bg-surface')}>
                  <span className="tabular-nums text-muted">#{item.id}</span>
                  <span className="flex min-w-0 flex-wrap items-center gap-x-2">
                    <span className="min-w-0 flex-1 basis-[8ch] truncate text-[15px] font-medium">{name}</span>
                    {type && <span className="rounded-md bg-canvas px-1.5 text-[13px] text-muted">{type}</span>}
                  </span>
                  <span className="text-right leading-4 tabular-nums">
                    <b className={active?'text-accent-text':'text-ink'}>{rate.price}</b>
                    <span className="block text-muted">/ {rate.unit}</span>
                  </span>
                </PressButton>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function loadMode(): Mode {
  try { return localStorage.getItem(preference) === 'dropdown' ? 'dropdown' : 'list'; }
  catch { return 'list'; }
}

export function OrderCatalog({ groups, platform, query, selected, onPlatform, onQuery, onSelect, locale }: Omit<CatalogProps,'counts'>) {
  const vi = locale==='vi';
  const {desk} = useTranslations(locale);
  const [mode,setMode] = useState<Mode>(loadMode);
  const [suggest,setSuggest] = useState(false);
  const [highlight,setHighlight] = useState(-1);
  const [more,setMore] = useState({key:'',size:batch});
  const filterKey = platform + ':' + query;
  const limit = more.key===filterKey ? more.size : batch;
  const listId=useId();
  const entries=useMemo(()=>groups.flatMap(group=>group.entries),[groups]);
  const matches=entries.slice(0,5);
  const show = suggest && query.trim().length>0 && matches.length>0;
  const page=useMemo(()=>{
    // Keep a service opened from a deep link or dropdown visible in the compact list.
    const pin = selected != null && entries.findIndex(entry => entry.item.id === selected) >= limit;
    let remaining=limit;
    if (pin) remaining--;
    const visible:(Group & {total:number})[]=[];
    for(const group of groups){
      if(remaining<=0 && !pin) break;
      const rows=group.entries.slice(0,remaining);
      remaining-=rows.length;
      const extra = pin ? group.entries.find(entry=>entry.item.id===selected) : undefined;
      if (extra) rows.push(extra);
      if (rows.length) visible.push({...group,entries:rows,total:group.entries.length});
    }
    return visible;
  },[groups,limit,entries,selected]);

  function switchMode(value:Mode) {
    setMode(value);
    try { localStorage.setItem(preference,value); } catch { /* Storage can be unavailable in private mode. */ }
  }
  function choose(entry:Entry) {
    onSelect(entry.item);
    setSuggest(false);
    setHighlight(-1);
  }
  function selectRow(item: ServiceItem) {
    onSelect(item);
    if (window.matchMedia('(max-width: 1023px)').matches) {
      document.getElementById('order-details')?.scrollIntoView({block:'start'});
    }
  }

  return (
    <section className="min-w-0 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>{vi?'Dịch vụ':'Services'} <span className="text-sm font-normal text-muted">({formatNumber(entries.length)})</span></h2>
        <div role="group" aria-label={vi?'Kiểu hiển thị':'Display mode'} className="flex rounded-xl border border-line bg-surface">
          <FilterTab group="catalog-mode" slideBackground active={mode==='list'} onClick={()=>switchMode('list')}>
            <span className="flex items-center gap-1"><List size={15}/>{vi?'Danh sách':'List'}</span>
          </FilterTab>
          <FilterTab group="catalog-mode" slideBackground active={mode==='dropdown'} onClick={()=>switchMode('dropdown')}>
            <span className="flex items-center gap-1"><ListFilter size={15}/>Dropdown</span>
          </FilterTab>
        </div>
      </div>
      <div className="relative" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setSuggest(false)}}>
        <Search aria-hidden className="pointer-events-none absolute left-3 top-3 text-muted" size={20}/>
        <input type="search" value={query} role="combobox" aria-label={desk.searchPlaceholder}
          aria-autocomplete="list" aria-expanded={show} aria-controls={show?listId:undefined}
          aria-activedescendant={show&&matches[highlight]?listId+'-'+highlight:undefined}
          placeholder={desk.searchPlaceholder} onFocus={()=>setSuggest(true)}
          onChange={e=>{onQuery(e.target.value);setSuggest(true);setHighlight(-1)}}
          onKeyDown={e=>{
            if(e.nativeEvent.isComposing)return;
            if(e.key==='Escape'){setSuggest(false);setHighlight(-1);return}
            if(!matches.length || !query.trim())return;
            if(e.key==='ArrowDown'||e.key==='ArrowUp'){
              e.preventDefault();setSuggest(true);
              setHighlight(i=>e.key==='ArrowDown'?(i+1)%matches.length:i<=0?matches.length-1:i-1);
            } else if(e.key==='Enter'&&show){
              e.preventDefault();choose(matches[highlight]??matches[0]);
            }
          }}/>
        {show && (
          <ul role="listbox" id={listId} className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-xl border border-line bg-surface shadow-card">
            {matches.map((entry,i)=>(
              <li id={listId+'-'+i} key={entry.item.id} role="option" aria-selected={i===highlight}
                onMouseDown={e=>e.preventDefault()} onClick={()=>choose(entry)}
                className="flex min-h-11 cursor-pointer items-center gap-2 px-3 text-sm hover:bg-accent-soft aria-selected:bg-accent-soft">
                <span className="text-muted">#{entry.item.id}</span><span className="truncate">{entry.name}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {!entries.length ? (
        <EmptyState title={desk.noServicesTitle} description={vi?'Thử tên, mã dịch vụ hoặc nền tảng khác.':'Try another name, ID or platform.'}>
          <PressButton className="primary" onClick={()=>onPlatform('all')}><X size={16}/>{vi?'Xóa lọc':'Clear filters'}</PressButton>
        </EmptyState>
      ) : mode==='dropdown' ? (
        <select aria-label={vi?'Chọn dịch vụ':'Select service'} value={selected??''}
          onChange={e=>{const entry=entries.find(s=>s.item.id===Number(e.target.value));if(entry)choose(entry)}}>
          {groups.map(group=>(
            <optgroup key={group.id} label={group.title}>
              {group.entries.map(({item,name})=><option key={item.id} value={item.id}>#{item.id} · {name} · {rateLabel(item,vi)}</option>)}
            </optgroup>
          ))}
        </select>
      ) : (
        <>
          {page.map(group=><ServiceGroup key={filterKey+group.id} group={group} total={group.total}
            locale={locale} selected={selected} onSelect={selectRow}/>)}
          {entries.length>limit && <PressButton className="min-h-11 w-full rounded-lg border border-line bg-surface text-sm font-semibold text-accent-text"
            onClick={()=>setMore({key:filterKey,size:limit+batch})}>
            {vi?'Xem thêm':'Show more'} ({formatNumber(entries.length-limit)})
          </PressButton>}
        </>
      )}
    </section>
  );
}
