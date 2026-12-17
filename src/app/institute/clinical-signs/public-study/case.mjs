// One content record, independent of delivery and camera. Later static signs can
// use media.type='image' without mounting the motion viewer.
export const clinicalCase=Object.freeze({
  id:'horizontal-jerk-nystagmus',title:'Nystagmus',system:'Neurologic',
  region:'Eyes',type:'Sign',aliases:['ocular oscillation','right-beating nystagmus'],
  definition:'Nystagmus is an involuntary, recurring movement of the eyes.',
  summary:'Compare steady fixation with a right-beating horizontal jerk.',
  whatToNotice:'Both eyes drift slowly toward the patient’s left, then return quickly to their right. The quick phase gives this example its name: right-beating. In this face-on view, the patient’s right is on your left.',
  source:'https://eyewiki.aao.org/Nystagmus',
  dictionaryTerm:'nystagmus', // Not linked until a verified entry is available.
  media:Object.freeze({type:'motion',rig:'frontal-two-eye-pivots',views:['normal','jerk'],waveform:'schematic-right-beating'})
});
