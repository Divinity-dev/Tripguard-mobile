import API from "../lib/api";

export const getAccommodations = async (params = {}) => {
  const response = await API.get("/accommodations", { params });
  return response.data;
};

export const getAccommodationBySlug = async (slug) => {
  const response = await API.get(`/accommodations/${encodeURIComponent(slug)}`);
  return response.data.accommodation;
};

export const getSavedAccommodations = async () => {
  const response = await API.get("/saved");
  return response.data.savedAccommodations || [];
};

export const saveAccommodation = async (accommodationId) => {
  const response = await API.post(`/saved/${accommodationId}`);
  return response.data;
};

export const removeSavedAccommodation = async (accommodationId) => {
  const response = await API.delete(`/saved/${accommodationId}`);
  return response.data;
};

export const getAccommodationReviews = async (accommodationId) => {
  const response = await API.get(`/reviews/accommodation/${accommodationId}`);
  return response.data;
};