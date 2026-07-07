import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

export const getStudents = () => api.get('/students')
export const getStudent = (id) => api.get(`/students/${id}`)
export const createStudent = (payload) => api.post('/students', payload)
export const updateStudent = (id, payload) => api.put(`/students/${id}`, payload)
export const deleteStudent = (id) => api.delete(`/students/${id}`)
export const addGrade = (id, payload) => api.post(`/students/${id}/grades`, payload)
export const deleteGrade = (studentId, gradeId) => api.delete(`/students/${studentId}/grades/${gradeId}`)
