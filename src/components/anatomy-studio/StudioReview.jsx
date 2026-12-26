"use client";
import Link from 'next/link';
import {useSearchParams} from 'next/navigation';
import {scrollPageTo} from '@/lib/pageScroll.mjs';
import {useCallback, useEffect, useId, useMemo, useState, useRef} from 'react';
import {REGIONS} from '@/lib/anatomy-studio/regions.mjs';
import {PRIVATE_STUDIO_MODELS,sortStudioModels} from '@/lib/anatomy-studio/studio-model-catalog.mjs';
import {PUBLIC_STUDIO_MODELS} from '@/lib/anatomy-studio/public-registry.mjs';
import {HAND_FOREARM_VIEWS,handForearmView,studioLibraryId,studioPublicLibraryModels} from '@/lib/anatomy-studio/hand-forearm-views.mjs';
import {MILKY_WAY_EDGE_POSTER,studioMilkyWayEdgeProfile} from '@/lib/anatomy-studio/milky-way-views.mjs';
import {STUDIO_MODEL_INFORMATION} from '@/lib/anatomy-studio/model-information.mjs';
import ModelInformationPanel from './ModelInformationPanel';
import {instituteSignInHref} from '@/lib/auth/institute-access.mjs';
import {reserveGuestModel, STUDIO_GUEST_LIMIT, studioGuestStorageKey} from '@/lib/anatomy-studio/guest-preview.mjs';
import {BIOLOGICAL_GROUPS,MODEL_COLLECTIONS,MODEL_SCALES,SORTED_MODEL_COLLECTIONS,filterStudioModels,studioLibraryLabel,studioModelTaxonomy,studioOrganModelRows,studioOrganisms} from '@/lib/anatomy-studio/library-taxonomy.mjs';
import {studioMoleculeShelves} from '@/lib/anatomy-studio/library-shelves.mjs';
import {astronomyMoonParent,studioAstronomyShelves} from '@/lib/anatomy-studio/astronomy-shelves.mjs';
import {SOLAR_DISPLAY_MINUTES_PER_SECOND,solarPeriodLabel} from '@/lib/anatomy-studio/solar-motion.mjs';
import {watchChicagoDay} from '@/lib/anatomy-studio/model-of-the-day.mjs';
import {STUDIO_DISCOVERY_PREVIEWS,STUDIO_LIBRARY_THUMBNAILS} from '@/lib/anatomy-studio/studio-library-thumbnails.mjs';
import {initialSelection, reduceSelection, searchStructures} from '@/lib/anatomy-studio/selection.mjs';
import {createOrganLoader} from '@/lib/anatomy-studio/loader.mjs';
import {disposeModel,parseModel} from '@/lib/anatomy-studio/model-scene.mjs';
import useMolecularFiles from './useMolecularFiles';
import {watchFeaturedMotion} from '@/lib/anatomy-studio/featured-motion.mjs';
import {atomicViews} from '@/lib/anatomy-studio/atomic-views.mjs';
import {AtomGrid,BohrLegend,IsotopeDetails,resolveAtom} from './IsotopeDetails';
import MolecularViews from './MolecularViews';
import {molecularViews} from '@/lib/anatomy-studio/molecular-views.mjs';
import StudioViewport from './StudioViewport';
import StudioLoading from './StudioLoading';
import styles from './studio.module.css';

const DEFAULT_FILL_LIGHT = 60;
const LITHIUM_BANDS = [
 ['total','All'],
 ['core','1s · Core'],
 ['outer','2s · Valence'],
];
const LITHIUM_NOTE = 'This fixed-nucleus Hartree–Fock model shows the 1s and 2s contributions at the same magnification and brightness scale. Brightness represents electron density projected along the line of sight.';

function Icon({name,size=20}) {
 const paths={light:<><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>,search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,rotate:<><path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.3 7a7 7 0 0 1 11.8-1L20 9M4 15l1.9 3a7 7 0 0 0 11.8-1"/></>,zoom:<><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5M7 10h6m-3-3v6"/></>,minus:<><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5M7 10h6"/></>,reset:<><path d="M4 4v6h6M4.5 10a8 8 0 1 1 1 7"/></>,eye:<><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,expand:<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>,grid:<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,arrow:<path d="m9 5 7 7-7 7"/>,book:<><path d="M12 5v15M3 4c4-1 6-1 9 1 3-2 5-2 9-1v15c-4-1-6-1-9 1-3-2-5-2-9-1Z"/></>,sliders:<><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/></>};
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.grid}</svg>;
}
function useRotatePress(reducedMotion, modelKey) {
 const [holding, setHolding] = useState(false);
 const didHold = useRef(false);
 const holdTimer = useRef(null);
 const heldKey = useRef(null);
 const stop = useCallback(() => {
  clearTimeout(holdTimer.current);
  holdTimer.current = null;
  heldKey.current = null;
  setHolding(false);
 }, []);

 useEffect(() => {
  function onVisibilityChange() {
   if (document.hidden) stop();
  }
  stop();
  window.addEventListener('blur', stop);
  document.addEventListener('visibilitychange', onVisibilityChange);
  return () => {
   window.removeEventListener('blur', stop);
   document.removeEventListener('visibilitychange', onVisibilityChange);
   clearTimeout(holdTimer.current);
  };
 }, [modelKey, reducedMotion, stop]);

 function start() {
  didHold.current = false;
  if (reducedMotion) return;
  clearTimeout(holdTimer.current);
  holdTimer.current = setTimeout(() => {
   didHold.current = true;
   setHolding(true);
  }, 220);
 }

 return {holding, didHold, heldKey, start, stop};
}

const guestCatalog=PUBLIC_STUDIO_MODELS.filter(model=>model.deliveryScope==='nas-public-website' &&
 model.deliveryApproved===true && model.publicationApproved===true && model.rights?.publicWebsiteUseAuthorized===true);
const guestModels=new Map(guestCatalog.map(model=>[model.id,model]));
const guestLibraryModels=new Map(studioPublicLibraryModels(guestCatalog).map(model=>[model.id,model]));

// Use the same structure IDs and selection state for canvas picks and keyboard controls.
function StructureControls({structures,selection,dispatch}) {
 const {selected,hidden,isolated}=selection;
 const label=id=>structures.find(part=>part.id===id)?.label;
 return <div className={styles.structureControls} role="group" aria-label="Anatomical structures">
  <select aria-label="Select a structure" value={selected??''}
   onChange={event=>dispatch(event.target.value?{type:'select',id:event.target.value}:{type:'clear'})}>
   <option value="" disabled={!!isolated}>Select a structure</option>
   {structures.map(({id,label})=><option key={id} value={id} disabled={hidden.includes(id)||!!isolated&&id!==isolated}>
    {label}{hidden.includes(id)?' (hidden)':''}
   </option>)}
  </select>
  <button type="button" disabled={!selected||!!isolated} aria-pressed={!!isolated}
   onClick={()=>dispatch({type:'isolate'})}>Isolate</button>
  <button type="button" disabled={!selected||hidden.length===structures.length-1}
   onClick={()=>dispatch({type:'hide'})}>Hide</button>
  <button type="button" onClick={()=>dispatch({type:'reset'})}>Restore all</button>
  <span className={styles.srOnly} role="status">{isolated?'Isolated '+label(isolated):selected?'Selected '+label(selected):
   hidden.length?'Hidden structures: '+hidden.map(label).join(', '):'All structures visible'}</span>
 </div>;
}

function readGuestModels(fallback) {
 try {
  const saved=JSON.parse(window.localStorage.getItem(studioGuestStorageKey));
  if(Array.isArray(saved))return [...saved,...fallback];
 } catch {}
 return fallback;
}

function sampleDiscoveryModels(catalog) {
 const pool=catalog.filter(model=>STUDIO_DISCOVERY_PREVIEWS[model.id]||STUDIO_LIBRARY_THUMBNAILS[model.id]);
 const picks=[];
 while(picks.length<3&&pool.length){
  const index=Math.floor(Math.random()*pool.length);
  picks.push(...pool.splice(index,1));
 }
 return picks;
}

export default function StudioReview({publicAccess=false,guestPreview=false}) {
 const catalog=guestPreview?guestCatalog:publicAccess?PUBLIC_STUDIO_MODELS:PRIVATE_STUDIO_MODELS;
 const libraryCatalog=publicAccess?studioPublicLibraryModels(catalog):catalog;
 const searchParams=useSearchParams();
 const modelParam=searchParams?.get('model');
 const viewParam=searchParams?.get('view');
 const openLibrary=publicAccess&&!modelParam&&viewParam==='library';
 const atomTarget=publicAccess?resolveAtom(catalog,modelParam):null;
 const requestedModel=atomTarget || (publicAccess&&catalog.some(model=>model.id===modelParam)?modelParam:null);
 const [organId,setOrganId]=useState(guestPreview?null:requestedModel??'heart');
 const selectedModel=useRef(organId);
 const guestHistory=useRef([]);
 const [guestCount,setGuestCount]=useState(0);
 const [blockedModel,setBlockedModel]=useState(null);
 const accessHeading=useRef(null);
 const organ=catalog.find(item=>item.id===(organId??'heart')),info=organ.studioInfo;
 const edgeProfile=useMemo(()=>publicAccess&&modelParam===organ.id
  ?studioMilkyWayEdgeProfile(organ.id,viewParam,organ.viewProfile):null,[publicAccess,modelParam,viewParam,organ]);
 const handView=publicAccess?handForearmView(organ.id):null;
 const modelTitle=handView?'Hand and Forearm':organ.label;
 const [load,setLoad]=useState({status:'idle',message:'Preparing the explorer…'});
 // Never mount a previous organ with the next organ’s structure mapping.
 const ready=!blockedModel && load.status==='ready' && load.assetId===organId;
 const [selection,setSelection]=useState(initialSelection);
 const [representation,setRepresentation]=useState(null);
 const separate=useMolecularFiles(organ,ready&&organ.viewProfile?.molecularFiles?load.model:null);
 const atomic=organ.viewProfile?.atomicViews;
 const isLithium=atomic?.field==='lithium-1s2-2s1';
 const [lithiumBand,setLithiumBand]=useState('total');
 const views=separate?.views??(ready&&(atomic||organ.viewProfile?.molecularViews)?load.model.userData.studioMolecularViews:null);
 const activeView=views?.find(view=>view.id===(separate?.id??representation??atomic?.initial??organ.viewProfile.molecularViews.initial))??views?.[0];
 const selectedView=separate?views.find(view=>view.id===separate.requested):activeView;
 const [showProteinContext,setShowProteinContext]=useState(false);
 const proteinContext=organ.viewProfile?.proteinContext;
 const proteinView=showProteinContext?'on-ldl':'protein-only';
 const proteinPoster=proteinContext?(showProteinContext?proteinContext.contextPoster:organ.thumbnailURL):undefined;
 const proteinFallbackAlt=proteinContext?(showProteinContext?'Still preview of ApoB-100 on an LDL particle':'Still preview of ApoB-100 protein only'):undefined;
 const [query,setQuery]=useState('');
 const [quickSearchOpen,setQuickSearchOpen]=useState(false);
 const [filters,setFilters]=useState({});
 const [discoveryModels]=useState(()=>publicAccess?sampleDiscoveryModels(libraryCatalog):[]);
 const [shelfDay,setShelfDay]=useState(()=>new Date());
 useEffect(()=>publicAccess?watchChicagoDay(setShelfDay):undefined,[publicAccess]);
 const [warmLibraryThumbnails,setWarmLibraryThumbnails]=useState(false);
 const filterGroupId=useId();
 // Each category level is exclusive independently, so opening a child never closes its parent.
 const shelfGroupName=(...scope)=>[filterGroupId,'shelves',...scope].join(':');
 const filterDisclosure = useRef(null);
 useEffect(() => {
  if (!publicAccess) return;

  function closeFiltersOnOutsidePress(event) {
   const panel = filterDisclosure.current;
   if (panel?.open && !panel.contains(event.target)) panel.open = false;
  }

  document.addEventListener('pointerdown', closeFiltersOnOutsidePress, true);
  return () => document.removeEventListener('pointerdown', closeFiltersOnOutsidePress, true);
 }, [publicAccess]);
 const activeFilterCount=Object.values(filters).filter(Boolean).length;
 const taxonomy=studioModelTaxonomy(organ);
 const [atomicSpeed,setAtomicSpeed]=useState(null);
 const [reducedMotion,setReducedMotion]=useState(true);
 const atomicMotion=ready&&!!atomic&&!reducedMotion;
 const [rotationOverride,setRotationOverride]=useState(null);
 const autoRotate=ready&&!reducedMotion&&(rotationOverride??(!!atomic||taxonomy.collection==='astronomy'));
 const autoRotateButton = useRef(null);
 const solarMotion=organ.viewProfile?.solarMotion;
 useEffect(() => {
  if (!autoRotate||atomic) return;

  function stopForPointer(event) {
   if (!autoRotateButton.current?.contains(event.target)) setRotationOverride(false);
  }

  function stopForVisibility() {
   if (document.hidden) setRotationOverride(false);
  }
  document.addEventListener('pointerdown', stopForPointer, true);
  if(solarMotion) document.addEventListener('visibilitychange', stopForVisibility);
  return () => {
   document.removeEventListener('pointerdown', stopForPointer, true);
   if(solarMotion) document.removeEventListener('visibilitychange', stopForVisibility);
  };
 }, [autoRotate,solarMotion,atomic]);
 const [regionId,setRegionId]=useState(null);
 const [showRegions,setShowRegions]=useState(true);
 const regions=REGIONS[organId]||[];
 const selectedRegion=regions.find(item=>item.id===regionId);
 const overviewInfo=publicAccess&&!selectedRegion?STUDIO_MODEL_INFORMATION[organ.id]:null;
 const detailHeading=useRef(null);
 const selectRegion=id=>{if(!regions.some(item=>item.id===id))return;setRegionId(id);setRotationOverride(false);};
 const learnRegion=()=>{detailHeading.current?.focus({preventScroll:true});detailHeading.current?.scrollIntoView({behavior:reducedMotion?'auto':'smooth',block:'nearest'});};
 const [cameraCommand,setCameraCommand]=useState(null);
 const [fillLevel,setFillLevel]=useState(DEFAULT_FILL_LIGHT);
 const [lightingPreference,setLightingPreference]=useState(null);
 const specializedAstronomy=organ.viewProfile?.volumetricGalaxy||organ.viewProfile?.blackHoleLensing||organ.viewProfile?.activeComet;
 const stillFallback=specializedAstronomy||organ.viewProfile?.stillFallback;
 const fallbackPoster=proteinPoster??(edgeProfile?MILKY_WAY_EDGE_POSTER:stillFallback?organ.thumbnailURL:undefined);
 const isPlanet=organ.taxonomy?.collection==='astronomy'&&organ.taxonomy?.scale==='planetary';
 const activeLighting=lightingPreference??(isPlanet?'sunlight':'studio');
 const lightingControl=useRef(null);
 const representationControl=useRef(null);
 const fillLightId=useId();
 const stage=useRef(null),libraryList=useRef(null),quickSearchInput=useRef(null);
 const quickSearchWrap = useRef(null);
 useEffect(() => {
  if (!publicAccess || !quickSearchOpen) return;
  function dismissOnOutsidePress(event) {
   if (!quickSearchWrap.current?.contains(event.target)) setQuickSearchOpen(false);
  }
  // Safari may blur the input before clicking a result, without moving focus to the button.
  document.addEventListener('pointerdown', dismissOnOutsidePress, true);
  return () => document.removeEventListener('pointerdown', dismissOnOutsidePress, true);
 }, [publicAccess, quickSearchOpen]);
 const reportView=useCallback(view=>{if(stage.current)stage.current.dataset.viewState=JSON.stringify(view);},[]);
 useEffect(()=>{if(stage.current)delete stage.current.dataset.viewState;},[organId]);
 useEffect(()=>{const list=libraryList.current,selected=list?.querySelector('[aria-pressed="true"]');if(publicAccess||!list||!selected)return;const viewport=list.getBoundingClientRect(),item=selected.getBoundingClientRect();if(item.top<viewport.top)list.scrollTop-=viewport.top-item.top;else if(item.bottom>viewport.bottom)list.scrollTop+=item.bottom-viewport.bottom;},[organId,query,filters,publicAccess]);
 const loader=useMemo(()=>createOrganLoader({parse:async(bytes,asset)=>{
  const model=await parseModel(bytes,asset);
  try {
   const modes=atomicViews(asset,model)??molecularViews(asset,model);
   if(modes) {
    model.userData.studioMolecularViews=modes;
    const initial=modes.find(view=>view.id===(asset.viewProfile.atomicViews??asset.viewProfile.molecularViews).initial)??modes[0];
    for(const name of initial.hidden)model.getObjectByName(name).visible=false;
   }
   return model;
  } catch(error){disposeModel(model);throw error;}
 },dispose:disposeModel,notify:setLoad}),[]);
 const ids=useMemo(()=>new Set(organ.structures.map(part=>part.id)),[organ]);
 const dispatch=useCallback(event=>setSelection(state=>reduceSelection(state,event,ids)),[ids]);
 useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');const update=()=>{setReducedMotion(media.matches);if(media.matches)setRotationOverride(false);};update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);
 useEffect(()=>{
  if(!organId||atomTarget===false)return;
  if(edgeProfile||organ.viewProfile?.blackHoleLensing||organ.viewProfile?.stillFallback){
   // Use the still rather than creating a renderer or fetching heavy graphics without WebGL2.
   let supported=false;
   try{
    const probe=document.createElement('canvas').getContext('webgl2');
    supported=Boolean(probe&&probe.getParameter(probe.MAX_TEXTURE_SIZE)>=2048);
    probe?.getExtension('WEBGL_lose_context')?.loseContext();
   }catch{}
   if(!supported){
    setLoad({status:'graphics-unavailable',assetId:organId,message:'Interactive graphics are unavailable in this browser.'});
    return()=>loader.dispose();
   }
  }
  loader.load(organ);
  return()=>loader.dispose();
 },[loader,organ,organId,edgeProfile,atomTarget]);
 useEffect(()=>{
  if(!ready)return;
  function dismissPanelsOnOutsidePress(event) {
   for(const control of [lightingControl.current,representationControl.current]){
    if(control?.open&&!control.contains(event.target))control.open=false;
   }
  }
  document.addEventListener('pointerdown',dismissPanelsOnOutsidePress,true);
  return ()=>document.removeEventListener('pointerdown',dismissPanelsOnOutsidePress,true);
 },[ready]);
 const rotatePress = useRotatePress(reducedMotion, ready ? organ.id : null);
 const choose=useCallback(id=>{
  if(guestPreview){
   const result=reserveGuestModel(readGuestModels(guestHistory.current).map(studioLibraryId),
    guestModels.has(id)?studioLibraryId(id):null,guestLibraryModels);
   guestHistory.current=result.models;
   setGuestCount(result.models.length);
   if(result.status!=='allowed'){
    setBlockedModel(guestModels.get(id)??null);
    return false;
   }
   try {window.localStorage.setItem(studioGuestStorageKey,JSON.stringify(result.models));} catch {}
  }
  setBlockedModel(null);
  if(id===selectedModel.current)return true;
  selectedModel.current=id;
  setRegionId(null);
  setShowProteinContext(false);
  setRepresentation(null);
  setLithiumBand('total');
  setRotationOverride(null);
  setSelection(initialSelection());
  setCameraCommand(null);
  setFillLevel(DEFAULT_FILL_LIGHT);
  setLightingPreference(null);
  if(lightingControl.current)lightingControl.current.open=false;
  if(representationControl.current)representationControl.current.open=false;
  setOrganId(id);
  return true;
 },[guestPreview]);
 useEffect(()=>{
  if(!publicAccess)return;
  if(!guestPreview){choose(requestedModel??'heart');return;}
  if(requestedModel){choose(requestedModel);return;}
  const {models}=reserveGuestModel(readGuestModels(guestHistory.current).map(studioLibraryId),null,guestLibraryModels);
  guestHistory.current=models;
  setGuestCount(models.length);
  if(models.length)choose(models.at(-1));
  else setWarmLibraryThumbnails(true);
 },[choose,guestPreview,publicAccess,requestedModel]);
 useEffect(()=>{
  if(blockedModel)accessHeading.current?.focus({preventScroll:true});
 },[blockedModel]);
 const shelf=useRef(null);
 const molecularSection=useRef(null),selectedShelf=useRef(null),selectedElement=useRef(null);
 const [browseRequest,setBrowseRequest]=useState(0);
 function browseMolecules(){
  setFilters({collection:'molecules'});
  setQuickSearchOpen(false);
  setQuery('');
  setBrowseRequest(n=>n+1);
 }
 useEffect(()=>{
  if(!browseRequest||!molecularSection.current)return;
  molecularSection.current.open=true;
  const heading=molecularSection.current.querySelector('summary');
  heading.focus({preventScroll:true});
  heading.scrollIntoView({block:'start'});
 },[browseRequest]);
 const revealMolecule=useCallback(()=>{
  if(activeFilterCount||taxonomy.collection!=='molecules'||!molecularSection.current)return;
  molecularSection.current.open=true;
  if(selectedShelf.current)selectedShelf.current.open=true;
  if(selectedElement.current)selectedElement.current.open=true;
 },[activeFilterCount,taxonomy.collection]);
 useEffect(()=>{revealMolecule();},[organId,revealMolecule]);
 useEffect(()=>{
  if(!openLibrary)return;
  const library=window.location.hash==='#studio-molecules'&&molecularSection.current
   ?molecularSection.current.querySelector('summary'):shelf.current;
  library?.scrollIntoView({block:'start',behavior:'instant'});
  library?.focus({preventScroll:true});
 },[openLibrary]);
 const [viewerScrollRequest, setViewerScrollRequest] = useState(null);
 useEffect(() => {
  if (viewerScrollRequest === null) return;
  // Move the page after React commits the model selection and the updated viewer.
  (accessHeading.current ?? stage.current)?.focus({preventScroll:true});
  scrollPageTo(0);
 }, [viewerScrollRequest]);
 const openShelfModel=(id,{focusViewer=true}={})=>{
  const allowed=choose(id);
  if(allowed){
   const url=new URL(window.location.href);
   if(url.searchParams.get('model')!==id||url.searchParams.has('view')||url.hash){
    url.searchParams.set('model',id);
    url.searchParams.delete('view');
    url.hash='';
    window.history.pushState(null,'',url);
   }
  }
  setQuickSearchOpen(false);
  if(focusViewer)setViewerScrollRequest(request => (request ?? 0) + 1);
 };
 const resumeModel=()=>{
  setBlockedModel(null);
  stage.current?.focus({preventScroll:true});
 };
 const blockedReturn=blockedModel?'/institute/3d-studio?model='+encodeURIComponent(blockedModel.id):null;
 const command=type=>{
  if(!atomic)setRotationOverride(false);
  setCameraCommand({type,serial:Date.now()+Math.random()});
 };
 const reset=()=>{if(isLithium)setLithiumBand('total');if(organ.viewProfile?.spinAxis)setRotationOverride(false);else if(specializedAstronomy)setRotationOverride(false);setRegionId(null);dispatch({type:'reset'});command('reset');};
 const sortedModels=publicAccess
  ? [...libraryCatalog].sort((a,b)=>studioLibraryLabel(a).localeCompare(studioLibraryLabel(b),'en'))
  : sortStudioModels(catalog);
 const visibleModels=filterStudioModels(sortedModels,{...filters,query:publicAccess?'':query});
 const quickResults=publicAccess&&query.trim()?filterStudioModels(sortedModels,{query}):[];
 const moleculeSearch=publicAccess&&/^(?:molecules?(?:\s*(?:&|and)\s*complexes)?|complexes)$/i.test(query.trim());
 const moleculeGroups=publicAccess?studioMoleculeShelves(visibleModels,shelfDay):[];
 const shelves=SORTED_MODEL_COLLECTIONS.map(([id,label])=>({id,label,entries:visibleModels.filter(item=>studioModelTaxonomy(item).collection===id)})).filter(({entries})=>entries.length);
 const availableTags=libraryCatalog.map(studioModelTaxonomy);
 const organisms=studioOrganisms(libraryCatalog);
 const availableCollections = new Set(availableTags.map(tags => tags.collection));
 const availableScales = new Set(availableTags.map(tags => tags.scale));
 const shelfCategories = SORTED_MODEL_COLLECTIONS.filter(([id]) => availableCollections.has(id));
 const systems=[...new Set(availableTags.flatMap(tags=>tags.systems))].sort();
 const groups=new Set(availableTags.flatMap(tags=>tags.biologicalGroups));
 const setFilter=(name,value)=>{
  setFilters(current=>({...current,[name]:value}));
  if(publicAccess&&name==='collection'&&value==='molecules'&&filterDisclosure.current){
   filterDisclosure.current.open=false;
   filterDisclosure.current.querySelector('summary').focus({preventScroll:true});
  }
 };
 const filterFields=[
  ['collection','Collection',shelfCategories],
  ['biologicalGroup','Biological group',Object.entries(BIOLOGICAL_GROUPS).filter(([value])=>groups.has(value))
   .sort(([,a],[,b])=>a.localeCompare(b,'en'))],
  ['system','Body system',systems.map(value=>[value,value])],
  ['organism','Organism',organisms.map(({id,scientificName,commonName})=>
   [id, commonName && scientificName ? `${commonName} (${scientificName})` : commonName ?? scientificName])],
  ['scale','Scale',Object.entries(MODEL_SCALES).filter(([id])=>availableScales.has(id))
   .sort(([,a],[,b])=>a.localeCompare(b,'en'))],
 ];
 const yawOnly=organ.viewMode==='front-cutaway-orbit'&&organ.viewProfile?.verticalHalfAngle===0;
 const structureControls=ready&&organ.viewProfile?.structureControls;
 const hidden=selection.hidden.includes(organ.id);
 const orbitView=atomic&&activeView?.id;
 const lithiumCloud=isLithium&&orbitView==='rho';
 const isotopeDetails=atomic&&<IsotopeDetails atom={atomic.atom} view={activeView} band={lithiumCloud?lithiumBand:undefined}/>;
 const playAtom=!!(orbitView&&autoRotate&&!hidden);
 useEffect(()=>{
  if(!playAtom)return;
  return watchFeaturedMotion(stage.current,speed=>setAtomicSpeed(()=>speed),window,{
   recoverOnStart:rotationOverride===true||!!cameraCommand,
  });
 },[playAtom,orbitView,organId,cameraCommand,rotationOverride]);
 const loadFailed=['error','context-lost','blocked','graphics-unavailable'].includes(load.status);
 useEffect(()=>{
  // Let the first model finish downloading and parsing before warming closed categories.
  if(publicAccess&&(ready||loadFailed||blockedModel))setWarmLibraryThumbnails(true);
 },[publicAccess,ready,loadFailed,blockedModel]);
 const guestWaiting=guestPreview&&!organId&&!blockedModel;
 const modelFilters = <details ref={filterDisclosure} className={styles.libraryFilters} onKeyDown={event => {
  if (!publicAccess || event.key !== 'Escape' || !event.currentTarget.open) return;
  event.preventDefault();
  event.currentTarget.open = false;
  event.currentTarget.querySelector('summary').focus();
 }}>
     <summary>
      <Icon name="sliders" size={16}/>
      <span>Filter models</span>
      {activeFilterCount>0&&<span className={styles.filterCount} aria-label={`${activeFilterCount} active filters`}>{activeFilterCount}</span>}
      <Icon name="arrow" size={14}/>
     </summary>
     <div className={styles.libraryFilterPanel}>
      {filterFields.map(([key,label,options])=>{
       const selected=filters[key]||'';
       const selectedLabel=options.find(([value])=>value===selected)?.[1];
       return <details key={key} name={filterGroupId} className={styles.filterCategory}>
        <summary>
         <span>{label}{selectedLabel&&<small>{selectedLabel}</small>}</span>
         <Icon name="arrow" size={14}/>
        </summary>
        <fieldset className={styles.filterOptions}>
         <legend className={styles.srOnly}>{label}</legend>
         {[['','All'],...options].map(([value,name])=>(
          <label key={value} className={styles.filterOption}>
           <input type="radio" name={`${filterGroupId}-${key}`} checked={selected===value}
            onChange={()=>setFilter(key,value)}/>
           <span>{name}</span>
          </label>
         ))}
        </fieldset>
       </details>;
      })}
      {!publicAccess && <button className={styles.clearFilters} type="button" disabled={!activeFilterCount}
       onClick={()=>setFilters({})}>Clear filters</button>}
     </div>
    </details>;
 const shelfThumbnail=id=>{
  const thumbnail=STUDIO_LIBRARY_THUMBNAILS[id];
  const preview=STUDIO_DISCOVERY_PREVIEWS[id];
  const src=thumbnail || (preview && preview+'-640.webp');
  return src&&<img className={styles.shelfModelThumb} src={src} width="52" height="52" alt=""
   loading={thumbnail&&warmLibraryThumbnails?'eager':'lazy'} fetchPriority="low" decoding="async"/>;
 };
 const shelfModelButton=(item,detail)=><button type="button" className={styles.shelfModelButton}
  aria-pressed={item.id===(handForearmView(item.id)?organId:studioLibraryId(organId))&&!blockedModel} onClick={()=>openShelfModel(item.id)}>
  {shelfThumbnail(item.id)}
  {detail?<span className={styles.shelfModelTitle}>{studioLibraryLabel(item)}<small>{detail}</small></span>:studioLibraryLabel(item)}
  <span aria-hidden="true">›</span>
 </button>;
 const shelfItems=(entries,variants=false,detailFor)=><ul className={styles.shelfModelRows+(variants?' '+styles.organModelVariants:'')}>
  {entries.map(item=><li key={item.id}>{shelfModelButton(item,detailFor?.(item))}</li>)}
 </ul>;
 const groupedItems=(collection,entries)=>{
  const molecules=collection==='molecules';
  const groups=molecules?moleculeGroups:studioAstronomyShelves(entries,shelfDay);
  const selected=molecules?groups.findIndex(group=>group.entries.some(item=>item.id===organId)):-1;
  const openIndex=selected>=0?selected:activeFilterCount>0&&(!molecules||groups.length===1)?0:-1;
  const grouped=new Set(groups.flatMap(group=>group.entries.map(item=>item.id)));
  const other=entries.filter(item=>!grouped.has(item.id));
  return <>
   {groups.map(({id,label,entries:models,cover},index)=><details key={id} name={shelfGroupName(collection)}
    ref={index===selected?selectedShelf:undefined} open={index===openIndex} className={styles.shelfOrganism+(['galaxies','atoms'].includes(id)?' '+styles.featuredShelf:'')}>
    <summary className={styles.shelfRow}>
     <span className={styles.shelfRowName}>
      {cover&&shelfThumbnail(cover.id)}
      {label}
     </span>
     <span className={styles.shelfCount}>{models.length} {models.length===1?'model':'models'}</span>
     <Icon name="arrow" size={16}/>
    </summary>
    <div className={styles.shelfContents}>
     {id==='atoms'?<AtomGrid entries={models} rows={shelfItems} selectedId={organId}
       selectedRef={selectedElement} groupName={shelfGroupName('elements')} arrow={<Icon name="arrow" size={16}/>}/>:
      shelfItems(models,false,id==='moons'?astronomyMoonParent:undefined)}
    </div>
   </details>)}
   {other.length>0&&shelfItems(other)}
  </>;
 };
 const organismItems=(entries,taxon)=>{
  const rows=studioOrganModelRows(entries).map(row=>{
   if(!publicAccess||!row.models.some(model=>model.id===HAND_FOREARM_VIEWS[0].id))return row;
   const models=HAND_FOREARM_VIEWS.map(view=>catalog.find(model=>model.id===view.id)).filter(Boolean);
   return models.length===2?{...row,models}:row;
  });
  const isExpandable=({label,models})=>models.length!==1||label!==studioLibraryLabel(models[0]);
  const firstExpandable=activeFilterCount>0?rows.findIndex(isExpandable):-1;
  return <ul className={styles.shelfModelRows}>
   {rows.map((row,index)=>{
    const {key,label,thumbnail,models}=row;
    return <li key={key}>
     {isExpandable(row)?<details name={shelfGroupName('organism-models',taxon)} className={styles.organModelGroup}
      open={index===firstExpandable}>
      <summary className={styles.organModelSummary}>
       {shelfThumbnail(thumbnail)}
       {label}
       <span className={styles.shelfCount}>{models.length} {models.length===1?'model':'models'}</span>
       <Icon name="arrow" size={15}/>
      </summary>
      {shelfItems(models,true)}
     </details>:shelfModelButton(models[0])}
    </li>;
   })}
  </ul>;
 };

 const modelSearch = (
   <div
    className={styles.searchWrap}
    ref={quickSearchWrap}
    onBlur={event => {
     if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setQuickSearchOpen(false);
    }}
    onKeyDown={e=>{if(publicAccess&&e.key==='Escape'&&quickSearchOpen){e.preventDefault();quickSearchInput.current?.focus();setQuickSearchOpen(false);}}}
   >
    <label className={styles.search}><Icon name="search" size={17}/><span className={styles.srOnly}>Search the 3D library</span><input ref={quickSearchInput} value={query} onFocus={()=>{if(publicAccess)setQuickSearchOpen(true);}} onChange={e=>{setQuery(e.target.value);if(publicAccess)setQuickSearchOpen(true);}} onKeyDown={e=>{if(publicAccess&&quickSearchOpen&&(moleculeSearch||quickResults.length)&&e.key==='Enter'){e.preventDefault();if(moleculeSearch)browseMolecules();else openShelfModel(quickResults[0].id);}}} type="search" placeholder="Search models…"/></label>
    {publicAccess&&quickSearchOpen&&query.trim()&&<div className={styles.quickResults} aria-label="Search results">
     {moleculeSearch&&<button type="button" className={styles.browseMolecules} onClick={browseMolecules}>Browse Molecules &amp; Complexes</button>}
     {quickResults.length ? <ul>{quickResults.map(item => <li key={item.id}>
      <button
       type="button"
       onMouseDown={event => {
        // Keep the input focused until Safari delivers the result's click.
        if (event.button === 0) event.preventDefault();
       }}
       onClick={() => openShelfModel(item.id)}
      >{item.label}</button>
     </li>)}</ul> : !moleculeSearch&&<p role="status">No models match that search.</p>}
    </div>}
   </div>
 );

 const library=<aside className={styles.library} aria-label="3D library">
    {publicAccess?<div className={styles.shelfHeader}><p className={styles.eyebrow}>The collection</p><h2 id="studio-library" ref={shelf} tabIndex={-1}>Model library</h2><p>{libraryCatalog.length} models to explore.</p></div>:<div className={styles.panelHeading}><h2>3D Library</h2><Icon name="book" size={16}/></div>}
    {publicAccess?<div id="studio-model-catalog" tabIndex={-1} className={styles.shelfToolbar}>
     {modelFilters}
     <button className={styles.shelfClear} type="button" disabled={!activeFilterCount}
      onClick={() => setFilters({})}>Clear filters</button>
     {modelSearch}
    </div>:modelFilters}
    {publicAccess?<div className={styles.shelfGroups} key={JSON.stringify(filters)}>
     {shelves.map(({id,label,entries},index)=><details key={id}
      id={id==='molecules'?'studio-molecules':undefined} ref={id==='molecules'?molecularSection:undefined}
      name={id==='molecules'?undefined:shelfGroupName('subjects')}
      open={id==='molecules'||(activeFilterCount>0&&index===0)} className={styles.shelfSubject}>
      <summary className={styles.shelfRow}>
       <span className={styles.shelfRowName}>{label}</span>
       <span className={styles.shelfCount}>
        {id==='molecules'&&moleculeGroups.length>0&&<span className={styles.shelfGroupCount}>{moleculeGroups.length} {moleculeGroups.length===1?'group':'groups'}</span>}
        {entries.length} {entries.length===1?'model':'models'}
       </span>
       <Icon name="arrow" size={16}/>
      </summary>
      <div className={styles.shelfContents}>
       {id==='organisms'?<>
        {studioOrganisms(entries).map(({id:taxon,scientificName,commonName,rank},index)=>{
         const models=entries.filter(item=>studioModelTaxonomy(item).taxon===taxon);
         return <details key={taxon} name={shelfGroupName('organisms')} open={activeFilterCount>0&&index===0} className={styles.shelfOrganism}>
          <summary className={styles.shelfRow}>
           <span className={styles.shelfRowName}>{commonName ?? <em>{scientificName}</em>}
            {commonName&&scientificName&&<span className={styles.shelfScientificName}>
             {rank==='order'?scientificName:<em>{scientificName}</em>}
            </span>}
           </span>
           <span className={styles.shelfCount}>{models.length} {models.length===1?'model':'models'}</span>
           <Icon name="arrow" size={16}/>
          </summary>
          <div className={styles.shelfContents}>{organismItems(models,taxon)}</div>
         </details>;
        })}
        {entries.some(item=>!studioModelTaxonomy(item).taxon)&&
         shelfItems(entries.filter(item=>!studioModelTaxonomy(item).taxon))}
       </>:id==='astronomy'||id==='molecules'?groupedItems(id,entries):shelfItems(entries)}
      </div>
     </details>)}
     {!visibleModels.length&&<p role="status" className={styles.empty}>No models match. Try a different filter.</p>}
    </div>:<nav aria-label="Choose a model" tabIndex={0} ref={libraryList} className={styles.organList}>
     {SORTED_MODEL_COLLECTIONS.map(([id,label])=>{
      const entries=visibleModels.filter(item=>studioModelTaxonomy(item).collection===id);
      return entries.length>0&&<details key={id} className={styles.libraryGroup}>
       <summary><span>{label}</span><Icon name="arrow" size={14}/></summary>
       {entries.map(item=>{
        const thumbnail=publicAccess ? STUDIO_LIBRARY_THUMBNAILS[item.id] : item.thumbnailURL;
        const itemTaxonomy=studioModelTaxonomy(item);
        return <button key={item.id} type="button" aria-pressed={item.id===organId}
         onClick={()=>choose(item.id)} className={styles.organItem}>
         {thumbnail
          ? <img src={thumbnail} alt="" width="44" height="44" loading="lazy" style={publicAccess ? {backgroundColor:'#000'} : undefined}/>
          : <span className={styles.modelIcon} aria-hidden="true"><Icon name="grid"/></span>}
         <span><strong>{item.label}</strong><small>{itemTaxonomy.subcollection||item.studioInfo.system||MODEL_SCALES[itemTaxonomy.scale]}</small></span>
         <span className={styles.selectedDot} aria-hidden="true"/>
        </button>;
       })}
      </details>;
     })}
     {!visibleModels.length&&<p className={styles.empty} role="status">No models match. Try a different search or filter.</p>}
    </nav>}
    {publicAccess&&discoveryModels.length>0&&<section className={styles.modelDiscovery} aria-labelledby="studio-discovery-title">
     <h3 id="studio-discovery-title" className={styles.discoveryHeading}>Discover models</h3>
     <ul className={styles.discoveryCards}>
      {discoveryModels.map(item=>{
       const preview=STUDIO_DISCOVERY_PREVIEWS[item.id];
       return <li key={item.id}>
        <button className={styles.discoveryCard} type="button" onClick={()=>openShelfModel(item.id)}>
         <span className={styles.discoveryArt}>
          <img src={preview ? preview+'-640.webp' : STUDIO_LIBRARY_THUMBNAILS[item.id]}
           srcSet={preview ? preview+'-640.webp 640w, '+preview+'.webp 1280w' : undefined}
           sizes="(max-width: 600px) 224px, (max-width: 1720px) 32vw, 540px"
           width="1280" height="960" alt="" loading="lazy" decoding="async"/>
         </span>
         <strong>{studioLibraryLabel(item)}</strong>
         <span className={styles.discoveryCategory}>{MODEL_COLLECTIONS[studioModelTaxonomy(item).collection]}</span>
        </button>
       </li>;
      })}
     </ul>
    </section>}
   </aside>;
 if(atomTarget===false)return <section className="nas-shell"><p role="status">This isotope is unavailable.</p>
  <Link href="/institute/3d-studio?view=library">Explore the model library</Link></section>;
 return <section className={publicAccess?styles.studio+' '+styles.editorialStudio:styles.studio} aria-labelledby="studio-title">
  {publicAccess ? <h1 className={styles.srOnly} id="studio-title">3D Studio</h1> : (
   <header className={styles.appbar}>
    <div className={styles.brand}><h1 id="studio-title">3D Studio</h1></div>
    {modelSearch}
   </header>
  )}
  {guestPreview&&<p className={styles.srOnly} role="status">{guestCount} of {STUDIO_GUEST_LIMIT} guest models explored</p>}
  {proteinContext&&organId&&!blockedModel&&<div className={styles.proteinModes} role="radiogroup" aria-label="ApoB-100 view">
   <label><input type="radio" name="apob100-view" checked={!showProteinContext} onChange={()=>setShowProteinContext(false)}/><span>Protein only</span></label>
   <label><input type="radio" name="apob100-view" checked={showProteinContext} onChange={()=>setShowProteinContext(true)}/><span>On LDL</span></label>
  </div>}
  <div className={styles.workspace}>
   {!publicAccess&&library}
   <div className={styles.stage+(handView?' '+styles.handViewStage:'')} ref={stage} tabIndex={ready?0:-1} role={atomic?'group':undefined}
    aria-label={atomic?[modelTitle,activeView?.label].filter(Boolean).join(' · '):publicAccess?'Selected 3D model':undefined}
    aria-keyshortcuts={atomicMotion?'Space':undefined}
    aria-description={atomicMotion?(autoRotate?'Press Space to stop motion.':'Press Space to resume motion.'):undefined}
    onKeyDownCapture={event=>{if(solarMotion&&autoRotate&&!autoRotateButton.current?.contains(event.target)&&!['Alt','Control','Meta','Shift'].includes(event.key))setRotationOverride(false);}}
    onKeyDown={event=>{if(!ready||event.target!==event.currentTarget)return;
     if(atomicMotion&&event.key===' '&&!event.altKey&&!event.ctrlKey&&!event.metaKey){
      event.preventDefault();
      if(!event.repeat)setRotationOverride(!autoRotate);
      return;
     }
     const direction={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[event.key];
     if(direction&&(!yawOnly||direction==='left'||direction==='right')){event.preventDefault();command(direction);}}} data-structure-controls={structureControls||undefined} data-atomic-stage={atomic?true:undefined} data-orbital-cloud={lithiumCloud||undefined} data-studio-model={organ.id} data-molecular-view={activeView?.id} data-protein-view={proteinContext&&!blockedModel?proteinView:undefined} data-model-status={ready?'ready':load.status} data-ready-model={ready?load.assetId:undefined}>
    <div className={styles.stageTop}>
     {handView&&!blockedModel&&<div className={styles.modelViewModes} role="group" aria-label="Hand and forearm view">
      {HAND_FOREARM_VIEWS.map(({id,label})=><button key={id} type="button" aria-pressed={handView.id===id}
       onClick={()=>openShelfModel(id,{focusViewer:false})}>{label}</button>)}
     </div>}
     {ready&&!specializedAstronomy&&<details name={activeView?'studio-display':undefined} className={styles.lightingControl} ref={lightingControl} onKeyDown={event=>{
      if(event.key!=='Escape'||!event.currentTarget.open)return;
      event.preventDefault();
      event.currentTarget.open=false;
      event.currentTarget.querySelector('summary')?.focus();
     }}>
      <summary className={styles.lightingButton} onClick={()=>{if(!activeView)setFillLevel(DEFAULT_FILL_LIGHT);}}><Icon name="light" size={17}/><span>Lighting</span></summary>
      <div className={styles.lightingPanel}>
       <div className={styles.lightingModes} data-active-mode={activeLighting} role="group" aria-label="Lighting mode">
        <button type="button" aria-label="Natural" aria-pressed={activeLighting==='sunlight'} onClick={()=>setLightingPreference('sunlight')}>Natural</button>
        <button type="button" aria-label="Studio" aria-pressed={activeLighting==='studio'} onClick={()=>setLightingPreference('studio')}>Studio</button>
       </div>
       <div><label htmlFor={fillLightId}>Fill light</label><output htmlFor={fillLightId}>{fillLevel}%</output></div>
       <input id={fillLightId} className={styles.fillLightSlider} type="range" min="0" max="100" step="1"
        value={fillLevel} aria-valuetext={fillLevel+'%'} style={{'--fill-light-level':fillLevel+'%'}}
        onChange={event=>setFillLevel(event.currentTarget.valueAsNumber)}/>
       <div aria-hidden="true"><span>Focus</span><span>Bright</span></div>
      </div>
     </details>}
     {activeView&&views.length>1&&<MolecularViews atomic={Boolean(atomic)} key={organ.id} control={representationControl} current={activeView} views={views} selected={selectedView} onChange={separate?.select??setRepresentation}/>}
     <button className={styles.iconButton} type="button" aria-label="Expand model view" title="Expand view" onClick={()=>{if(document.fullscreenElement)document.exitFullscreen();else stage.current?.requestFullscreen?.();}}><Icon name="expand" size={17}/></button></div>
    <div className={styles.toolRail} aria-label="Model tools">
     {organ.viewMode!=='front-cutaway-orbit'&&!reducedMotion?<button
      className={styles.rotateButton}
      ref={autoRotateButton}
      type="button"
      disabled={!ready}
      aria-pressed={autoRotate}
      aria-label={autoRotate?'Stop rotation':'Rotate automatically'}
      onClick={()=>setRotationOverride(!autoRotate)}
     ><Icon name="rotate"/><span>{autoRotate?'Stop':'Rotate'}</span></button>:     <button
      type="button"
      className={styles.rotateButton}
      disabled={!ready}
      aria-label="Rotate right"
      title={reducedMotion ? 'Rotate right' : 'Press and hold to rotate slowly'}
      onPointerDown={event => {
       if (event.isPrimary && event.button === 0) rotatePress.start();
      }}
      onPointerUp={rotatePress.stop}
      onPointerLeave={rotatePress.stop}
      onPointerCancel={rotatePress.stop}
      onLostPointerCapture={rotatePress.stop}
      onContextMenu={event => {if (event.pointerType === 'touch') event.preventDefault();}}
      onBlur={rotatePress.stop}
      onKeyDown={event => {
       if (event.key !== ' ' && event.key !== 'Enter') return;
       event.preventDefault();
       if (!event.repeat && !rotatePress.heldKey.current) {
        rotatePress.heldKey.current = event.key;
        rotatePress.start();
       }
      }}
      onKeyUp={event => {
       if (event.key !== rotatePress.heldKey.current) return;
       event.preventDefault();
       rotatePress.stop();
       if (!rotatePress.didHold.current) command('right');
       rotatePress.didHold.current = false;
      }}
      onClick={() => {
       const suppress = rotatePress.didHold.current;
       rotatePress.didHold.current = false;
       if (!suppress) command('right');
      }}
     ><Icon name="rotate"/><span>Rotate</span></button>}
     {!yawOnly&&<>
     <button type="button" disabled={!ready||organ.viewMode==='front-cutaway-orbit'} onClick={()=>command('in')} aria-label="Zoom in"><Icon name="zoom"/><span>Zoom in</span></button>
     <button type="button" disabled={!ready||organ.viewMode==='front-cutaway-orbit'} onClick={()=>command('out')} aria-label="Zoom out"><Icon name="minus"/><span>Zoom out</span></button>
     </>}
     {!specializedAstronomy&&!structureControls&&<>
     <button type="button" disabled={!regions.length} aria-pressed={showRegions&&regions.length>0} onClick={()=>setShowRegions(value=>!value)} aria-label="Toggle region markers"><Icon name="grid"/><span>Labels</span></button>
     <button type="button" disabled={!ready} aria-pressed={hidden} onClick={()=>{if(hidden)dispatch({type:'reset'});else{dispatch({type:'select',id:organ.id});dispatch({type:'hide'});}}}><Icon name="eye"/><span>{hidden?'Show':'Hide'}</span></button>
     </>}
     <span className={styles.railRule}/>
     <button type="button" disabled={!ready} onClick={reset} aria-label="Recenter view"><Icon name="reset"/><span>Recenter</span></button>
    </div>
    <div className={styles.viewport} onWheelCapture={() => {if (autoRotate&&!atomic) setRotationOverride(false);}}>
     {blockedModel?<div className={styles.guestStage}>
      <p className={styles.guestEyebrow}>Guest preview complete</p>
      <h2 ref={accessHeading} tabIndex={-1}>Keep exploring in 3D.</h2>
      <p>Sign in or create an account to open <strong>{blockedModel.label}</strong> and explore the full model library.</p>
      <div className={styles.guestActions}>
       <Link href={instituteSignInHref(blockedReturn,'signup')}>Create an account <span aria-hidden="true">→</span></Link>
       <Link href={instituteSignInHref(blockedReturn)}>Sign in</Link>
      </div>
      {organId?<button type="button" className={styles.guestBack} onClick={resumeModel}>Return to {organ.label}</button>
       :<a className={styles.guestBack} href="#studio-library">Browse model library</a>}
     </div>:guestWaiting?<div className={styles.guestStage}>
      <h2>Explore a model in 3D</h2>
      <p>Choose any {STUDIO_GUEST_LIMIT} models from the library to explore as a guest.</p>
      <div className={styles.guestActions}>
       <button type="button" onClick={()=>openShelfModel(organ.id)}>Explore {organ.label} <span aria-hidden="true">→</span></button>
       <a href="#studio-library">Browse models</a>
      </div>
     </div>:ready?<StudioViewport label={activeView?modelTitle+' · '+activeView.label:proteinContext?'Interactive ApoB-100 model':structureControls?organ.label:undefined} onViewState={reportView} preserveMaterials={organ.preserveMaterials===true} lighting={organ.lighting||(isPlanet?'planet-sunlight':undefined)} lightingMode={activeLighting} astronomy={organ.taxonomy?.collection==='astronomy'} fillLevel={fillLevel} orbitOptions={edgeProfile||organ.viewProfile||{}} interactionMode={organ.viewMode==='front-cutaway-orbit'?'rotation-only':'standard'} atomicView={orbitView} lithiumBand={isLithium?lithiumBand:undefined} motionSpeed={atomic?atomicSpeed:undefined} model={separate?.model??load.model} fallbackPoster={fallbackPoster} hiddenLayerNames={activeView?.hidden??(showProteinContext?undefined:proteinContext?.layerNames)} fallbackAlt={proteinFallbackAlt??(edgeProfile?'Milky Way galaxy reconstruction seen edge-on':structureControls?organ.label:undefined)} structures={organ.structures} selection={selection} reducedMotion={reducedMotion} regions={regions} selectedRegion={regionId} showRegions={showRegions} onSelectRegion={selectRegion} onClearRegion={()=>setRegionId(null)} onLearnRegion={learnRegion} autoRotate={atomic?playAtom&&!!atomicSpeed:autoRotate&&!yawOnly} heldRotation={rotatePress.holding} command={cameraCommand} onSelect={id=>{if(!atomic)dispatch({type:'select',id});}} onContextLost={()=>loader.contextLost()} onError={message=>{loader.reset();setLoad({status:'error',message});}}/>:loadFailed?<div className={styles.message}>{fallbackPoster&&<img className={styles.fallbackPreview} src={fallbackPoster} alt={proteinFallbackAlt??(edgeProfile?'Milky Way galaxy reconstruction seen edge-on':organ.viewProfile?.blackHoleLensing?"Still from the Sagittarius A* simulation":organ.viewProfile?.volumetricGalaxy?"Milky Way galaxy reconstruction":`Still preview of ${organ.label}`)}/>}<h2>{load.status==='graphics-unavailable'?'Still preview':'The model is unavailable.'}</h2><p role="status" aria-live="polite">{load.message}</p>{['error','context-lost'].includes(load.status)&&<button type="button" onClick={()=>{dispatch({type:'reset'});loader.load(organ);}}>Try again</button>}</div>:<StudioLoading/>}
    </div>
    {structureControls&&<StructureControls structures={organ.structures} selection={selection} dispatch={dispatch}/>}
    {lithiumCloud&&!hidden&&<div className={styles.modelViewModes+' '+styles.orbitalModes} role="group" aria-label="Orbital contribution">
     {LITHIUM_BANDS.map(([id,label])=><button key={id} type="button" data-band={id}
      aria-pressed={lithiumBand===id} onClick={()=>setLithiumBand(id)}>{label}</button>)}
    </div>}
    {ready&&!hidden&&atomic&&activeView?.id==='bohr'&&<BohrLegend particles={activeView.particles}/>}
    <div className={styles.stageBottom}>
     <div className={styles.stageCaption}>
      <div className={styles.stageHints}>
       {separate?.message?<span role="status" className={styles.rotationHint} data-visible="true">{separate.message}</span>:<span className={styles.rotationHint} data-visible={autoRotate && ready && !atomic} aria-hidden={!autoRotate || !ready || !!atomic}>{solarMotion?'Spinning · slow camera orbit':'Rotate to explore'}</span>}
       {regions.length > 0 && <span className={styles.rotationHint + " " + styles.regionHint} data-visible={!autoRotate} aria-hidden={autoRotate}>Select a dot to explore</span>}
      </div>
     </div>
    </div>
   </div>
   <aside className={styles.details+(overviewInfo?' '+styles.publicOverview:'')} aria-label="About this model">
    {overviewInfo?<ModelInformationPanel key={organ.id} record={overviewInfo} modelId={organ.id} title={modelTitle}
     category={MODEL_COLLECTIONS[taxonomy.collection]} headingRef={detailHeading} referenceHref={info.href}
     isotopeDetails={isotopeDetails}
     viewNote={isLithium?LITHIUM_NOTE:organ.viewMode==='front-cutaway-orbit'?info.view:undefined}
     rotationNote={solarMotion?`In Rotate mode, one second shows ${SOLAR_DISPLAY_MINUTES_PER_SECOND} minutes of body rotation. The camera slowly circles against a fixed star field.${solarMotion.note?' '+solarMotion.note:''}`:undefined}/>:<>
    <div className={styles.detailTitle}>{selectedRegion&&<button className={styles.backToOrgan} type="button" onClick={()=>setRegionId(null)}>← {organ.label} overview</button>}<p className={styles.eyebrow}>{selectedRegion?'Explore a region':MODEL_COLLECTIONS[taxonomy.collection]}</p><h2 ref={detailHeading} tabIndex={-1} className={selectedRegion?styles.regionTitle:undefined}>{selectedRegion?.label||organ.label}</h2><p className={styles.subtitle}>{selectedRegion?.short||info.subtitle}</p></div>
    <p className={styles.description}>{selectedRegion?.description||info.description}</p>
    {isotopeDetails}
    {(info.sources??(info.source?[info.source]:[])).map(source=><a key={source.href} className={styles.referenceLink} href={source.href} target="_blank" rel="noreferrer">{source.label} <span aria-hidden="true">↗</span></a>)}
    {info.href&&<Link className={styles.referenceLink} href={info.href}>View in the Drug Library <span aria-hidden="true">↗</span></Link>}
    {selectedRegion&&<a className={styles.referenceLink} href={selectedRegion.sourceURL} target="_blank" rel="noreferrer">{selectedRegion.sourceLabel} <span aria-hidden="true">↗</span></a>}
    </>}
    {regions.length>0&&<div className={styles.regionIndex}><h3>Explore this organ</h3><nav aria-label={`Regions of ${organ.label}`}>{regions.map(region=><button type="button" key={region.id} aria-pressed={region.id===regionId} onClick={()=>selectRegion(region.id)}><i aria-hidden="true"/><span>{region.label}</span><span aria-hidden="true">↗</span></button>)}</nav></div>}
    {!overviewInfo&&<div className={styles.detailDisclosures} key={organ.id}>
     <details className={styles.detailDisclosure}>
      <summary><span>At a glance</span><Icon name="arrow" size={16}/></summary>
      <dl className={styles.modelFacts}>
       {info.system&&<div><dt>System</dt><dd>{info.system}</dd></div>}
       <div><dt>Scale</dt><dd>{MODEL_SCALES[taxonomy.scale]}</dd></div>
       <div><dt>View</dt><dd>{atomic&&activeView?activeView.label:info.view||'Illustrative surface model'}</dd></div>
       {solarMotion&&<div><dt>Rotation period</dt><dd><a href={solarMotion.source} target="_blank" rel="noreferrer" title={solarMotion.label}>{solarPeriodLabel(solarMotion.hours)}</a></dd></div>}
      </dl>
      {solarMotion&&<p className={styles.modelNote}>In Rotate mode, one second shows {SOLAR_DISPLAY_MINUTES_PER_SECOND} minutes of body rotation. The camera slowly circles against a fixed star field. {solarMotion.note}</p>}
     </details>
     <details className={styles.detailDisclosure}>
      <summary><span>{regions.length?'About the markers':'Model notes'}</span><Icon name="arrow" size={16}/></summary>
      <p className={styles.modelNote}>{isLithium?LITHIUM_NOTE:atomic?.field==='helium-1s2'?'The fixed-nucleus Hartree–Fock approximation treats each electron in the average field of the other. The cloud and surface share a scale. The schematic and nucleus use separate magnification.':atomic?'The cloud and surface use the fixed-nucleus 1s approximation. The schematic and nucleus use separate illustrative scales.':regions.length?'Markers identify illustrative regions, not separately segmented tissues. Rotate the model to see different surfaces.':taxonomy.collection==='medications'?'Rotate the model to examine its exterior.':'Rotate the model to examine its visible form. This illustration does not simulate physiology.'}</p>
     </details>
    </div>}
    <div className={styles.detailFoot}><span>NaS Research</span><span>{publicAccess?"3D Studio":"Private preview"}</span></div>
   </aside>
  </div>
  {publicAccess&&<><a className={styles.shelfLink} href="#studio-library" onClick={revealMolecule}>Explore the model library <span aria-hidden="true">↓</span></a>{library}</>}
  {!publicAccess && <footer className={styles.credit}><span>{organ.viewMode==='front-cutaway-orbit'?'Drag to rotate':'Drag to rotate · Scroll to zoom · Right-drag to pan'}</span></footer>}
 </section>;
}
