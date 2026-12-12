export function deliveryBlock(asset) {
 const publicUse=asset?.deliveryScope==='nas-public-website' && asset.publicationApproved===true && asset.rights?.publicWebsiteUseAuthorized===true;
 if (!publicUse && !asset?.rights?.adaptationPermitted && !(asset?.rights?.privateLocalUseAuthorized && asset.deliveryScope === 'loopback-admin-only')) return 'Source rights have not been verified.';
 if (!asset.deliveryApproved || !asset.deliveryURL) return 'This model has not been mounted for private review.';
 return null;
}

// User authorizes use under their MIT representation; no independent LICENSE verification or public release implied.
export const ATELIER_ORGANS = Object.freeze([
  {
    "id": "heart",
    "label": "Heart",
    "thumbnailURL": "/studio/anatomy/atelier/thumbs/heart.webp",
    "studioInfo": Object.freeze({
      "system": "Cardiovascular system",
      "subtitle": "The rhythm of life",
      "description": "The heart pumps blood to the lungs for oxygen and sends oxygen-rich blood to the rest of the body."
    }),
    "deliveryURL": "/studio/anatomy/atelier/heart.glb",
    "deliveryApproved": true,
    "deliveryScope": "loopback-admin-only",
    "publicationApproved": false,
    "sourceSHA256": "ef48b43442dbbe2819d6035f8bbf1391d2c3fefbe842863c9c7c1a22cc6cd748",
    "byteBudget": 3322172,
    "rights": {
      "privateLocalUseAuthorized": true,
      "licenseVerified": false,
      "userProvidedLicense": "MIT",
      "userAuthorizedUse": true,
      "licenseEvidence": "user-provided representation; independent license file not verified"
    },
    "structures": [
      {
        "id": "heart",
        "label": "Heart",
        "ontologyId": ""
      }
    ]
  },
  {
    "id": "brain",
    "label": "Brain",
    "thumbnailURL": "/studio/anatomy/atelier/thumbs/brain.webp",
    "studioInfo": Object.freeze({
      "system": "Nervous system",
      "subtitle": "A world of connections",
      "description": "The brain processes information and coordinates movement and vital functions. This model shows its folded surface, cerebellum, and brainstem."
    }),
    "deliveryURL": "/studio/anatomy/atelier/brain.glb",
    "deliveryApproved": true,
    "deliveryScope": "loopback-admin-only",
    "publicationApproved": false,
    "sourceSHA256": "2cd5e7178f1e5de707bb97c2c06f6c34fb5aaad28132445c0afcb4f0fd67c811",
    "byteBudget": 2571616,
    "rights": {
      "privateLocalUseAuthorized": true,
      "licenseVerified": false,
      "userProvidedLicense": "MIT",
      "userAuthorizedUse": true,
      "licenseEvidence": "user-provided representation; independent license file not verified"
    },
    "structures": [
      {
        "id": "brain",
        "label": "Brain",
        "ontologyId": ""
      }
    ]
  },
  {
    "id": "lungs",
    "label": "Lungs",
    "thumbnailURL": "/studio/anatomy/atelier/thumbs/lungs.webp",
    "studioInfo": Object.freeze({
      "system": "Respiratory system",
      "subtitle": "Every breath, an exchange",
      "description": "The lungs bring air and blood close together so oxygen enters the blood and carbon dioxide can be breathed out."
    }),
    "deliveryURL": "/studio/anatomy/atelier/lungs.glb",
    "deliveryApproved": true,
    "deliveryScope": "loopback-admin-only",
    "publicationApproved": false,
    "sourceSHA256": "81617c9fc2f2b7bf1e7d874b89614c89b09f2f68318e64997c68c948cfa9abdc",
    "byteBudget": 4457000,
    "rights": {
      "privateLocalUseAuthorized": true,
      "licenseVerified": false,
      "userProvidedLicense": "MIT",
      "userAuthorizedUse": true,
      "licenseEvidence": "user-provided representation; independent license file not verified"
    },
    "structures": [
      {
        "id": "lungs",
        "label": "Lungs",
        "ontologyId": ""
      }
    ]
  },
  {
    "id": "liver",
    "label": "Liver",
    "thumbnailURL": "/studio/anatomy/atelier/thumbs/liver.webp",
    "studioInfo": Object.freeze({
      "system": "Digestive system",
      "subtitle": "An organ of transformation",
      "description": "The liver processes and stores nutrients, produces bile for digestion, and breaks down many substances in the blood."
    }),
    "deliveryURL": "/studio/anatomy/atelier/liver.glb",
    "deliveryApproved": true,
    "deliveryScope": "loopback-admin-only",
    "publicationApproved": false,
    "sourceSHA256": "e4f11a9c0762eb9dc4309dcd0d5c3e3958ccacab915267da4e7775894b674990",
    "byteBudget": 2661408,
    "rights": {
      "privateLocalUseAuthorized": true,
      "licenseVerified": false,
      "userProvidedLicense": "MIT",
      "userAuthorizedUse": true,
      "licenseEvidence": "user-provided representation; independent license file not verified"
    },
    "structures": [
      {
        "id": "liver",
        "label": "Liver",
        "ontologyId": ""
      }
    ]
  },
  {
    "id": "kidneys",
    "label": "Kidneys",
    "thumbnailURL": "/studio/anatomy/atelier/thumbs/kidneys.webp",
    "studioInfo": Object.freeze({
      "system": "Urinary system",
      "subtitle": "Balance, continuously",
      "description": "The kidneys filter waste and excess water from the blood to make urine. They also help regulate salts and fluid balance."
    }),
    "deliveryURL": "/studio/anatomy/atelier/kidneys.glb",
    "deliveryApproved": true,
    "deliveryScope": "loopback-admin-only",
    "publicationApproved": false,
    "sourceSHA256": "e3e0a58372d794d68b181d1d453ff4362da972667c28711e153c5f34064cf165",
    "byteBudget": 2191788,
    "rights": {
      "privateLocalUseAuthorized": true,
      "licenseVerified": false,
      "userProvidedLicense": "MIT",
      "userAuthorizedUse": true,
      "licenseEvidence": "user-provided representation; independent license file not verified"
    },
    "structures": [
      {
        "id": "kidneys",
        "label": "Kidneys",
        "ontologyId": ""
      }
    ]
  },
  {
    "id": "eyeball",
    "label": "Eye",
    "thumbnailURL": "/studio/anatomy/atelier/thumbs/eyeball.webp",
    "studioInfo": Object.freeze({
      "system": "Sensory system",
      "subtitle": "A window into vision",
      "description": "The eye focuses light onto the retina, which converts it into signals the brain uses for vision. This model shows the eye from the outside."
    }),
    "deliveryURL": "/studio/anatomy/atelier/eyeball.glb",
    "deliveryApproved": true,
    "deliveryScope": "loopback-admin-only",
    "publicationApproved": false,
    "sourceSHA256": "584337a2efc7d3c03d7326ca930217c4f7e5eca0a32a8cec141c7388ecc8a1c7",
    "byteBudget": 2204640,
    "rights": {
      "privateLocalUseAuthorized": true,
      "licenseVerified": false,
      "userProvidedLicense": "MIT",
      "userAuthorizedUse": true,
      "licenseEvidence": "user-provided representation; independent license file not verified"
    },
    "structures": [
      {
        "id": "eyeball",
        "label": "Eye",
        "ontologyId": ""
      }
    ]
  },
  {
    "id": "intestine",
    "label": "Intestine",
    "thumbnailURL": "/studio/anatomy/atelier/thumbs/intestine.webp",
    "studioInfo": Object.freeze({
      "system": "Digestive system",
      "subtitle": "A remarkable journey",
      "description": "The small intestine absorbs most nutrients. The large intestine absorbs more water and compacts the remaining material into stool."
    }),
    "deliveryURL": "/studio/anatomy/atelier/intestine.glb",
    "deliveryApproved": true,
    "deliveryScope": "loopback-admin-only",
    "publicationApproved": false,
    "sourceSHA256": "d4423ba0c8f08ac7652396e2530482f874e4964a9c3f1b71440f0493048bea26",
    "byteBudget": 1981804,
    "rights": {
      "privateLocalUseAuthorized": true,
      "licenseVerified": false,
      "userProvidedLicense": "MIT",
      "userAuthorizedUse": true,
      "licenseEvidence": "user-provided representation; independent license file not verified"
    },
    "structures": [
      {
        "id": "intestine",
        "label": "Intestine",
        "ontologyId": ""
      }
    ]
  },
  {
    "id": "pancreas",
    "label": "Pancreas",
    "thumbnailURL": "/studio/anatomy/atelier/thumbs/pancreas.webp",
    "studioInfo": Object.freeze({
      "system": "Digestive & endocrine systems",
      "subtitle": "A quiet regulator",
      "description": "The pancreas makes enzymes that help digest food and hormones, including insulin and glucagon, that regulate blood sugar."
    }),
    "deliveryURL": "/studio/anatomy/atelier/pancreas.glb",
    "deliveryApproved": true,
    "deliveryScope": "loopback-admin-only",
    "publicationApproved": false,
    "sourceSHA256": "e5213bf8ed66e8ed4eb2a9d1c7a6922fb926eac85de8c5979e780ca1abcaf1c3",
    "byteBudget": 4849580,
    "rights": {
      "privateLocalUseAuthorized": true,
      "licenseVerified": false,
      "userProvidedLicense": "MIT",
      "userAuthorizedUse": true,
      "licenseEvidence": "user-provided representation; independent license file not verified"
    },
    "structures": [
      {
        "id": "pancreas",
        "label": "Pancreas",
        "ontologyId": ""
      }
    ]
  },
  {
    "id": "skin",
    "label": "Skin",
    "thumbnailURL": "/studio/anatomy/atelier/thumbs/skin.webp",
    "studioInfo": Object.freeze({
      "system": "Integumentary system",
      "subtitle": "The boundary that connects us",
      "description": "Skin protects the body and helps regulate temperature. This cutaway shows its layers, hair follicles, and underlying tissues."
    }),
    "deliveryURL": "/studio/anatomy/atelier/skin.glb",
    "deliveryApproved": true,
    "deliveryScope": "loopback-admin-only",
    "publicationApproved": false,
    "sourceSHA256": "8183ffe3527b3f071c41c55e41ffaf673df8d02a1405e95e644ac5d89cd6f5f9",
    "byteBudget": 5790184,
    "rights": {
      "privateLocalUseAuthorized": true,
      "licenseVerified": false,
      "userProvidedLicense": "MIT",
      "userAuthorizedUse": true,
      "licenseEvidence": "user-provided representation; independent license file not verified"
    },
    "structures": [
      {
        "id": "skin",
        "label": "Skin",
        "ontologyId": ""
      }
    ]
  }
]);
