import { useEffect, useMemo, useState } from 'react'
import { FiEdit2, FiPlus, FiTrash2, FiBookOpen } from 'react-icons/fi'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import {
  addGrade,
  createStudent,
  deleteGrade,
  deleteStudent,
  getStudents,
  updateStudent,
} from './api'

const initialStudentForm = {
  studentCode: '',
  fullName: '',
  className: '',
}

const initialGradeForm = {
  subjectName: '',
  score: '',
  semester: '',
}

function App() {
  const [students, setStudents] = useState([])
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [studentForm, setStudentForm] = useState(initialStudentForm)
  const [gradeForm, setGradeForm] = useState(initialGradeForm)
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false)
  const [isGradeModalOpen, setIsGradeModalOpen] = useState(false)
  const [editingStudentId, setEditingStudentId] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadStudents = async (preserveSelectedStudentId = null) => {
    try {
      const { data } = await getStudents()
      setStudents(data)
      setLoading(false)
      setSelectedStudent((currentSelectedStudent) => {
        const targetId = currentSelectedStudent?.id ?? preserveSelectedStudentId
        if (!targetId) return null
        return data.find((student) => student.id === targetId) || null
      })
    } catch (error) {
      toast.error('Không thể tải danh sách học sinh')
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStudents()
  }, [])

  const openCreateStudentModal = () => {
    setEditingStudentId(null)
    setStudentForm(initialStudentForm)
    setIsStudentModalOpen(true)
  }

  const openEditStudentModal = (student) => {
    setEditingStudentId(student.id)
    setStudentForm({
      studentCode: student.studentCode,
      fullName: student.fullName,
      className: student.className,
    })
    setIsStudentModalOpen(true)
  }

  const handleStudentSubmit = async (event) => {
    event.preventDefault()
    try {
      if (editingStudentId) {
        await updateStudent(editingStudentId, studentForm)
        toast.success('Đã cập nhật học sinh')
      } else {
        await createStudent(studentForm)
        toast.success('Đã thêm học sinh')
      }
      setIsStudentModalOpen(false)
      setStudentForm(initialStudentForm)
      loadStudents()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Thao tác thất bại')
    }
  }

  const handleDeleteStudent = async (studentId) => {
    if (!window.confirm('Xóa học sinh này cùng toàn bộ điểm số?')) return
    try {
      await deleteStudent(studentId)
      toast.success('Đã xóa học sinh')
      if (selectedStudent?.id === studentId) {
        setSelectedStudent(null)
      }
      loadStudents()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Xóa thất bại')
    }
  }

  const openGradeModal = (student) => {
    setSelectedStudent(student)
    setGradeForm(initialGradeForm)
    setIsGradeModalOpen(true)
  }

  const handleGradeSubmit = async (event) => {
    event.preventDefault()
    if (!selectedStudent) return
    try {
      const { data: updatedStudent } = await addGrade(selectedStudent.id, {
        ...gradeForm,
        score: Number(gradeForm.score),
      })
      toast.success('Đã thêm điểm')
      setIsGradeModalOpen(false)
      setGradeForm(initialGradeForm)
      setSelectedStudent(updatedStudent)
      await loadStudents(updatedStudent.id)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Thêm điểm thất bại')
    }
  }

  const handleDeleteGrade = async (studentId, gradeId) => {
    try {
      await deleteGrade(studentId, gradeId)
      toast.success('Đã xóa điểm')
      loadStudents()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Xóa điểm thất bại')
    }
  }

  const totalStudents = useMemo(() => students.length, [students])
  const totalGrades = useMemo(() => students.reduce((sum, student) => sum + student.grades.length, 0), [students])

  return (
    <div className="min-h-screen bg-slate-100 p-6 text-slate-800">
      <ToastContainer position="top-right" />
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white shadow-xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-blue-100">Quản lý điểm học sinh</p>
              <h1 className="mt-2 text-3xl font-semibold">Quản lý hồ sơ học tập rõ ràng và tiện lợi</h1>
              <p className="mt-3 max-w-2xl text-blue-100">Tạo hồ sơ học sinh, cập nhật lớp học và ghi nhận điểm từng môn trong một bảng điều khiển duy nhất.</p>
            </div>
            <button onClick={openCreateStudentModal} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 font-semibold text-blue-700 transition hover:bg-blue-50">
              <FiPlus /> Thêm học sinh
            </button>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Tổng số học sinh</p>
            <p className="mt-2 text-3xl font-semibold">{totalStudents}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Số điểm đã lưu</p>
            <p className="mt-2 text-3xl font-semibold">{totalGrades}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Trạng thái</p>
            <p className="mt-2 text-3xl font-semibold text-emerald-600">Sẵn sàng</p>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Danh sách học sinh</h2>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-500">{students.length} bản ghi đang hoạt động</span>
            </div>
            {loading ? (
              <p className="text-slate-500">Đang tải học sinh...</p>
            ) : (
              <div className="space-y-3">
                {students.map((student) => (
                  <div key={student.id} className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-lg font-semibold">{student.fullName}</p>
                        <p className="text-sm text-slate-500">Mã: {student.studentCode} • Lớp: {student.className}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEditStudentModal(student)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600">
                          <FiEdit2 />
                        </button>
                        <button onClick={() => handleDeleteStudent(student.id)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-rose-600">
                          <FiTrash2 />
                        </button>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <button onClick={() => openGradeModal(student)} className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                        Thêm điểm
                      </button>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-500">{student.gradeCount} điểm</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <FiBookOpen className="text-blue-600" />
              <h2 className="text-xl font-semibold">Chi tiết điểm</h2>
            </div>
            {selectedStudent ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-lg font-semibold">{selectedStudent.fullName}</p>
                  <p className="text-sm text-slate-500">{selectedStudent.studentCode} • {selectedStudent.className}</p>
                </div>
                <div className="space-y-3">
                  {selectedStudent.grades.length === 0 ? (
                    <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Chưa có điểm nào. Hãy thêm điểm đầu tiên.</p>
                  ) : (
                    selectedStudent.grades.map((grade) => (
                      <div key={grade.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                        <div>
                          <p className="font-medium">{grade.subjectName}</p>
                          <p className="text-sm text-slate-500">{grade.semester}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">{grade.score}/100</span>
                          <button onClick={() => handleDeleteGrade(selectedStudent.id, grade.id)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-rose-600">
                            <FiTrash2 />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-xl bg-slate-50 p-6 text-center text-slate-500">Chọn một học sinh để xem chi tiết điểm của họ.</div>
            )}
          </div>
        </section>
      </div>

      {isStudentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-semibold">{editingStudentId ? 'Chỉnh sửa học sinh' : 'Thêm học sinh'}</h3>
              <button onClick={() => setIsStudentModalOpen(false)} className="text-slate-500 hover:text-slate-700">✕</button>
            </div>
            <form onSubmit={handleStudentSubmit} className="space-y-4">
              <input value={studentForm.studentCode} onChange={(e) => setStudentForm({ ...studentForm, studentCode: e.target.value })} placeholder="Mã học sinh" className="w-full rounded-xl border border-slate-200 px-3 py-2" required />
              <input value={studentForm.fullName} onChange={(e) => setStudentForm({ ...studentForm, fullName: e.target.value })} placeholder="Họ và tên" className="w-full rounded-xl border border-slate-200 px-3 py-2" required />
              <input value={studentForm.className} onChange={(e) => setStudentForm({ ...studentForm, className: e.target.value })} placeholder="Tên lớp" className="w-full rounded-xl border border-slate-200 px-3 py-2" required />
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setIsStudentModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2">Hủy</button>
                <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white">Lưu</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isGradeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-semibold">Thêm điểm</h3>
              <button onClick={() => setIsGradeModalOpen(false)} className="text-slate-500 hover:text-slate-700">✕</button>
            </div>
            <form onSubmit={handleGradeSubmit} className="space-y-4">
              <input value={gradeForm.subjectName} onChange={(e) => setGradeForm({ ...gradeForm, subjectName: e.target.value })} placeholder="Tên môn học" className="w-full rounded-xl border border-slate-200 px-3 py-2" required />
              <input type="number" min="0" max="100" value={gradeForm.score} onChange={(e) => setGradeForm({ ...gradeForm, score: e.target.value })} placeholder="Điểm" className="w-full rounded-xl border border-slate-200 px-3 py-2" required />
              <div>
                <input value={gradeForm.semester} onChange={(e) => setGradeForm({ ...gradeForm, semester: e.target.value })} placeholder="VD: HK1" className="w-full rounded-xl border border-slate-200 px-3 py-2" required />
                <p className="mt-1 text-sm text-slate-500">Ví dụ: HK1, HK2, năm học 2024-2025</p>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setIsGradeModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2">Hủy</button>
                <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white">Lưu điểm</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
