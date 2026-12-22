import {entry as lipids} from '../../app/learn/lipoproteins/catalog.mjs';
import {entry as albuterol} from '../../app/learn/albuterol/catalog.mjs';
import {entry as saliva} from '../../app/learn/saliva/catalog.mjs';
import {entry as saturn} from '../../app/learn/saturn-rings/catalog.mjs';
import {entry as respiratory} from '../../app/learn/respiratory/catalog.mjs';

// One entry per public destination. Only include models used in the work.
// Keep production notes, unlisted pages and possible matches out of this file.
const appearances=new Map();
function feature(ids,kind,title,detail,href) {
 const row=Object.freeze({kind,title,detail,href});
 for(const id of ids) appearances.set(id,[...(appearances.get(id)??[]),row]);
}
function lesson(ids,entry,section,detail) {
 feature(ids,'lesson',entry.title,detail,entry.href+'#'+section);
}
function video(ids,title,youtubeId,detail='NaS Institute') {
 feature(Array.isArray(ids)?ids:[ids],'video',title,detail,'https://www.youtube.com/watch?v='+youtubeId);
}

lesson(['lipoprotein-cutaway'],lipids,'structure','Particle structure');
lesson(['bronchial-tree','alveolar-acinus'],albuterol,'airway-narrowing','Airway narrowing');
lesson(['beta2-adrenergic-receptor'],albuterol,'receptor-signaling','Receptor signaling');
lesson(['lungs'],albuterol,'applied-case','Applied case');
lesson(['parotid-acinus-and-duct-cutaway'],saliva,'acinus-and-duct','Acinar secretion');
lesson(['saturn'],saturn,'rings','Inside the rings');
lesson(['alveolar-acinus'],respiratory,'airways','Airways · Stops 4–5');
lesson(['lungs'],respiratory,'airways','Airways · Lung illustration');

feature(['generic-capped-inhaler'],'resource',albuterol.title,'Module cover',albuterol.href);
feature(['atorvastatin-tablet','generic-capped-inhaler'],'resource','Featured drug profiles','Drug Library cover','/institute#workspace-drug-library-heading');
feature(['kidneys'],'resource','Learning resources','Interactive kidney model','/institute/resources#anatomy-studio');
feature(['generic-capped-inhaler','perrigo-8-5-g-carton'],'drug','Albuterol in 3D',
 'Inhaler and packaging','/institute/drug-library/albuterol#albuterol-3d');

video('saturn','What Are Saturn’s Rings Made Of?','9ATdg3OL-G0');
video('intestine','The Journey Through Your Intestines: From Small Intestine to Rectum','zpXm6_4ZRQw');
video('intestine','Inside Your Intestines','3O18vMQag6w','NaS Institute · Short');

video('bronchial-tree','The Hidden Tree Behind Every Breath','dzYbrbnu4lc','NaS Institute · Earlier version');
video('bronchial-tree','Where Does Your Next Breath Go?','30vMt_etNtc','NaS Institute · Short · Earlier version');
video('lungs','Meet Your Lungs: Shape, Position and the Airways That Connect Them','kxq-MxuYT0E');
video('lungs','One Airway, Two Lungs','t7zu9urib0s','NaS Institute · Short');
video(['heart','internal-heart-cutaway'],'Heart Failure Explained: Ejection Fraction, Filling Pressure & Blood Flow','pmw-yY_f0c4');
video('internal-heart-cutaway','Ejection Fraction Explained: Amount vs Percentage','10k8BA6baOM','NaS Institute · Short');
video(['kidneys','heart','brain','intestine'],'Kidney Hormones Made Simple: ADH, RAAS, ANP & PTH','NcsCwwdzFfk');
video('heart','Kidney Hormones: Four Signals, Four Jobs','U4g7IxqUtfg','NaS Institute · Short');

feature(['octopus-arm-cutaway'],'research','Anatomy Studio is now 3D Studio','Opening film','/research/introducing-nas-3d-studio');
function gallery(ids,anchor,detail) {
 feature(ids,'research','Anatomy Studio is now 3D Studio',detail,'/research/introducing-nas-3d-studio#'+anchor);
}
gallery(['sun','lipid-bilayer','beta2-adrenergic-receptor','human-inner-ear'],'studio-announcement-featured','Featured models');
gallery(['taste-bud-cutaway','whole-tongue'],'look-closer','A closer look at life in 3D');
gallery(['metformin-bottle','generic-capped-inhaler','parotid-acinus-and-duct-cutaway','alveolar-acinus'],
 'studio-announcement-examples','Model gallery');
feature(['eyeball','lungs'],'research','Introducing Anatomy Studio','Model illustrations',
 '/research/introducing-anatomy-studio#explore-the-studio-today');
feature(['lymphocyte','normal-rbc','internal-heart-cutaway'],'research','Introducing Anatomy Studio','Interactive models',
 '/research/introducing-anatomy-studio#building-biobank');

export const appearanceModelIds=Object.freeze([...appearances.keys()]);
export function modelAppearances(modelId) {
 return appearances.get(modelId) ?? [];
}
