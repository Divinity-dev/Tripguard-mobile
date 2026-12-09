export const uploadPropertyImage = async (asset, folder = "tripguard/accommodations", uploadPresetOverride) => {
  const cloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = uploadPresetOverride || process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error("Cloudinary upload is not configured. Add the public cloud name and unsigned upload preset to .env.");
  }

  const body = new FormData();
  body.append("file", {
    uri: asset.uri,
    name: asset.fileName || `tripguard-${Date.now()}.jpg`,
    type: asset.mimeType || "image/jpeg",
  });
  body.append("upload_preset", uploadPreset);
  body.append("folder", folder);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body,
  });

  const data = await response.json();

  if (!response.ok || !data.secure_url) {
    throw new Error(data.error?.message || "Unable to upload property image.");
  }

  return data.secure_url;
};