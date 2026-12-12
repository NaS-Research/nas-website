import { PUBLIC_STUDIO_ORGANS } from "./public-registry.mjs";

const stills = [
  ["alveolar-acinus", null, "Cutaway of alveolar air sacs, their airway, and surrounding blood vessels"],
  ["normal-rbc", "/anatomy-release-preview/model-stills/normal-rbc-native-1920-ab8bc6a3da9f550b.webp", "Red blood cell showing its dimpled center"],
  ["platelet-activated", null, "Activated platelet with extensions projecting from its surface"],
  ["internal-heart-cutaway", "/anatomy-release-preview/model-stills/internal-heart-cutaway-native-1920-9cdb0f92662fc5dd.webp", "Heart cutaway showing the chambers"],
  ["eosinophil", null, "Three-dimensional model of an eosinophil"],
  ["lymphocyte", "/anatomy-release-preview/model-stills/lymphocyte-no-corner-ui-0275205435e6da10.svg", "Three-dimensional model of a lymphocyte"],
  ["platelet-resting", null, "Three-dimensional model of a resting platelet"],
];

export const HOME_MODEL_ROSTER = stills.flatMap(([id, image, alt]) => {
  const model = PUBLIC_STUDIO_ORGANS.find((entry) => entry.id === id);
  const still = image ?? model?.thumbnailURL;
  if (!model?.publicationApproved || !still) return [];

  const { label, deliveryURL, deliveryApproved, deliveryScope, publicationApproved, sourceSHA256,
    byteBudget, structures, preserveMaterials, viewProfile, rights } = model;
  const asset = {
    id, label, deliveryURL, deliveryApproved, deliveryScope, publicationApproved, sourceSHA256,
    byteBudget, structures, preserveMaterials, viewProfile,
    rights: { publicWebsiteUseAuthorized: rights.publicWebsiteUseAuthorized },
  };
  return [{ id, title: label, description: model.studioInfo.description, image: still, alt, asset }];
});
