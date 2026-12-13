export const ALBUTEROL_MODELS = [
  {
    "id": "generic-capped-inhaler",
    "label": "Albuterol Metered-Dose Inhaler",
    "deliveryURL": "/learn/pharmacy/models/albuterol/generic-capped-inhaler-c29785605373f19f.glb",
    "sourceSHA256": "c29785605373f19f3dddc191e9237a88baf6339fb1d5bd06ddc663d5d6f2d65b",
    "byteBudget": 3192200
  },
  {
    "id": "perrigo-8-5-g-carton",
    "label": "Perrigo Albuterol Carton",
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
