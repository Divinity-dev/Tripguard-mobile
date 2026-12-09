import API from "../lib/api";

export const getMyReviews = async () => {
  const response = await API.get("/reviews/my-reviews");
  return response.data.reviews || [];
};

export const createReview = async (payload) => {
  const response = await API.post("/reviews", payload);
  return response.data.review;
};

export const updateReview = async (id, payload) => {
  const response = await API.patch(`/reviews/${id}`, payload);
  return response.data.review;
};

export const deleteReview = async (id) => {
  const response = await API.delete(`/reviews/${id}`);
  return response.data;
};