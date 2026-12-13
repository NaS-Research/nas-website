export const ALBUTEROL_MODELS = [
  {
    "id": "generic-capped-inhaler",
    "label": "Albuterol Metered-Dose Inhaler",
    "deliveryURL": "/learn/pharmacy/models/albuterol/generic-capped-inhaler-v02-a50ff0b728656853.glb",
    "sourceSHA256": "a50ff0b728656853057220e416869f9e881e69944c61e6686a06ecc86c1b0cb7",
    "byteBudget": 4822916
  },
  {
    "id": "perrigo-8-5-g-carton",
    "label": "Albuterol Inhaler Packaging",
    "deliveryURL": "/learn/pharmacy/models/albuterol/perrigo-8-5-g-carton-9ffde19eb5e2e10d.glb",
    "sourceSHA256": "9ffde19eb5e2e10d9bdec0bc871de78e8abe12a8f8a6500575a64baa9416e433",
    "byteBudget": 1199284
  }
].map(model => Object.freeze({
  ...model,
  structures: [{id: model.id, label: model.label}],
  deliveryScope: 'nas-public-website',
  deliveryApproved: true,
  publicationApproved: true,
  rights: {publicWebsiteUseAuthorized: true},
  preserveMaterials: true,
}));
