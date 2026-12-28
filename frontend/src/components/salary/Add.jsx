import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { fetchDepartments, getEmployees } from '../../utils/EmployeeHelper';
import History from './History';

const empty = { basicSalary: '', allowances: 0, deductions: 0, payDate: '' };
const inputClass = 'mt-1 p-2 block w-full border border-gray-300 rounded-md';

const Add = () => {
    const [departments, setDepartments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [employeeId, setEmployeeId] = useState('');
    const [form, setForm] = useState(empty);
    const [saved, setSaved] = useState(0); // remounts the history after a save

    useEffect(() => {
        fetchDepartments().then((list) => setDepartments(list || []));
    }, []);

    const handleDepartment = async (e) => {
        setEmployeeId('');
        setEmployees(e.target.value ? (await getEmployees(e.target.value)) || [] : []);
    };

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/salary/add', { ...form, employeeId });
            setForm(empty);
            setSaved(saved + 1);
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to add salary');
        }
    };

    const field = (name, label, type = 'number') => (
        <label className="block text-sm font-medium text-gray-700">
            {label}
            <input type={type} name={name} value={form[name]} onChange={handleChange}
                min="0" step="any" className={inputClass} required />
        </label>
    );

    return (
        <div className="max-w-4xl mx-auto mt-10 bg-white p-8 rounded-md shadow-md">
            <h2 className="text-2xl font-bold mb-6">Add Salary</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block text-sm font-medium text-gray-700">
                    Department
                    <select onChange={handleDepartment} className={inputClass} required>
                        <option value="">Select Department</option>
                        {departments.map((d) => <option key={d._id} value={d._id}>{d.dep_name}</option>)}
                    </select>
                </label>
                <label className="block text-sm font-medium text-gray-700">
                    Employee
                    <select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className={inputClass} required>
                        <option value="">Select Employee</option>
                        {employees.map((emp) => (
                            <option key={emp._id} value={emp._id}>{emp.employeeId} - {emp.userId?.name}</option>
                        ))}
                    </select>
                </label>
                {field('basicSalary', 'Basic Salary')}
                {field('allowances', 'Allowances')}
                {field('deductions', 'Deductions')}
                {field('payDate', 'Pay Date', 'date')}
                <button type="submit" className="md:col-span-2 bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 rounded">
                    Add Salary
                </button>
            </form>
            {employeeId && <History key={saved} employeeId={employeeId} />}
        </div>
    );
};

export default Add;
