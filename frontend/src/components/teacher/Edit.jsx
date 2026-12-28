import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { fetchDepartments } from '../../utils/TeacherHelper';

const Edit = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [departments, setDepartments] = useState([]);
    const [teacher, setTeacher] = useState({
        name: '',
        teacherId: '',
        grade: '',
        anciennete: 0,
        specialite: '',
        department: '',
        diplomes: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [deptsRes, teacherRes] = await Promise.all([
                    fetchDepartments(),
                    api.get(`/teachers/${id}`)
                ]);

                setDepartments(deptsRes);
                
                if (teacherRes.data.success) {
                    const teacherData = teacherRes.data.teacher;
                    setTeacher({
                        name: teacherData.userId?.name || '',
                        teacherId: teacherData.teacherId || '',
                        grade: teacherData.grade || '',
                        anciennete: teacherData.anciennete || 0,
                        specialite: teacherData.specialite || '',
                        department: teacherData.department?._id || '',
                        diplomes: teacherData.diplomes || []
                    });
                }
            } catch (error) {
                alert(error.response?.data?.error || 'Failed to load teacher');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setTeacher(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await api.put(
                `/teachers/${id}`,
                teacher
            );

            if (response.data.success) {
                navigate('/admin-dashboard/teachers');
            }
        } catch (error) {
            alert(error.response?.data?.error || "Erreur lors de la mise à jour");
        }
    };

    if (loading) return <div className="text-center mt-10">Chargement...</div>;

    return (
        <div className='max-w-4xl mx-auto mt-10 bg-white p-8 rounded-md shadow-md'>
            <h2 className='text-2xl font-bold mb-6'>Modifier l'Enseignant</h2>
            <form onSubmit={handleSubmit}>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    {/* Nom */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>
                            Nom
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={teacher.name}
                            onChange={handleChange}
                            className='mt-1 p-2 block w-full border border-gray-300 rounded-md'
                            required
                        />
                    </div>

                    {/* Matricule */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>
                            Matricule
                        </label>
                        <input
                            type="text"
                            name="teacherId"
                            value={teacher.teacherId}
                            onChange={handleChange}
                            className='mt-1 p-2 block w-full border border-gray-300 rounded-md'
                            required
                        />
                    </div>

                    {/* Grade */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>
                            Grade
                        </label>
                        <select
                            name="grade"
                            value={teacher.grade}
                            onChange={handleChange}
                            className='mt-1 p-2 block w-full border border-gray-300 rounded-md'
                            required
                        >
                            <option value="">Select</option>
                            <option value="Assistant">Assistant</option>
                            <option value="Senior Assistant">Senior Assistant</option>
                            <option value="Associate Professor">Associate Professor</option>
                            <option value="Professor">Professor</option>
                            <option value="Emeritus Professor">Emeritus Professor</option>
                        </select>
                    </div>

                    {/* Ancienneté */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>
                            Ancienneté (années)
                        </label>
                        <input
                            type="number"
                            name="anciennete"
                            value={teacher.anciennete}
                            onChange={handleChange}
                            className='mt-1 p-2 block w-full border border-gray-300 rounded-md'
                            min="0"
                        />
                    </div>

                    {/* Spécialité */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>
                            Spécialité
                        </label>
                        <input
                            type="text"
                            name="specialite"
                            value={teacher.specialite}
                            onChange={handleChange}
                            className='mt-1 p-2 block w-full border border-gray-300 rounded-md'
                            required
                        />
                    </div>

                    {/* Département */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>
                            Département
                        </label>
                        <select
                            name="department"
                            value={teacher.department}
                            onChange={handleChange}
                            className='mt-1 p-2 block w-full border border-gray-300 rounded-md'
                            required
                        >
                            <option value="">Sélectionner</option>
                            {departments.map(dept => (
                                <option key={dept._id} value={dept._id}>{dept.dep_name}</option>
                            ))}
                        </select>
                    </div>

                    <div className='md:col-span-2'>
                        <button
                            type="submit"
                            className='w-full mt-6 bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-4 rounded'
                        >
                            Mettre à jour
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default Edit;