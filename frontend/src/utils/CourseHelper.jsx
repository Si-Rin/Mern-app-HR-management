import api from './api';

const base = '/courses';

export const fetchCourses = () =>
  api.get(base)
       .then(res => res.data.courses);

export const fetchCourseById = id =>
  api.get(`${base}/${id}`)
       .then(res => res.data.course);

export const createCourse = data =>
  api.post(`${base}/add`, data)
       .then(res => res.data.course);

export const updateCourse = (id, data) =>
  api.put(`${base}/${id}`, data)
       .then(res => res.data.course);

export const deleteCourse = id =>
  api.delete(`${base}/${id}`);
